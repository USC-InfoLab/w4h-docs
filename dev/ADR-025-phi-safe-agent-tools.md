---
title: "ADR-025 — PHI-safe agent tools"
description: Server-orchestrated tool loop on the PHI-safe chat substrate; ACL-checked metadata and aggregate tools only; human confirm for mutations; agent roles, AI-drafted contributions, and an MVP-scoped data-readiness proof of concept. Does not change MVP §13.1 scope (ADR-014).
updated_by: nocera@usc.edu
updated_at: 2026-11-27T00:00:00.000Z
---

**Status:** Draft  
**Date:** 2026-08-26 (revised 2026-11-27)  
**Relates to:** ADR-004 (roles), ADR-011 (audit), ADR-014 (PHI-safe chat), ADR-019 (wear/METs summaries), ADR-020 (dataset stats), ADR-023 (SQL contributions), ADR-024 (ingest assistant), ADR-029 (charts and reports), ADR-030 (project report drafts)  
**References:**
- MVP §13.3 (AI-09…AI-12, AI-21) and §13.4 (AI-18…AI-20, AI-22)
- [dev/agentic-ai-roadmap.md](agentic-ai-roadmap.md) — implementation phases (internal planning)

---

## Context

[MVP §13.1](mvp.md) and [ADR-014](ADR-014-ai-assistant-claude.md) (**Accepted**) define **PHI-safe AI chat** as a **single-turn**, server-proxied assistant: context packing, PHI egress filter, team/platform keys, modes (Help · Import · IRB · Analytics), and conversation history. ADR-014 already states default tools must not `SELECT`/export row data — but **no tool loop is implemented** (`w4h-api/lib/ai/` has `claude.js`, `prompt.js`, `phi.js`, no tool registry).

Researchers expect Cursor-like **streaming** (MVP AI-01a, still in progress) and, longer term, assistants that **fetch live catalog/schema metadata** and guide multi-step workflows (ingest mapping, contribution runs) without pasting PHI.

The 2026-11 revision adds requests from the team to:

- name the kinds of agents W4H could host (query, decision-making, foundation, evaluation models);
- let AI **generate contributions**, not just use them;
- support research tasks: analyze data with existing contributions, publication tables and figures, IRB drafting, trial endpoint planning, porting models through latent encodings, and **readiness questions** ("is the data sufficient for the hypothesis?", "ready for analysis / publication / regulatory submission?").

This ADR scopes **agentic** behavior as an extension of the PHI-safe chat substrate, decides which of those ideas W4H pursues and in what form, and picks one **proof of concept that fits inside the MVP** without the tool loop. It must **not** delay or redefine MVP delivery of AI-01…AI-16, D-35 (ingest assistant), or AI-05…AI-08.

**Amended by [ADR-034](ADR-034-agentic-ai-sql-agent.md) (2026-11-29):** the tool loop is no longer post-MVP, and SQL becomes a scoped tool (ADR-034 §5) instead of *never registered*.

## Decision

### 1. Tool loop is post-MVP; deterministic tool functions are not

Agent orchestration (`lib/ai/agent.js`, tool registry, multi-step loops) ships **after** MVP §13.1 commitments are met. MVP continues to use `POST /ai/chat` single-turn semantics.

The **functions** an agent would call (for example a readiness profile, §8) may ship in MVP as ordinary API code that the **app** calls and passes into a single-turn chat. When the loop lands, the same functions are registered as tools without change. This is the pattern already used by the [ingest assistant (ADR-024)](ADR-024-ingest-assistant.md): the app builds a PHI-obscured profile, Import-mode chat proposes a mapping, the user confirms, the app calls `csv-batch`.

### 2. Agent model

When implemented, the API runs a **bounded tool loop**:

1. Authorize call (same as ADR-014).
2. PHI-scan outbound user text.
3. Call LLM with a **mode-scoped tool allowlist**.
4. On `tool_use`, execute tool server-side (ACL + PHI scan on inputs/outputs).
5. Repeat until final text or `max_tool_steps` (default 8).
6. Persist rich message blocks; aggregate usage per user turn.

Streaming tool steps and tokens follow the same SSE path as chat streaming (post-MVP AI-01a completion + AI-18).

**Principle: the model narrates, deterministic code computes.** Counts, coverage, compliance, power and sample size come from API code or SQL contributions, never from the model's arithmetic. The model chooses tools, explains results and drafts text.

### 3. Tool classes

| Class | PHI (strict) | Confirm in UI | Examples |
|-------|--------------|---------------|----------|
| **Read-only metadata** | Allowed | No | `get_help_doc`, `get_dataset_signals`, `list_contributions`, `get_project_metadata` |
| **Read-only cohort aggregates** | Allowed after suppression (§3a) | No | `get_dataset_readiness`, `get_cohort_summary`, `compute_sample_size` |
| **Deferred navigation** | Allowed | User clicks link | `propose_navigation` |
| **Write / run** | Allowed if metadata-only inputs | Explicit confirm dialog | `run_sql_contribution`, `save_ingest_mapping_spec`, `save_report_draft`, `save_contribution_draft` |
| **Row fetch / SQL / filesystem** | **Denied** | N/A | Never registered |

Tools reuse existing route helpers for ACL — context IDs from the client are never trusted without membership checks. Dataset reads follow **project membership** ([ADR-027](ADR-027-cross-org-project-collaboration.md)).

#### 3a. Aggregate tools: what may leave W4H

Aggregate tools return **cohort-level** values only:

- **Never per-subject arrays.** `datasets.summary.wear_compliance.subjects[]` carries `subject_id` per row (`lib/dataset-wear-summary.js`); aggregate tools drop it and return `subjects_total`, `subjects_compliant`, `compliance_pct`, `median_daily_wear_pct`, protocol and `computed_at`.
- **Small-cell suppression:** any count or group below `k = 5` subjects is reported as `<5`; distributions are returned as fixed bins or quantiles, not values.
- **Dates** as ranges and durations, not per-subject enrollment dates.
- Output passes the same `phi.js` scan as chat text before it enters the prompt.

### 4. Audit and quota

- `usage_events`: `ai.agent_step` plus aggregated `ai.chat` tokens per turn.
- `audit_log` for every confirmed write/run tool.
- Team setting (post-MVP): max tool steps; optional disable write tools.

### 5. Agent roles (vocabulary, not separate products)

W4H names agent **roles** to scope tool allowlists and prompts. They are modes or guided flows on one substrate (ADR-014 §2), not separate chat apps.

| Role | What it does in W4H | Tools | Boundary |
|------|--------------------|-------|----------|
| **Query agent** | Answers "what is in this dataset/project?" — signals, coverage, cohort stats, which contributions apply | Read-only metadata + aggregates | No rows, no free SQL (ADR-023) |
| **Analysis agent** | Picks and runs existing contributions, explains results, drafts tables/figures | + `run_sql_contribution`, chart specs (ADR-029) | Runs need confirm; only catalogued contributions |
| **Evaluation agent** | Critiques readiness: data quality, sufficiency for a stated hypothesis, gaps against a checklist | Aggregates + deterministic calculators | Reports gaps; never certifies |
| **Planning agent** | Study design, endpoints, devices, IRB/DMP drafts (AI-05…AI-12) | Project metadata, Help, catalog; literature later | Advisory text for the PI; no decisions |

Two terms from the request are **not** agent roles in W4H:

- **"Decision-making models"** — W4H is a research platform, not clinical decision support. Agents recommend; people decide. No agent output may drive care, enrollment, or regulatory decisions without a person acting on it.
- **"Foundation models"** — pretrained wearable encoders are **model contributions** (MVP §11, M-03…M-06 post-MVP), packaged and catalogued like `w4h-hr-anomaly`. An agent may *run* one through the catalog; it does not *become* one.

### 6. AI-drafted contributions

AI may **draft** a contribution package. It may not publish one.

- **Form:** prefer a `kind: sql` package (ADR-023) — `manifest.yaml` + SQL template — because the engine binds identifiers from `w4h.tables` and the draft cannot reach the filesystem or the network. Runnable (`run.sh`) drafts are allowed only as files for a person to review; W4H never executes AI-generated `run.sh`.
- **Prototype files:** while chatting, `start_contribution` / `write_module_file` store text files on the conversation (`ai_conversations.draft_files`). For **activPAL** Events CSVs, `start_activpal_importer` seeds an importer from the header line only. A team Admin can copy them to **`w4h.team_modules`** ([ADR-037](ADR-037-team-sql-modules.md)): any catalog kind, team-private. Notebooks are zip files, not hosted. Zip export; Super admin still catalogs a GitHub repo. W4H does not OAuth to GitHub and never executes AI `run.sh`.
- **Lifecycle:** draft in chat → save to team → iterate / preview SQL → zip to GitHub → Super admin catalogs. Not auto-catalogued, not Discoverable. In-app submit into `w4h.contributions` is still not a product path.
- **Provenance:** the draft records `generated_by: ai`, model id, prompt-pack version, and the conversation id; the catalog row keeps it after review.

### 7. Use cases assessed

| Idea | Decision | Where it lands | When |
|------|----------|----------------|------|
| Use existing contributions to load and analyze data | **Pursue** — strongest fit; the catalog and SQL engine already exist | Analysis agent; AI-19 `run_sql_contribution` | Post-MVP (loop); MVP: chat links to the right contribution |
| Readiness: "are the data ready for analysis?" | **Pursue now** — computable from existing summaries | **MVP proof of concept, §8** (AI-21) | MVP |
| Readiness: "is the data sufficient for the hypothesis?" | **Pursue, bounded** — needs a stated hypothesis, effect size, and a deterministic power calculation | §8 step 2 + AI-09 calculator | After AI-09 |
| Readiness: "ready for publication / regulatory submission?" | **Checklist only** — W4H reports known gaps (provenance D-04/D-05, audit, versioning, IRB status); it cannot certify | §8 checklist rows marked *not assessable by W4H* | With §8 |
| Tables and figures for publications | **Pursue** — "Table 1" cohort characteristics and ADR-029 chart specs from aggregates, saved into a project report draft (ADR-030) | Analysis agent; `save_report_draft` | Post-MVP |
| IRB drafting | **Already scoped** (AI-05…AI-08); add `get_project_metadata` as the first tool | Planning agent | In progress |
| Endpoint planning for wearable trials | **Pursue later** — AI-10/AI-12; needs grounding (literature, device catalog) to avoid invented citations | Planning agent | Post-MVP |
| Generate new contributions from analysis | **Pursue, draft-only** (§6) | Analysis agent; `save_contribution_draft` (AI-22) | Post-MVP |
| Porting models / reusing latent encodings | **Not an agent feature** — a modeling capability (M-03…M-06) that needs a model-contribution interface for encoders first | Model contributions ADR (future) | Out of scope here |

### 8. MVP proof of concept — Data readiness check (AI-21)

**Goal:** a researcher on a project dataset clicks **Check readiness**, optionally types the question or hypothesis, and gets a cited readiness report they can save to a project page. It exercises the Query and Evaluation roles, the aggregate PHI rules (§3a), and the "model narrates, code computes" principle — with **no tool loop**.

**Step 1 — deterministic profile (API, no LLM):** `GET /datasets/:id/readiness` (project-member ACL) returns a PHI-safe JSON profile built from what exists today:

| Check | Source |
|-------|--------|
| Signals present and GeoMTS roles mapped (subject, time, values) | `w4h.tables.mapping_json` |
| Subjects, participant-days, date range, observed vs declared cadence | `buildMetadataSummary` (A-08, ADR-020) |
| Wear compliance against the protocol (cohort fields only) | `datasets.summary.wear_compliance` (ADR-019) |
| METs availability | `datasets.summary.mets_summary` |
| Summary freshness | `datasets.summary_updated_at` vs last ingest |
| Project IRB protocol and expiry | `w4h.projects` |
| Provenance / versioning available? | Constant `false` until D-04/D-05 land — reported as a gap |

Each check returns `status: ok | warn | gap | not_assessable`, a short reason, and a link to the screen or contribution that fixes it (e.g. **Refresh summary**, wear-compliance contribution, Run import). The status rules are code, unit-tested, and deterministic.

**Step 2 — narration (single-turn chat):** the app opens Analytics mode with the profile attached as a context chip, plus the user's question. The model explains what the profile means for *that* question, ranks the gaps, and suggests next steps with links from the live Help and Contributions indexes. If the user states a hypothesis, the model may restate it and say which inputs a power calculation needs; it does not compute power until AI-09 exists.

**Step 3 — keep it:** **Save to project page** writes the profile table and the answer into a new report draft (ADR-030). Nothing else is written.

**Out of PoC scope:** tool loop, running contributions, publication/regulatory verdicts, any per-subject output.

**Why this PoC:** it uses only shipped data (A-08, ADR-019 summaries, `w4h.tables`), so it is small; the profile is useful without any LLM key (show the table alone); it gives the pilot (M8) a measurable task ("time to know whether a dataset is analyzable"); and `get_dataset_readiness` becomes the first registered tool when AI-18 lands.

**Done when:** profile endpoint with tests on `w4h-sample` (Fitbit and ICDE datasets, including one with a stale summary and one missing heart rate); app button + table in the dataset detail; Analytics-mode narration under strict PHI filter shows no subject IDs; saved report draft renders; `usage_events` records `ai.readiness`.

## Alternatives not chosen

| Option | Why not |
|--------|---------|
| Agent loop in MVP | Expands scope, cost, and PHI review surface; MVP needs reliable single-turn chat first. The §8 PoC gets most of the value without it |
| Claude filesystem / browser file tools | ADR-024; PHI egress |
| Free SQL tool for the agent | ADR-023 — YAML-bound contributions only |
| Auto-run mutations on model suggestion | Trial safety; human confirm required |
| LLM computes readiness, power or statistics itself | Unreliable arithmetic, unreproducible; deterministic code computes, the model explains |
| Agent publishes generated contributions to the catalog | Same review path as ADR-024 packages; Super admin reviews |
| Executing AI-generated `run.sh` | Arbitrary code with the user's API key; SQL drafts only run through the engine |
| "Ready for publication / FDA submission" verdicts | W4H cannot assess journal or regulatory requirements; a checklist of known gaps is honest, a verdict is not |
| Separate apps per agent role | One substrate, modes and tool allowlists (ADR-014 §2) |

## Consequences

**Positive:** Grounded answers from live schema/docs and cohort aggregates; fewer tab hops; reusable substrate for IRB/research guided flows (AI-05…AI-12); an MVP deliverable (AI-21) that is useful without an LLM key and becomes the first agent tool.

**Negative:** Multi-call cost; adapter complexity across providers (see [ADR-026](ADR-026-multi-provider-llm.md)); more test matrix for ACL and PHI on tool I/O; aggregate suppression rules must be kept in step with any new summary fields; AI-drafted contributions add review load for the Super admin.

## MVP requirement mapping

- MVP §13.3 — **AI-21** (data readiness check, MVP proof of concept, §8).
- MVP §13.4 — AI-18, AI-19, AI-20, **AI-22** (AI-drafted contributions, §6).

Does **not** supersede ADR-014.

## Changelog

| Date | Change |
|------|--------|
| 2026-08-26 | Initial draft — post-MVP agent tools; bounded loop; confirm gates; ADR-024 stays app-orchestrated for MVP |
| 2026-11-27 | Added agent roles (§5), AI-drafted contributions (§6), assessment of proposed use cases (§7), aggregate-tool PHI rules incl. stripping per-subject wear rows and k=5 suppression (§3a), and the MVP **data readiness check** proof of concept (§8, AI-21). Deterministic tool functions may ship in MVP; the loop stays post-MVP. |
| 2026-12-05 | §6 prototype files live on the conversation; zip export for GitHub; no GitHub OAuth; still never execute AI `run.sh`. |
