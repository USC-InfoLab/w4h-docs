---
title: "ADR-032 — Project analyses: add what you use, extend, export, AI-drafted statistics"
description: The project Analytics tab shows only the analyses a project has added (built-ins first) with an Add analysis picker filtered to what the data can run. Analyses that create data are producers with run status. Contributions can be duplicated and customized privately, exported as notebooks, driven by the agent, and drafted by AI for statistics with tests and statistician review. Python is the platform language.
updated_by: nocera@usc.edu
updated_at: 2026-11-29T00:00:00.000Z
---

**Status:** Draft  
**Date:** 2026-11-29  
**Amends:** [ADR-019](ADR-019-mets-wear-compliance-analytics.md) §3 (Analytics tab layout), [ADR-022](ADR-022-in-app-contribution-run-trigger.md) (where Run lives on the Analytics tab)  
**Relates to:** ADR-018 (catalog), ADR-021 (cohort comparison), ADR-023 (SQL contributions), ADR-025 (agent tools), ADR-029 (charts and reports), ADR-031 (pilot install, Python in the `api` image), MVP §10 (A-13–A-18), §13.4  
**Built in phase 1 (this ADR's first PRs):** §1, §2 (run status and out-of-date flag) and §5 (Python notebook export). §3, §4 and §6 are design only.

---

## Context

The project **Analytics** tab stacks every section at once: Explore signals, cohort comparison, cached cohort cards, then **every** analysis in the catalog with a readiness badge (`ProjectAnalyticsPanel.vue`). The list grows with the catalog, most rows can't run on the selected dataset, and researchers read it as a list of things to try rather than their project's analyses.

Researchers have also asked to:

- keep a short set of the analyses their project actually uses;
- know what happens to analyses that **create data**, such as METs (`w4h-sql-compute-mets` writes `mets_computed`);
- take a contribution and **extend** it (for example a different kind of cohort analysis) without forking a repo by hand;
- have the **AI agent** set up and run analyses;
- **run an analysis locally** in a notebook, in the language they prefer;
- replace paid statistical packages (SPSS, SAS, Stata) with **AI-generated contributions**.

## Decision

### 1. The Analytics tab lists the project's analyses, with an Add button

- A project has a list of **added analyses** (`w4h.project_analyses`). The tab shows one card per added analysis. It does not list the catalog. Analyses belong to the **project**. Views that read tables (Explore signals, wear and activity, catalog jobs) pick a **dataset on the card**.
- **Built-in analyses** added by default: **Explore signals** (A-10) and **Reports** (ADR-029 snapshots). **Wear and activity**, **Cohort comparison**, and **Ask in SQL** are opt-in via **+ Add analysis** — they are app components, not catalog contributions. A project Admin can remove a built-in; removing stores a hidden row, so it can be added back.
- **+ Add analysis** (project Admins) opens a picker of published catalog analyses (SQL jobs, notebooks, CLIs; not importers, sample data or Postgres extensions). The API reports **readiness** for the selected dataset from the contribution's `manifest.yaml` `requires[]` (signal types), not from hard-coded slugs. The picker shows ready analyses first; the rest sit behind **Show unavailable**, each with the reason (for example "needs weight").
- Users see the same cards as Admins (A-07 parity). Only Admins add, remove and run producers.

### 2. Two kinds of analysis: views and producers

| Kind | What it does | Examples | Card shows |
|---|---|---|---|
| **View** | Reads mapped signals and shows a result. Writes nothing. | Explore signals, cohort comparison, a notebook report | The result, or a link to run it |
| **Producer** | Writes a **derived signal** into the dataset (`produces[]` in the manifest, or `run.materialize: true`). | `w4h-sql-compute-mets` → `mets_computed` | Output signal present or not, last run (when, who, version, outcome), **Run** / **Re-run** |

- A producer's output is an ordinary mapped signal, so views pick it up automatically (cohort comparison already charts `mets_computed`).
- **Out of date:** the card flags a producer when an import into the same dataset finished after the producer's last successful run. This is a lightweight stand-in for real lineage (MVP D-05, M-02), which stays Todo; it does not track derived-from-derived chains.
- Producers keep the ADR-022/023 trust model: Super-admin-vetted, `runnable`, ingest ACL on write-back, run audited.

### 3. Duplicate and customize (design, phase 2)

- **Duplicate & customize** on a card creates a **project-private draft** that records its parent slug and pinned version.
- Level 1 is **settings only**: manifest scalars and parameters (for example `default_weight_kg`, a wear threshold, cohort filters), validated against types the parent declares. No code changes, so the parent's vetting still applies.
- Level 2 is **code**: an edited copy of the SQL template or Python. A level-2 draft runs only on datasets in its own project, never server-side for other projects, and is labelled **Unreviewed**.
- **Submit to catalog** sends a draft to the Super admin (ADR-018 curation, ADR-024's submit pattern). Accepted drafts become ordinary catalog rows with their own repo and tag. Unreviewed community SQL stays out of server execution (ADR-023 option B2).

### 4. Agent tools (design, phase 3, follows ADR-025)

The agent gets the same actions as the UI, through the ADR-025 tool registry:

| Tool | Class |
|---|---|
| `list_project_analyses`, `list_available_analyses` (with readiness) | Read-only metadata |
| `add_project_analysis`, `remove_project_analysis` | Write, confirm in UI |
| `run_sql_contribution` (producer or view) | Write/run, confirm in UI |
| `save_contribution_draft` (§3 level 1 or 2) | Write, confirm in UI |

The model narrates and deterministic code computes (ADR-025 §2). No row fetch, free SQL or filesystem tool is added.

### 5. Export to a notebook to run locally

- Every card has **Open as notebook**. The API generates a Python `.ipynb` (`GET /projects/:id/analyses/:key/notebook?dataset_id=`) that calls the **same API endpoints** the card uses, authenticated with the user's own `W4H_API_KEY` from the environment (never embedded in the file), and loads results into pandas.
- For a catalog notebook/CLI contribution, the generated notebook clones the pinned repo tag and runs its documented entry point instead of re-implementing it.
- The notebook carries provenance: project, dataset, analysis key, contribution version, generated-at. Generating it is audited (`project.analysis.notebook_export`).
- Data still leaves only through the API, under project membership, as aggregates or downsampled series where the endpoint returns those. A local notebook that writes back uses the same ingest ACL.

### 6. Python is the platform language; R is export-only

- **Python** is the language for runnable contributions and generated notebooks. The runner, `run.sh` importers and ADR-031's `api` image already use it.
- **SQL** stays the in-platform analytics language for vetted jobs (ADR-023).
- **R** is offered later as an export target (an R Markdown/`.R` client of the same API). R contributions are not executed server-side.

### 7. AI-drafted statistical contributions (design, phase 3)

Researchers may ask the agent to draft a statistical analysis (for example a mixed-effects model or a survival analysis) as a contribution, to replace a paid package. Rules:

1. **The model writes code, never results.** Drafts use established, tested libraries (`statsmodels`, `scipy.stats`, `lifelines`, `pingouin`); no hand-rolled estimators.
2. **Tests against known answers.** Each draft ships tests that reproduce published or reference-package results on a reference dataset, plus assumption checks (normality, proportional hazards, and so on) that appear in the output.
3. **Statistician review before publication.** A draft is project-private and labelled **Unreviewed** (§3 level 2) until a named statistician approves it; then it goes through Super-admin catalog curation with a pinned tag.
4. **Report provenance.** Output records method, assumptions and their check results, library versions, contribution version and dataset.
5. **Scope.** Suitable for research analyses. It is not validated software for regulatory submissions (for example 21 CFR Part 11); the Help page says so.
6. **Execution.** Python analyses run in the `api` image once ADR-031 adds Python (MVP D-31). Until then they run through **Open as notebook** (§5).

## Alternatives considered

| Alternative | Why not |
|---|---|
| Keep the full catalog on the tab, with better filters | Still a list of things to try; the project never records what it uses. |
| Store added analyses in browser storage | Not shared across project members, lost on another device, invisible to the agent. |
| Let anyone fork and run edited SQL server-side | Breaks ADR-023's vetted-SQL rule. Level-2 drafts stay private and labelled until reviewed. |
| Model computes statistics directly in chat | Unverifiable numbers; ADR-025 already rules it out. |
| Make R a first-class runtime | Doubles the runtime and image surface; Python covers the libraries researchers need. Export covers R users. |

## Consequences

- New table `w4h.project_analyses` and routes under `/projects/:id/analyses` in `w4h-api`; the app's Analytics tab is rebuilt around it.
- Readiness comes from manifests, so a new SQL contribution needs no app change to appear correctly in the picker. Notebook/CLI contributions without a manifest show as "Run as notebook".
- The tab no longer duplicates the Contributions catalog; **Browse full catalog** stays as a link in the picker.
- Out-of-date flags are approximate until lineage (D-05) exists.
- §3, §4 and §7 need their own build PRs and MVP status updates.
