---
title: "ADR-035 — Signal provenance registry, measures and per-signal visibility"
description: Every signal in a dataset has one registry row saying what produced it (import, REDCap, a catalog method, a saved query), what it measures, whether it was checked, and who can see it. Saved query results start visible to their own project only; a project member validates them and someone with ingest rights shares them with the dataset. Clashes between AI work and reviewed contributions are found by measure, not by table name.
updated_by: nocera@usc.edu
updated_at: 2026-11-30T00:00:00.000Z
---

**Status:** Accepted (2026-11-30); built on `luciano/docker-pilot-install`  
**Date:** 2026-11-30  
**Amends:** [ADR-034](ADR-034-agentic-ai-sql-agent.md) §6 (derived signals start project-only and carry a measure; catalog first).  
**Relates to:** ADR-003 (`w4h.tables`), ADR-012 / ADR-027 (dataset links and project membership), ADR-018 (catalog), ADR-023 (SQL contributions), ADR-033 (REDCap), MVP D-04, D-05, PV-01–PV-04.

---

## Context

The AI agent and **Ask in SQL** let a project compute new data, for example METs, and save it next to the imported signals. That creates a tension with the Contributions catalog:

- **Two answers to one question.** A reviewed METs method (`w4h-sql-compute-mets`) and a quick AI query can both put METs in the same dataset, with different numbers.
- **Trust.** A catalog method has a pinned version and a reviewer. A saved query has its SQL and author, nothing more.
- **Reach.** A dataset can be linked to several projects. A quick result saved by one project became visible to every project on that dataset.

Telling these apart by table name (refusing `mets`, `hr_anomaly`, …) only works when the names happen to match. W4H needs to know what each signal is and where it came from.

## Decision

### 1. One registry row per signal

`w4h.signal_provenance`, keyed by **(dataset, signal)**, is the record of what each signal is:

| Field | Meaning |
|---|---|
| `producer_kind` | `import` (file or API ingest), `redcap`, `contribution` (catalog method), `query` (saved query, person or AI) |
| `producer` | Slug and pinned version · for imports, `from` (`fixtures` · `sample` · `files`) · query id and SQL · vendor `source_name` or REDCap host and project. Last ingest time is `updated_at` (API `imported_at`). |
| `measure_key` | What it measures, from the platform list (§2); optional |
| `sources` | Tables read to produce it |
| `generated_by` | `user` or `ai` (queries) |
| `project_id` | The project it was made in (queries) |
| `visibility` | `project` (only that project) or `dataset` (every project linked to the dataset) |
| `review_status` | `source` (imported), `unreviewed` / `validated` (queries), `reviewed` (catalog method) |
| validation and sharing | note, who, when |

It is keyed by dataset, not project: the signal lives in the dataset, and one dataset serves several projects. The project is recorded on the row.

Every producer writes its row: `importCsvBatch` (imports, REDCap, and contributions that write through `csv-batch` and name themselves with `contribution: "<slug>"`), the SQL contribution engine (catalog methods), and **Save as signal** (queries). File importers always send the catalog slug, the running version (`contribution_version`, filled from the catalog pin when omitted), and `import_from` (`fixtures` for in-repo test CSVs, `sample` for a sibling sample package, `files` for a user dump). Existing signals are backfilled when the schema is applied; earlier saved queries become project-only.

### 2. Measures: one platform-wide list

`w4h.measures` (`mets`, `wear_compliance`, `hr_anomaly`, `heart_rate`, …) is a single list so that a measure means the same thing in every project. Catalog entries declare which measures they compute (`w4h.contributions.measures`, seeded for METs, wear compliance and HR anomaly). The **Super admin** adds measure keys and tags catalog methods when approving them (`POST /contributions/measures`, `PATCH /contributions/:slug { measures }`). Saved queries may be tagged with a measure from the list; unknown keys are refused.

### 3. Visibility per signal: project first, then shared

| Producer | Starts as | Can change |
|---|---|---|
| Import, REDCap | Dataset-wide | No |
| Catalog method | Dataset-wide, reviewed | No |
| Saved query (person or AI) | **Project only**, unreviewed | Yes, per signal |

The lifecycle of a saved query result:

1. **Saved:** visible to its own project only, *Unreviewed*.
2. **Validated:** a project owner or editor (or the team's Admin) records how it was checked. A short note is required.
3. **Shared with the dataset:** someone who can add data to the dataset (its team Admin, or a project owner on that team) makes it visible to every project linked to the dataset. Only validated signals can be shared. They can also make it project-only again.

Saving it again, or changing its measure, clears validation and sharing: new content must be checked again. Another project cannot take or replace a project's signal name.

A project-only signal is hidden from other projects everywhere: signal lists, charts, Ask in SQL and agent tools, and the project's **scoped database role** (ADR-034 §5), which has `SELECT` revoked on other projects' project-only tables. Dataset screens opened without a project show the signals of every project the user takes part in. The agent cannot validate or share; a person does.

### 4. Catalog first, by measure

Clashes are found by **measure**:

- The agent's `find_method` tool lists, for a measure, reviewed catalog methods and signals in the project's datasets already computed by one. The agent is told to prefer an existing reviewed signal, then propose running the method, and only then compute it itself, saying its result is unreviewed.
- When a saved query is tagged with a measure that a reviewed method computes, the save card and the signal list say so.
- On the dataset, two signals for the same measure appear side by side with their status. The reviewed one is marked.

## Consequences

- D-05 (provenance for original and derived data) is met for signals. Dataset versions remain open.
- AI work cannot quietly reach other projects or pass for a reviewed method.
- A useful validated query is the natural input to a contribution draft (ADR-034 §7): the registry already holds its SQL and sources.
- If a project is deleted, its project-only signals have no owner and are hidden from everyone. The dataset's team Admin can still read the tables directly.
- One more lookup per signal list and per scoped query (the revoke list). Both are indexed and small.

## API

| Route | Who |
|---|---|
| `GET /datasets/:id/signals?project_id=` | Signals with `provenance`; `project_id` narrows to that project's view |
| `POST /projects/:id/datasets/:datasetId/signals/:signal/validate` `{ note }` | Project owner or editor, team Admin |
| `POST …/visibility` `{ visibility: "dataset" \| "project" }` | Ingest rights on the dataset |
| `POST …/measure` `{ measure }` | Project owner or editor, team Admin |
| `GET /contributions/measures` · `POST /contributions/measures` | Anyone signed in · Super admin |

Each change is audited (`dataset.signal.validate`, `dataset.signal.share`, `dataset.signal.unshare`, `dataset.signal.measure`, `measure.create`, `contribution.measures.update`).

## Changelog

| Date | Change |
|---|---|
| 2026-12-06 | Import provenance stores catalog slug, pinned version, and `from` (`files` · `sample` · `fixtures`). Listings show `imported_at` from `updated_at`. `review_status: source` is the **Imported** badge. |
