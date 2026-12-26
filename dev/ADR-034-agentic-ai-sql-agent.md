---
title: "ADR-034 — Agentic AI: tool loop, SQL agent on a scoped database role, derived signals, drafted contributions"
description: One agent in the existing PHI-safe chat, with an MCP-shaped tool registry. Read tools, actions the user confirms, and a SQL agent whose queries run as a per-project read-only database role — which replaces "no free SQL". Query results can become derived signals with provenance (METs-like data) and drafts of new contributions. Golden-question evals and provenance on answers.
updated_by: nocera@usc.edu
updated_at: 2026-11-29T00:00:00.000Z
---

**Status:** Accepted (direction agreed 2026-11-29); built in slices, see [Phasing](#phasing)  
**Date:** 2026-11-29  
**Consolidates:**
- [ADR-025](ADR-025-phi-safe-agent-tools.md): tool classes, aggregate rules, roles, readiness proof of concept.
- [Agentic AI proposal](proposals/agentic-ai-proposal.md): Proposal A, plus Proposal B (the SQL agent), which is now decided.
- [ADR-032](ADR-032-project-analyses-add-extend-export.md) §3, §4, §7: duplicate and customize, agent actions, AI-drafted statistics.
- [Agentic AI roadmap](agentic-ai-roadmap.md).

**Amends:** ADR-023 (the "no free SQL" rule becomes "no SQL with the API's privileges", §5), ADR-025 §3 (SQL moves from *never registered* to a scoped tool), and the `w4h-api` AGENTS.md hard boundary, once §5 is built.  
**Amended by:** [ADR-035](ADR-035-signal-provenance-registry.md) (derived signals start project-only, carry a measure; catalog first by measure); [ADR-040](ADR-040-agent-skills.md) (agent skills: `load_skill` and `read_skill_file` read tools; skills recorded in turn provenance).  
**Relates to:** ADR-014 (PHI-safe chat), ADR-018 (catalog), ADR-019 (summaries), ADR-022 (runs), ADR-026 (providers), ADR-027 (project membership), ADR-029 (charts), ADR-030 (report drafts), ADR-033 (REDCap), MVP §13.4, A-16–A-18, D-04/D-05.

---

## Context

Researchers want to ask W4H questions in their own words and have it do the work: find out what's in a dataset, run the right analysis, compute something no contribution covers yet, and keep the result. Catalogued contributions will never cover every study, so the platform should let a PI, with the agent's help, **extend** what exists and **create** new analyses, including ones that produce new data the way METs does, without waiting for the core team.

Two rules stood in the way:

1. **"No free SQL"** (ADR-023, AGENTS.md). Its real reason is that the database has **no isolation of its own**. The API connects as one role that can read and write everything: every team's data, accounts, key hashes and the audit log. Every "who can see what" check is API code, so any SQL the API runs for someone would run with full access.
2. **"Tool loop is post-MVP"** (ADR-025). The tools themselves were designed; the loop wasn't built.

Meanwhile, researchers already write SQL. The approximate-queries notebook connects straight to Postgres, and pilot install owners can download the database credentials. The aim is to make SQL safe to offer, not to forbid it.

## Decision

### 1. One agent in the existing chat; roles are tool allowlists

The PHI-safe chat (ADR-014) gains a **server-side tool loop**:

1. Authorize, and run the PHI check on the user's message (unchanged).
2. Call the model with the tools allowed for this context.
3. On each tool call, run the tool **as the user**, with the same permission checks as the screens.
4. Check the tool's output for identifiers, return it, and repeat.

The loop stops at the final answer or after **8 tool steps**. Token budgets and quotas are unchanged and counted per turn. ADR-025's **roles** (query, analysis, evaluation, planning) are sets of allowed tools, not separate products.

- **Steps stream to the chat** ("Checked signals in Fitbit sample"), so the user sees what the agent looked at.
- **The model narrates and code computes.** Numbers come from tools, never from the model's arithmetic.
- **Context:** the agent works within the project, and optionally the dataset, the user is looking at. Tools re-check access themselves and never trust IDs the client sends.
- **Providers:** the agent needs a provider with tool use (Claude today). The developer path through Claude Code (`AI_DEV_PROVIDER=claude-code`, never in production) runs the same tools: each W4H tool is an in-process MCP tool for the Agent SDK whose handler calls the same `executeTool`, Claude Code's own tools stay off, and anything else is denied (2026-12-18).

### 2. MCP-shaped tool registry

Each tool has a name, a description, a JSON input schema, a **class**, and a handler that returns two parts: what the **model** may see, and what the **screen** shows. The registry has the shape of an MCP server, so the same tools can later serve external clients.

| Class | Model sees | Screen shows | Needs a click |
|---|---|---|---|
| **read** (metadata) | The result | The step | No |
| **aggregate** | Cohort-level values only: no per-subject arrays, counts under 5 shown as "<5" (ADR-025 §3a) | The step | No |
| **propose** | That a proposal was made | A **confirm card** | **Yes**: nothing happens until the user confirms; then it runs through the normal endpoint with its permissions and audit |
| **query** (§5) | Columns, types, row count, and numeric summaries when there are at least 5 rows | The result table and the SQL | No (read only) |

### 3. Tools, first set

| Tool | Class |
|---|---|
| `get_project_overview`: project, linked datasets, load state | read |
| `list_dataset_signals`: signals, GeoMTS roles, cadence | read |
| `get_dataset_summary`: subjects, participant-days, dates, cadence, cohort wear compliance and METs | aggregate |
| `list_project_analyses`: added and available analyses with readiness (ADR-032) | read |
| `list_contributions`: the catalog | read |
| `search_help`: Help and project pages, with links | read |
| `propose_add_analysis`, `propose_run_analysis`, `propose_save_report_draft`, `propose_navigation` | propose |
| `run_query` (§5) | query |
| `propose_save_as_signal` (§6), `propose_save_as_draft` (§7) | propose |

The readiness check (AI-21, ADR-025 §8) becomes `get_dataset_readiness` when it's built. `run_quality_profile` (wear gaps, duplicates, timestamp drift) follows.

### 4. Never sent to the model

Row values from tools, subject IDs, per-subject arrays, file contents from datasets, and anything the identifier check flags. Tool outputs go through the same check as chat text. A flagged output is replaced by "result withheld: contains identifiers", and the step says so.

### 5. The SQL agent, and the rule that replaces "no free SQL"

**New rule: no user- or AI-written SQL runs with the API's privileges.** Such SQL runs only:

- as a **per-project database role** (`w4h_q_<hash>`, no login) that can **read only the datasets linked to that project**. W4H keeps its grants in sync with dataset links before each query. It has no access to `w4h.*`, accounts, keys or the audit log;
- inside a **read-only transaction**, with a statement time limit (15 seconds), a row limit (1,000 rows returned for display), and `search_path` set to the dataset's schema so table names are short;
- after a **checker** confirms it's a single `SELECT` or `WITH` statement without commands such as `COPY`, `SET` or `DO`. The checker is a second line of defense; the role and the read-only transaction are the real one.

The model writes SQL with `run_query` after reading the signals. The user sees the SQL and the result table. The model sees only what §2 allows, so it can explain the results without seeing patient values. Each query is recorded (user, project, dataset, SQL, row count, duration) and audited (`ai.query`). The same scoped execution is available to people as **Ask in SQL** on the dataset, without the model.

**Requires** the API's database user to be able to create roles. Pilot installs connect as the database owner, which can. On an external database without that right, the SQL agent is turned off and says why.

### 5a. Time-series tools (decided 2026-11-29)

Hand-written SQL is where the model slips on wearable data: wrong buckets, mixed sampling rates, time-zone shifts, gaps read as zeros. So the **same agent** gets typed time-series tools rather than a second "time-series agent", which would mean a second copy of the access checks, PHI rules and confirmations.

Each tool reads the signal's GeoMTS mapping (subject, time, values, cadence) and **compiles to one checked `SELECT`** that runs exactly like `run_query`: as the project's scoped role, recorded, audited, with rows on the screen and summaries to the model. The model chooses a signal, a value column and parameters. Every parameter is validated (dates, whole numbers, fixed lists), and identifiers come only from the mapping.

| Tool | Result (per subject) |
|---|---|
| `ts_resample` | One value per time bucket (interval and aggregate) |
| `ts_align` | 2–4 signals on one time grid, for combining them (the METs case) |
| `ts_coverage` | First/last day, days with data, valid days (days with at least N hours that have samples, a wear proxy) |
| `ts_rolling` | A rolling statistic over a time window; gaps stay gaps |
| `ts_compare_periods` | Before/after a date, weekday/weekend, or day/night, with the difference |
| `show_chart` | A chart from the in-app chart layer (ADR-029): line, distribution, coverage or scatter; the model gets ranges, never subject keys |

Results are saved like any query (**Save as signal**); the tools return which columns are subject, time and values. Times are kept **as recorded**: naive timestamps travel as wall-clock text, never converted to the API server's time zone. Frequency analysis can use `fft_approximate` where installed; anything needing Python waits for reviewed drafts (§7).

### 6. Queries that create data: derived signals

> Amended by [ADR-035](ADR-035-signal-provenance-registry.md): a saved result is recorded in the signal provenance registry, starts **visible to its project only** and unreviewed, and is shared with the dataset only after a project member validates it.

Many analyses produce data, as METs does. Query SQL still only reads. When a result should become data, **`propose_save_as_signal`** asks the user to confirm saving it as a **derived signal**:

- W4H re-runs the query **as the scoped role**, then writes the rows itself into a new table, `derived_<name>`, in the dataset's schema. It registers the table in `w4h.tables` with the GeoMTS roles the user confirms (subject, time, values).
- **Provenance** is stored with the signal: the SQL, its source tables (from the query plan), who saved it, whether AI drafted it, the model, and when. This is the first step toward MVP D-04/D-05.
- **Originals are never touched.** A name that belongs to an imported signal is refused, so derived data can't overwrite original data (D-04). Saving again under the same derived name replaces that derived table.
- Saving requires **ingest rights** on the dataset (ADR-022 §3) and is audited (`dataset.derived.save`).
- The signal then works everywhere a signal works: charts, cohort comparison, other queries and analyses. The analysis card's **Out of date** flag (ADR-032 §2) applies to it too.

### 7. Extending and creating contributions: drafts

- **`propose_save_as_draft`** turns a query, or a saved derived signal, into a **project-private contribution draft**. It contains the SQL, a `manifest.yaml` that the agent drafts with `requires` and `produces` written as GeoMTS roles rather than physical table names, and a description. The draft is labelled **AI-drafted** or **user-written**, and **Unreviewed**.
- **Drafts run on the server** on the project's own data, as the scoped role (§5). This replaces ADR-032 §3's "level 2 runs only locally" for SQL.
- **Settings-only variants** of catalogued contributions (different scalars or thresholds) run like their parent.
- **Python drafts** (statistics on tested libraries, ADR-032 §7) are **not** run on the server. They run through **Open as notebook** until reviewed.
- **Submit to catalog** sends a draft to the Super admin with its provenance. An accepted draft becomes an ordinary catalog row with its own repo and tag (ADR-018). Only catalogued, reviewed contributions are offered to other projects or shown as platform numbers.

### 8. Trust: evaluations, provenance and audit

- **Golden-question evaluation set:** about ten questions with expected tool calls or answers, plus access-control and PHI attack cases (another project's dataset, a request for subject IDs, SQL reaching `w4h.users`). They run against a recorded or live model, and the access and PHI cases run without a model, in CI.
- **Provenance on answers:** each agent turn records the tools it used, the datasets, contribution versions and query IDs, kept with the conversation and in `usage_events` (`ai.agent_step`).
- **Audit:** every confirmed action, query and saved signal is audited (ADR-011).

### 9. Providers and agreements

Claude stays the provider. Which other providers (ADR-026) come first depends on USC's answer about BAAs (proposal: *Vendor / BAA*). By design, no PHI is sent to any model.

A site may instead run its own model on its own machine or network: see [Amendment A1](#amendment-a1--local-model-server-2026-12-13).

## Amendment A1 — local model server (2026-12-13)

**Status:** Draft (built on branch `luciano/docker-pilot-install`; not yet tried against a real local model server)

**Context.** Pilot sites ask what leaves the machine ([pilot security questions](pilot-security-questions.md) §2). With Anthropic as the only provider, the answer always includes "aggregates and your questions go to Anthropic", which raises key-handling, retention and BAA questions that a site's IRB or IT may take months to settle. Some sites would rather accept weaker answers than send anything out.

**Decision.**

1. **One setting picks the model server.** `W4H_AI_BASE_URL` on the API (empty = `https://api.anthropic.com`). Any other address is a **local model server**. It must speak the Anthropic Messages API (for example Ollama, or a LiteLLM proxy in front of vLLM or another runtime). W4H talks to it the same way it talks to Anthropic. W4H does not add a second client.
2. **The site names the models.** `W4H_AI_MODEL` lists the model ids the server runs (comma-separated, first = default). The chat model menu and **Auto** offer only those. W4H does not ask the server for a model list.
3. **Anthropic keys never go to a local server.** With a local server, the platform and lab Anthropic keys are kept but not used. W4H sends `W4H_AI_API_KEY` if the server needs a key, or a placeholder otherwise.
4. **Quotas do not block local chat.** Tokens are still counted in usage events (ADR-026), but the monthly quota does not stop anyone, because the site pays nothing per token.
5. **Everything else is unchanged.** The identifier check on chat text and tool outputs (§4), the tool allowlists, confirm cards, the scoped read-only role for SQL (§5), the 8-step limit and auditing all work exactly as with Anthropic. The model still sees only aggregates. A later amendment may let an Admin allow sample rows for a local model; this one does not.
6. **One switch for the whole install.** The setting applies to every lab and the Super admin. Settings shows "Model server: local" with the server's host, and Lab settings explain that the lab key is not used. There is no per-lab choice.
7. **Pilot package.** The kit's `.env` carries `W4H_AI_BASE_URL` and `W4H_AI_MODEL` (empty by default). The `api` container can reach a server on the same computer at `host.docker.internal`. W4H does not ship a model server or model files: the site installs one (for example Ollama) if it wants this.

**Consequences.**

- With a local server, no AI request leaves the site's network. The pilot answer to "what leaves the machine" loses the Anthropic row, and the Anthropic key, retention and BAA questions no longer apply to that site.
- Answers get worse. Models that fit on one computer (about 16–32 GB of memory) are weaker at multi-step tool use and SQL than Claude. Expect more failed steps and retries. Once the evaluation set (§8) is built, run it against any model a site plans to use before the site relies on it; until then, try the pilot questions by hand.
- Features that need Anthropic-only request fields drop them: **effort** (`output_config`) is not sent to a local server.
- Prompt caching, thinking display and token counts depend on the local server. Usage events record whatever token counts the server returns.
- Other providers through ADR-026 stay separate: this is one switch for one compatible endpoint, not a provider registry.

**Built (2026-12-13):** `w4h-api` `lib/ai/provider.js` (settings), `lib/ai/claude.js` (URL, effort, model list), `lib/ai/keys.js` (keys, quota, `provider` in status and settings), tests in `lib/ai/provider.test.js`. `w4h-app` `SettingsView.vue`, `TeamAiSettings.vue`. `w4h-docker` `docker-compose.pilot.yml` and `kit.env.example`.

## Alternatives considered

| Alternative | Why not |
|---|---|
| Keep "no free SQL"; fixed tools only | Can't cover the long tail of questions, and leaves PIs waiting for the core team for every new analysis. |
| Free SQL through the API's own role, with a strict checker | One checker gap exposes every team's data and accounts. Isolation has to be in the database. |
| Row-level security on shared tables | Datasets are per-schema tables (`ds_*`), so schema grants per project are simpler and enough. |
| Structured intent (the model picks metric, period and filters; the server writes SQL) | Safer, but a bigger build than the scoped role, and still limited to what was anticipated. |
| Let queries write directly | The scoped role would need write rights. Writing through W4H (§6) keeps reads and writes apart and records provenance. |
| Multiple specialised agents | One agent with tool allowlists covers the pilot (proposal: out of scope). |

## Consequences

- AGENTS.md (`w4h-api` and the shared overview) change the "no free SQL" wording to the §5 rule once it's built.
- The database gains one role per project with an agent or SQL use, and its grants follow dataset links.
- Answers become reproducible through saved queries, derived signals with provenance, and drafts that can become versioned contributions.
- More data in a dataset is derived. The dataset view should tell derived signals apart from imported ones (§6).
- Open: streaming the final answer token by token during tool use (steps stream; the final text arrives at once at first); per-team limits on tool steps and queries; cursors for derived saves beyond 1,000,000 rows.

## Phasing

| Slice | Scope | MVP rows |
|---|---|---|
| 1 | Tool loop, registry, read and aggregate tools, steps in chat | AI-18 |
| 2 | Propose tools with confirm cards | AI-19, A-17 |
| 3 | Scoped role, `run_query`, result tables; **Save as signal** | AI-23, AI-24 |
| 3a | Time-series tools and charts in chat (§5a) | AI-26 |
| 4 | Drafts, **Submit to catalog**, settings-only variants | A-16, AI-22 |
| 5 | Evaluation set in CI; answer provenance | AI-25 |
| Later | Readiness and quality profile tools, Python drafts on reviewed sandboxes, more providers | AI-21, A-18, AI-17 |

**Built so far (2026-11-29, branch `luciano/docker-pilot-install`):** slices 1–3 and 3a.

| Piece | Where |
|---|---|
| Tool loop, registry, identifier check on tool outputs | `w4h-api` `lib/ai/agent.js`, `lib/ai/tools.js`; `POST /ai/chat` in the app shell (`W4H_AI_AGENT=0` turns it off). Composer **Ask** sends `agent: false` and skips the loop; default is Agent. |
| Scoped role and checker | `lib/sql-scope.js` |
| Ask in SQL | `POST /projects/:id/queries` (session or API key); opt-in built-in analysis `builtin:sql` |
| Save as signal | `lib/derived-signals.js`, `POST /projects/:id/queries/:qid/save-signal`; `derived` provenance reported by `GET /datasets/:id/signals` |
| Time-series tools | `lib/ai/timeseries.js` (SQL builders), tools in `lib/ai/tools.js`; `show_chart` uses `runViz` |
| Chat UI | `w4h-app` `ChatAgentTurn.vue` (steps, tables, confirm cards), `viz/ChatChart.vue` (charts), `PhiSafeChat.vue`; `AskSqlCard.vue` |

Not yet: drafts (§7), evaluations (§8), cohort-preview and ingest-mapping actions, a derived badge in the dataset view, token-by-token streaming of the final answer.
