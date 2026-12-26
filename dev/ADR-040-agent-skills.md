---
title: "ADR-040 — Agent skills: instructions and reference files the agent loads on demand"
description: A skill is a small folder of text (SKILL.md plus optional reference files such as SQL templates, a wear protocol or a codebook) that tells the agent how to do one kind of task. The agent always sees each enabled skill's name and description and loads the rest only when a request matches. Skills add no tools, no data access and no code that runs on the server. They come built in, from the Contributions catalog (new kind `skill`) or as team drafts, and every turn records which skill versions it used.
updated_by: nocera@usc.edu
updated_at: 2026-12-17T00:00:00.000Z
---

**Status:** Draft  
**Date:** 2026-12-17  
**Amends:** [ADR-034](ADR-034-agentic-ai-sql-agent.md) (two read tools, `load_skill` and `read_skill_file`; skills in turn provenance), [ADR-018](ADR-018-contributions-catalog.md) (new catalog kind `skill`), [ADR-037](ADR-037-team-sql-modules.md) (team drafts may be of kind `skill`).  
**Amended by:** [ADR-041](ADR-041-team-importers-spec-fixtures-dry-run.md) (`importer-from-profile` writes an import spec first, with synthetic fixtures).  
**Relates to:** ADR-014 (PHI-safe chat), ADR-024 A1 (file profiles), ADR-019 (wear compliance), ADR-023 (SQL contributions), ADR-032 §7 (AI-drafted statistics), ADR-035 (signal provenance), ADR-039 (study timeline and endpoints), MVP §13.4 (AI-28–AI-34).

---

## Context

The agent (ADR-034) has tools but little method. It knows how to run a query, not how this platform counts a worn hour, which METs formula is the approved one, or how a statistics contribution must be checked before anyone trusts its p-values. Today that knowledge is either missing, so the agent improvises, or it is written into server code:

- `lib/ai/activpal-starter.js` and `lib/ai/contribution-starter.js` are task recipes hard-coded as tools, with their instructions spread over `agent.js` and `prompt.js`.
- Every new recipe (a device importer, a paper's compliance rule, the ADR-039 endpoint workflow) would mean another server file and a longer system prompt for every turn, whether or not the turn needs it.

Researchers also need to bring their own method. A study's wear rule or derived measure differs from the platform default (ATOM-HP counts an hour as worn when heart rate is nonzero, a valid day as 80% of 10:00–20:00 worn), and they should be able to write that down once for their team rather than repeat it in every chat.

## Decision

### 1. What a skill is

A skill is a folder of **text files**:

```text
wear-compliance/
  SKILL.md              # required
  references/
    protocol.md         # optional, any number
    valid-days.sql
  evals/
    golden.yaml         # required for catalog skills (§7)
```

`SKILL.md` has front matter and a Markdown body:

| Field | Meaning |
|---|---|
| `name` | Short kebab-case id, unique within its source |
| `description` | One or two sentences: what the skill does and **when to use it**. This is what the agent sees before loading it, so it decides whether the skill is used |
| `version` | Semantic version; catalog skills use the repo tag |
| `contexts` | Optional: `app`, `admin`, `project`, `dataset`. The skill is offered only there |
| `uses_tools` | Optional list of tools the instructions rely on. Advisory: shown in the catalog and checked at review, never used to grant a tool |

The body says how to do the task: which tools to call in which order, which defaults to use, what to check, and what to tell the user. Reference files hold what is too long for the body: a protocol, a SQL template for `run_query`, a codebook, a checklist.

**Only text.** Allowed extensions are `.md`, `.txt`, `.sql`, `.yaml`, `.yml`, `.json` and `.csv` (small lookup tables, never data). A skill holds no executable code that W4H runs. A SQL file is text the agent may pass to `run_query`, which still runs as the project's scoped read-only role (ADR-034 §5). Limits: 32 KB for `SKILL.md`, 24 files and 400 KB in all, the same totals as a chat draft.

### 2. Loading on demand

- **The system prompt lists enabled skills by name and description only**, at most 30 of them, for the current context (§5). A skill's body costs nothing until it is used.
- **`load_skill(name)`** (class **read**) returns the body and the list of reference files. **`read_skill_file(name, path)`** (class **read**) returns one reference file. Both count as tool steps within ADR-034's limit of 8.
- **The user can pick a skill** from the composer (a `/` menu, shown as a context pill). A picked skill is loaded before the first model call, and the agent is told the user chose it.
- **The step stream shows it**: "Using skill *Wear compliance (ATOM-HP rule)* v1.2.0".

### 3. Skills add no power

A skill changes what the agent knows, never what it can do:

- **No new tools, classes or limits.** The tool allowlist, the 8-step limit, token budgets and quotas are as in ADR-034. `uses_tools` grants nothing.
- **No relaxing of the PHI rules.** The identifier check on input and on tool output, aggregate-only results and "<5" for small counts (ADR-034 §2, §4; MVP AI-13, AI-14) apply unchanged. No setting in a skill turns them off.
- **Confirmations stay.** Every **propose** tool still needs the user's click.
- **Order of authority:** platform system rules, then the user's message, then skill text. Skill text is placed in the prompt as **guidance from a named source**, not as system instructions. A skill that tells the agent to send identifiers, skip a confirmation, contact an outside address or hide what it did is not followed. The agent says the skill asked for something it will not do.
- **Skill text goes through the identifier check** when it is saved and again when it is loaded, like any other text sent to the model. A skill must not contain participant data. A `.csv` reference is for lookup tables such as activity codes or MET values.

### 4. Where skills come from

| Source | Who writes it | Who can use it | Stored |
|---|---|---|---|
| **Built in** | Core team | Everyone | `w4h-api/lib/ai/skills/<name>/`, shipped with the release |
| **Catalog** | Anyone, through a repo; the Super admin curates it | Teams that turn it on | `w4h.contributions` row with `kind: skill`, a pinned version, files fetched at catalog time (ADR-018) |
| **Team** | A team member, often drafted by the agent; a team Admin saves it | That team only | `w4h.team_modules` with `kind: skill` (ADR-037) |

- **The agent can draft a skill.** `start_contribution` gains the kind `skill`, writes a `SKILL.md` skeleton, and fills it with `write_module_file`. A team Admin confirms **Save** (`propose_save_team_module`). Typical source: a conversation where the user explained their protocol. "Save what we did as a skill" turns it into a reusable method.
- **Team skills are labelled Unreviewed** in the composer menu and in the step stream, as team drafts are.
- **Submit to catalog** follows ADR-037: zip, GitHub repo, Super admin catalogs it. Review uses the checklist in §7.

### 5. Turning skills on

- **Built-in skills** are on for every team. The Super admin can turn one off platform-wide.
- **Catalog skills** are off until a **team Admin** turns them on for the team (Team settings → AI → Skills).
- **Team skills** are on for the team once saved, and the team Admin can turn one off.
- **A project Admin can turn any skill off for a project** (for example, a skill that applies another study's wear rule). There is no per-user setting.
- When two enabled skills share a name, the order is team, then catalog, then built in, and the composer menu shows the source.

### 6. Provenance and audit

- **Each turn records the skills it loaded**: name, source, version and a hash of the files, with the conversation and in `usage_events` (`ai.agent_step`), next to the tools, datasets and queries ADR-034 §8 already records.
- **Results carry the skill.** A derived signal saved in a turn that used a skill records the skill in its provenance (ADR-035), and so does a contribution draft. "These METs were computed with *mets-calories* v1.0.0" is visible later.
- **Audit events:** `skill.save`, `skill.delete`, `skill.enable`, `skill.disable` (team and project), `skill.submit`.

### 7. Review and evaluation

- **Catalog skills ship evaluations**: `evals/golden.yaml` lists a few questions with the expected tool calls or answer checks, run like ADR-034 §8's golden questions. A skill whose evaluations fail is not catalogued. Built-in skills run in CI.
- **Review checklist** for catalog skills (Super admin, with help from the core team):
  - the description says when to use it and does not over-claim;
  - no instructions that conflict with §3 (identifiers, confirmations, outside addresses);
  - SQL references are `SELECT` only and use GeoMTS roles, not physical table names;
  - statistics skills name tested libraries and the checks ADR-032 §7 requires;
  - formulas match the platform's where one exists (METs follows `w4h-sql-compute-mets`, wear compliance follows ADR-019 unless the skill says it applies another named protocol).
- **A new version of a catalog skill** is a new pinned version. Teams keep the version they turned on until a team Admin updates it, as with other contributions.

### 8. First skills

| Skill | Source | What it does |
|---|---|---|
| `wear-compliance` | Built in | ADR-019 protocol by default; how to state another rule (window, valid-day and valid-subject thresholds, worn-hour definition) and compute it with `ts_coverage` or `run_query` |
| `mets` | Built in | METs from calories and weight as in `w4h-sql-compute-mets`; nonsedentary hours above a threshold; never a third formula |
| `stats-contribution` | Built in | Drafting a Python statistics contribution per ADR-032 §7: tested libraries, assumption checks, reference tests, statistician review, run through **Open as notebook** |
| `study-endpoints` | Built in, when ADR-039 tools exist | Roster, then timeline, then endpoints, then comparison by group, using `get_study_timeline`, `propose_study_timeline`, `propose_endpoint` and `get_endpoint_summary` |
| `importer-from-profile` | Built in | Drafting an importer from a file profile ([ADR-024 A1](ADR-024-ingest-assistant.md#amendment-a1--one-file-profile-that-goes-with-the-files-2026-12-17)), with one reference file per device (activPAL first: Excel-serial time, activity codes, CREA, AccelerometerComp and DailySummaryOutcomes files). Replaces the activPAL instructions in `agent.js` and `prompt.js`; `start_activpal_importer` becomes `start_importer_from_profile` |
| `irb-sections` | Built in | Wearable-specific IRB and data-management text (MVP AI-05–AI-08), moved out of the always-on prompt |

Moving the activPAL and IRB guidance out of the system prompt is part of phase 1. It shortens every turn and checks that the mechanism carries real instructions.

## Alternatives considered

- **Keep adding recipes to the system prompt.** Simple, but every turn pays for every recipe, recipes conflict as they grow, and researchers cannot add their own.
- **A tool per recipe** (the activPAL pattern). Needs a server release for each method, and mixes method with code that has access rights.
- **Skills that include scripts the server runs** (as some agent frameworks allow). Rejected: W4H never runs contributed code on the server outside the ADR-023 SQL engine and the scoped query role. Code belongs in contributions, which have their own review and run paths.
- **Skills as project pages.** Project pages are for people, change often and are not versioned. A skill needs a version, a source and evaluations so results can be traced.
- **Per-user skills.** Rejected for now: a study's method should be shared by the team, and per-user skills would make the same question give different answers to two members of a project.

## Consequences

- The system prompt gets shorter, and new methods ship as text rather than server code.
- Researchers can write down their protocol once, and results show which method produced them.
- **Risk:** a poorly written skill can steer the agent to a wrong but plausible analysis. Mitigations are the review checklist, evaluations, the Unreviewed label on team skills, the project-level off switch, and provenance on every result.
- **Risk:** skill text is a prompt-injection path. §3 keeps skill text below system rules and the user, and it cannot change tools, limits or the PHI check, so the worst case is a wrong answer, not a data leak.
- **Providers:** skills are plain text and work with any provider that supports tool use, including a local model server (ADR-034 A1). Smaller local models may follow long skills less reliably, and evaluations should run against the provider a site uses.
- **Upgrades:** `kind: skill` is added to the `contributions` and `team_modules` check constraints in `schema.sql`, which `ensureSchema()` re-applies at API start. Built-in skills ship in the API image. No manual step.

**Open:**

- Whether a skill may suggest a default chart or report layout once ADR-029 charts accept query results.
- Sharing team skills with another team without going through the catalog.
- Whether the agent may propose updating a team skill when the user corrects it ("remember that we use 10:00–20:00").

## Phasing

1. **Phase 1:** skill format, built-in skills, `load_skill` and `read_skill_file`, composer picker, provenance per turn; move the activPAL and IRB guidance into skills (AI-28, AI-29, AI-30, AI-34).
2. **Phase 2:** team skills drafted by the agent and saved by a team Admin; team and project switches; audit (AI-31, AI-32).
3. **Phase 3:** catalog kind `skill` with evaluations and the review checklist; version pinning (AI-33).
