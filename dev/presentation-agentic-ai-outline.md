---
title: "Presentation/paper outline: agentic AI and W4H platform features"
description: Working bullet outline for a CTSI-facing presentation or paper. Covers the agentic AI chat (ADR-034), its PHI/disclosure safeguards, the BAA-vs-cloud distinction, a proposed publication re-identification checker, and the other W4H platform features worth presenting alongside it. Draft — reorganize freely as slides/sections take shape.
updated_by: nocera@usc.edu
updated_at: 2026-12-19T00:00:00.000Z
---

**Status:** Draft outline, not yet prose. Add, cut, and reorder freely — this is scaffolding for a deck or paper, not a document to publish as-is.

---

## 1. The problem W4H solves

- Wearable/health study data is scattered: vendor clouds, CSV exports, one-off scripts — no shared place to ingest, organize, and analyze it across a study team.
- Analysis code and PHI handling get reinvented per study, per grad student, with no consistent review or audit trail.
- W4H: one platform — ingest once (GeoMTS model, §2), control access by team/project (§3), run reviewed analyses in-app (§4), and now, ask questions of the data in plain language (§5) — with disclosure controls built into the question-asking itself, not bolted on after.

## 2. Data model: GeoMTS (ADR-008)

- Every signal (heart rate, steps, GPS, glucose, …) is stored as one shape: subject × time × value(s), with an optional geo column.
- Roles (which column is the subject, the time, the geo) are *metadata* (`w4h.tables.mapping_json`), not fixed column names — so one importer shape works for Fitbit, Dexcom, Empatica, activPAL, etc. without bespoke schemas per device.
- Consequence for later sections: because the subject role is always known per signal, every downstream tool (charts, the AI agent) can be told "this column is the person," not guess at it.

## 3. Access model: team, project, dataset (ADR-004, ADR-012, ADR-027) — the REDCap-equivalent gate

- **Team** = tenancy boundary. **Project** = the unit people actually work in.
- Roles are just Super admin / Admin / User — no project-admin or org-admin sprawl.
- Dataset *data* access follows **project membership**, not just team membership (ADR-027) — being on a team doesn't quietly grant read access to every dataset that team's ever linked. Same shape as REDCap: you see participant data only if the PI/study team added you to that project under the protocol.
- **The AI agent does not create a second, looser population of viewers.** `run_query` and the `ts_*` tools execute as the same **per-project database role** a human's "Ask in SQL" uses — scoped to that project's linked datasets, nothing more. Whoever is in the chat was already authorized, under the IRB protocol, to see this data directly. Every access decision here is the one the AI agent inherits — nothing AI-specific is "more open."

## 4. Running analyses without AI (ADR-018, ADR-022, ADR-023)

- **Contributions catalog**: community/vendor analyses (METs, wear compliance, FFT approximations, …) listed in-app, reviewed before they're runnable.
- Two ways a contribution executes:
  - **Runnable package** (`kind: run`): the API spawns the contribution's own `run.sh` with a scoped API key — same as any user running it by hand.
  - **SQL analytics** (`kind: sql`, ADR-023): YAML + SQL template, executed in-process, bound to the dataset's mapping — no free-SQL endpoint.
- A person (or, with confirmation, the agent) can **trigger** a run, but the run's *output* can be something only the human ever sees on screen — the triggering action and the result are two different things with two different audiences. (This is the same separation §5's "propose" tools lean on.)
- Everything here works with **zero AI** installed or enabled (quick-start §5 of the pilot doc): import, charts, cohort comparison, Ask in SQL, project pages, Help.

## 5. The agentic AI chat (ADR-034) — the centerpiece

### 5.1 What it is
- A chat panel that can *converse* about a project's data: answer questions, run scoped read-only queries, draw charts, propose (never silently execute) adding or running an analysis.
- Built on Anthropic's Claude by default; swappable for a **local model** the site runs itself (no data leaves the site either way — see 5.5).
- **Conversations are private to the one user who had them** — confirmed in code, not just intended: every conversation query in `lib/ai/conversations.js` is scoped `WHERE id = … AND user_id = …`, with no Admin/Super-admin read path. Nobody else — not another researcher, not the W4H team — can open someone else's chat.

### 5.2 The agent's whole toolset is a fixed registry (`lib/ai/tools.js`) — four classes
- **read** — metadata only: signal names, GeoMTS roles, cadence. Never values.
- **aggregate** — cohort-level numbers only; per-subject arrays stripped; small cells suppressed.
- **query** — one checked, read-only `SELECT`, as a **per-project database role** that can only see that project's linked datasets (same role a human's "Ask in SQL" uses) — timed out, row-capped, audited.
- **propose** — nothing executes without a human's click in the UI; the *agent* only drafts the card.
- No web access. No file access beyond its own draft-contribution sandbox. No code execution beyond SQL. At most 8 tool steps per question.

### 5.3 PHI egress filter — the backstop, not the main control
- Regex-based, server-side, unconditional (no role or setting can turn it off): blocks emails/SSNs/MRNs/GPS/subject-id phrasing outright; flags borderline patterns for the user to confirm.
- Checks every message, every attachment, every tool result *before the model sees it*, and redacts replayed assistant turns.
- Explicit, tested limit: it is pattern matching on text. It cannot recognize a name, a free-text DOB, or — the harder problem addressed head-on in §7 — a **combination** of otherwise-ordinary attributes that together re-identify someone.

### 5.4 Small-cell suppression — not an access check, a minimum-necessary check
- **This is not about the wrong person seeing data.** Whoever is chatting already passed the project-membership gate in §3 — the same person could open the row table or write the identical SQL by hand and see exactly this. The point is narrower: the AI shouldn't *volunteer* an individually-identifying answer to what was asked as a cohort-level question, the HIPAA "minimum necessary" idea applied to what the model is allowed to say, not to who's allowed to ask.
- The real protection is architectural: the model is *never shown rows*, only cohort aggregates, gated at **K = 5**.
- **Found and fixed (2026-12-19):** the K-gate originally counted *rows returned*, not *distinct subjects* — so a query that happened to narrow to one person with 5+ longitudinal readings passed as if it were a 5-person aggregate, and the agent would narrate that one person's summary stats even though nobody asked for an individual. Routine longitudinal data makes this the common case, not an edge case.
- **Fix:** the gate now counts distinct subjects everywhere the agent produces a summary or a chart (`numericSummary`, and the `series`/`distribution`/`scatter` chart kinds — matching the subject-count check the `coverage` chart already used). When withheld, the agent is explicitly told to say so and point the user at their own screen, rather than guess or go silent.
- **Residual, stated honestly:** a `WHERE subject_id = …` filter that's never *selected* in free-form SQL still can't be caught from the result shape alone. Typed tools (`ts_resample`, `ts_coverage`, …) close this fully because their generated SQL always aliases the subject column predictably; free SQL only gets a best-effort match.
- **Talking point:** this is a disclosure-control bug, found by reading our own code, fixed, and documented — a live example of "the code is public, verify it yourself" (5.6) actually paying off.

### 5.5 Local model option, and what it is actually trading off
- Point `W4H_AI_BASE_URL` at a model the site runs itself (e.g. Ollama) — same tools, same PHI filter, same K-gate, but nothing leaves the site's network at all.
- **The precise thing it removes is a *business-associate agreement* question, not a "cloud is unsafe" question.** Sending PHI (even filtered, even aggregate) to any third party — Anthropic included — is ordinary and HIPAA-compliant *if that party is a business associate under a BAA* with the institution, exactly like any cloud EHR, REDCap Cloud, or transcription vendor already in use. The open question in our own docs (ADR-034 §9: "depends on USC's answer about BAAs"; pilot-security-questions.md §3: BAA/retention still a TODO) is whether *that specific agreement exists for Anthropic yet* — not whether cloud AI is categorically disallowed. **If USC already has this in place, say so explicitly here and simplify the pilot-security answer** — right now the docs still read as unresolved.
- A local model sidesteps needing that agreement at all, which is why it's the fallback for a site that can't wait on it — not because the cloud path is inherently non-compliant.
- What it does *not* remove: the case for 5.3/5.4, which is about what the AI is allowed to say, not where it runs — and it does not touch the §7 risk at all, which is a publication problem, not a platform problem.
- Trade-off to be upfront about: smaller local models are measurably worse at multi-step reasoning and SQL generation than Claude.

### 5.6 "Don't take our word for it" — verifiability as a feature
- All code is public, MIT-licensed (`USC-InfoLab/`); nothing in the AI pipeline is a private build.
- A reviewer can: read `phi.js`/`tools.js` directly, capture real network traffic from a running install, point *any* AI coding assistant at the cloned repos or the running container to independently audit the same claims, confirm the exact image digest running, and read our own CodeQL/Dependabot/secret-scanning results.
- Frames the whole AI section as "here is what we built, here is how you check we built it," not "trust us."

## 6. Three different risks that get talked about as if they were one

Worth a slide on its own, because they get conflated easily and have different fixes:

| Risk | Surface | What addresses it | Where |
|---|---|---|---|
| PHI leaving the site to a third party with no BAA | Network | Local model, or get the BAA signed | §5.5 |
| The AI volunteering one person's data for a cohort question | The chat reply, inside an already-authorized conversation | The K=5 subject-count gate (§5.4) | `lib/ai/tools.js` |
| A **published** result re-identifying someone via a unique combination of quasi-identifiers | A paper, poster, or report, read by the public | Nothing in the platform today — proposed in §7 | n/a yet |

## 7. Quasi-identifiers and publication re-identification risk — a different problem, correctly named

**Terminology, so the paper uses the standard terms:**
- **Quasi-identifiers**: attributes that are not identifying alone (age, sex, rough location, enrollment date, a rare diagnosis) but can be in combination.
- **Re-identification risk** / **the mosaic effect**: combining several non-identifying published facts to pinpoint one person — classically, "this study, this hospital, this year, this rare condition, this outlier vital sign" is enough, with no name ever printed.
- **Statistical disclosure control (SDC)**: the field that studies this, with established techniques — **cell suppression** (the small-cell suppression rule official health statistics use, typically n<5 or n<11), **k-anonymity** (Sweeney): a release is k-anonymous only if every quasi-identifier combination matches at least k records.
- **HIPAA's two de-identification methods** exist because of exactly this: **Safe Harbor** (strip 18 specific identifier types, including small-population ZIP codes and ages 90+) and **Expert Determination** (a qualified person formally assesses re-identification risk for a specific release) — neither is a pattern-matching text filter, because the risk isn't pattern-matching-shaped.

**Why this is a different problem from everything in §5:**
- It has nothing to do with the platform, cloud vs. local, or who's authorized to query the data. It's about what ends up **printed in a paper or poster**, read by people who were never authorized to see participant data in the first place, and who don't need platform access to re-identify someone from the combination alone.
- The K=5 chat fix (§5.4) and this are related in spirit (both are small-cell/quasi-identifier disclosure problems) but operate on two different surfaces: one on what the AI says inside an authorized conversation, the other on what a human writes into something meant for public release.

**Proposed (not yet built): an agentic disclosure-risk reviewer for drafts and reports**
- A tool, offered where report drafts already live (ADR-030's rich-text project pages, or an export step), that scans a draft's text and any tables/figures it references for standard SDC red flags before publication: small cell counts, an outlier value stated alongside identifying context (institution + rare condition + exact date + location), and combinations of quasi-identifiers appearing together in the same paragraph or table.
- **Advisory only, like Expert Determination itself** — flags for a human to judge, never blocks or auto-redacts; the determination stays the PI's/IRB's, the same principle as §5.4's "the agent proposes, the human decides."
- **Doesn't need to be cloud AI at all**: it's reviewing the researcher's own already-drafted text, which the researcher is about to make public anyway — a local model is a very reasonable default here, possibly the better one, since there's no new data to protect by using a stronger cloud model that isn't already in the draft.
- Natural fit: builds on infrastructure that already exists (ADR-030 report drafts, ADR-032 exports) rather than requiring a new subsystem — mostly a new prompt/tool plus a UI affordance ("Check before you publish"), not a new architecture.
- Worth framing in the paper as: **the platform already does disclosure control on the way in (§5.4); this is proposing the same discipline on the way out.**

## 8. Install and operations (ADR-031)

- One Docker Compose command installs *and* updates — Postgres, API, app, all bundled, no external DB choice to make.
- Secrets generated per machine, never shipped, never seen by the W4H team; first person to sign up becomes Admin and install owner.
- Updates are **deliberately manual** — no in-app update button, because that would require giving the app control of the host's Docker socket. Each update backs up the database first and aborts cleanly on failure.
- Telemetry is **fully manual** — recorded locally, nothing auto-sent; an Admin previews and explicitly sends a pseudonymized usage export.
- Remote access: none. No support tunnel, no backdoor account, no update channel the W4H team can push through.

## 9. Open-source posture and vulnerability handling (ADR-038)

- CodeQL, Dependabot, secret scanning, private vulnerability reporting on for every current repo since 2026-12-13.
- Public disclosure process with credit and advisories; site security teams explicitly invited to scan or AI-review the code themselves.

## 10. Suggested narrative arc for the deck/paper

1. The problem (one scattered dataset per study → one platform).
2. The data model that makes everything downstream possible (GeoMTS).
3. Access control that the AI inherits rather than bypasses.
4. "You don't need AI for any of this" (contributions, Ask in SQL) — sets up AI as an addition, not a dependency.
5. The AI chat itself: tools, filter, small-cell gate, the fix as a worked example of defense-in-depth actually catching something.
6. The three-risks table (§6) as the pivot: cloud/BAA, chat minimum-necessary, and publication re-identification are not the same question — sets up §7.
7. Quasi-identifiers and the proposed publication disclosure-risk checker — the forward-looking idea, positioned as "same discipline, applied on the way out."
8. Install/ops/telemetry as the operational trust story (manual by design, nothing remote).
9. Open-source/verifiability as the "don't just trust us" close.

## 11. Open items before this becomes a real deck/paper

- **Confirm USC's actual BAA status with Anthropic** and update §5.5 and `pilot-security-questions.md` §3 accordingly — right now both say "open question," which may be stale.
- Decide audience: CTSI board (ops/trust-focused) vs. a methods paper (architecture-focused) — probably two different orderings of the same bullets, not two different decks from scratch.
- Need a diagram: GeoMTS mapping → tool registry → PHI filter → K-gate → model, as one picture; a second diagram for §7's proposed draft-review flow once it's designed.
- Need the before/after example from §5.4 turned into an actual anonymized screenshot or mock transcript.
- §7 is a proposal, not a built feature — if it's going in a paper as something W4H *does*, it needs an ADR and at least a prototype first; if it's going in as a roadmap item, say so explicitly rather than implying it exists.
- Confirm whether the small-cell fix should be cited as "found during a pilot security review" (good story) vs. just "fixed" (less narrative, more accurate to how it actually happened — worth getting the framing right before it's in writing externally).
