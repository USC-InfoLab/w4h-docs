---
title: "ADR-016 — Paired sample and importer repositories"
description: Vendor sample data and import tooling as separate paired git repos; discovery is the Contributions catalog (ADR-018).
updated_by: nocera@usc.edu
updated_at: 2026-12-01T00:00:00.000Z
---

**Status:** Draft  
**Date:** 2026-08-16  
**Relates to:** ADR-003 (table model), ADR-007 (API keys), ADR-008 (GeoMTS), ADR-011 (audit), ADR-017 (Samples sandbox), ADR-018 (contributions catalog)  
**References:**
- [ADR-017](ADR-017-community-package-registry.md)
- [ADR-018](ADR-018-contributions-catalog.md)
- [guide/sample-packages.md](../guide/sample-packages.md) (contribute)
- MVP §6.2 / §6.4 (D-14, D-25–D-30)

---

## Context

MVP needs vendor-specific sample CSV/JSON and a path for admins to load data into W4H without direct database credentials. A single consolidated ingest framework (`w4h-ingest` + platform template catalog) is premature — prototype devices and export shapes differ too much.

Researchers and admins should adapt **concrete** import notebooks per vendor; automation uses a **CLI in the same repo** for cron and incremental sync.

## Decision

### Paired repositories

| Role | Naming | Example |
|------|--------|---------|
| Sample data + vendor manifest | `w4h-sample-<vendor>-<format>` | `w4h-sample-fitbit-csv` |
| Importer (notebook + CLI + tests) | `<sample-repo-name>-importer` | `w4h-sample-fitbit-csv-importer` |

Sample repos hold CSV/JSON files and `manifest.yaml` (column types, vendor API doc links, per-signal GeoMTS mapping — see [ADR-008](ADR-008-geomts-data-model.md)). Importer repos call the W4H API with a personal API key.

### Multiple sample datasets, with and without location

There is more than one paired sample/importer set, and they intentionally differ on whether they carry geo signals — this exercises both branches of the GeoMTS mapping (`geo: null` vs. a real geo-typed signal, [ADR-008](ADR-008-geomts-data-model.md)):

| Package | Vendor/source | Geo signal? | Notes |
|---------|---------------|-------------|-------|
| `w4h-sample-fitbit-csv` | Fitbit-style CSV export | No — `geo: null` on every signal | Original pair; per-signal tables (`heart_rate`, `calories`, `weight`, …), no GPS in Fitbit CSV exports |
| `w4h-sample-icde-demo-csv` | `w4h-icde-demo` synthetic dataset | Yes — `gps_track` (raw) | Ported from the ICDE demo prototype precedent (ADR-008); exercises the geo-typed-signal path end to end through `/import/csv-batch` |

Each package sets its own `manifest.yaml.vendor` slug and passes it as `table_prefix` in the import payload (see Import mechanics) so physical tables stay distinguishable across vendors in the same dataset-scoped schema, instead of colliding on generic signal names.

### File importers (user-supplied device exports)

Researchers export CSV from their own devices; W4H does not bundle those files in git. Each **file importer** is one contribution repo: notebook (file chooser) + CLI + `run.sh` + `contribution.yaml` + `tests/fixtures/` (synthetic rows only). Kaggle or vendor docs may be cited in the README for column layout — not copied into the repo.

| Contribution repo | Devices / export shapes | `table_prefix` |
|-------------------|-------------------------|----------------|
| `w4h-fitbit-csv-file-importer` | Fitbit account CSV export | `fitbit` |
| `w4h-glucose-monitor-csv-file-importer` | Dexcom Clarity CSV, FreeStyle LibreLink CSV, Libre reader `.txt` | `glucose` |
| `w4h-data-recorder-csv-file-importer` | Empatica E4: E4 Connect (headerless), per-signal and merged research CSVs (nurse-stress, GalaxyPPG, pain-prediction) | `recorder` |
| `w4h-embraceplus-csv-file-importer` | Empatica EmbracePlus Cloud per-minute biomarker CSVs (`aggregated_per_minute`); not E4 Connect, not Avro raw | `embrace` |

**Planned (not built): EmbracePlus Avro raw importer.** The same Empatica Cloud export also carries raw sensor streams as Avro, one participant folder per day: `participant_data/<date>/<participant>-<serial>/raw_data/v6/*.avro` ([Empatica Data Access, PRS-0000205 REV19.0](https://manuals.empatica.com/ehmp/careportal/data_access/v2.7/en.pdf)). It would be a **separate repo**, listed as its own entry in **Import…**, not an option inside `w4h-embraceplus-csv-file-importer`. The per-minute importer stays the default. A study has now asked for raw signals (PRV, EDA and pain-related features).

*Profiled 2026-12-01* (one study export: 3 participants × 1 day, 155 files; metadata and aggregates only, no values copied):

| | Finding |
|---|---|
| Format | One Avro `Session` record per file (schema 6.5.0, deflate). A new file about every 30 min or after a gap. `enrollment.participantID` and `deviceSn` match the folder name. `timezone` is an offset in seconds. |
| Time | Sensor blocks are `timestampStart` (µs) + `samplingFrequency` + arrays. Systolic peaks are ns, tags µs. Rates vary slightly per file (accelerometer 64.00–64.14 Hz, EDA 3.996–4.1 Hz), so timestamps must use each file's own rate. |
| Accelerometer | x/y/z ints at ~64 Hz, ±16 g. g = raw × `imuParams.conversionFactor` (0.000488). |
| BVP | 64 Hz, filtered, zero-mean, arbitrary units |
| EDA | ~4 Hz, µS. Small negative values occur and need a clamp or flag. |
| Temperature | 1 Hz, °C |
| Steps | Every 3 s (0.333 Hz) |
| Systolic peaks | ~87k per participant-day. 99–100% of intervals fall in 300–2000 ms, so PRV (SDNN, pNN50, frequency domain) works from peaks without BVP. |
| Empty in this study | Gyroscope, magnetometer, ambient light |
| Boundaries | Consecutive accelerometer/BVP files overlap by up to 0.1 s (dedupe on participant + time). Gaps of up to 2 h, likely charging, are missing data. |

**Volume per participant-day:** accelerometer ~5.2M rows, BVP ~5.2M, EDA ~0.32M, temperature ~0.08M, steps ~0.03M, peaks ~0.09M. Avro is ~40 MB per participant-day.

**Decision for the build:**

- **Load as signals:** EDA, temperature, steps, systolic peaks (as beat times plus interval) and tags (events). That's ~0.5M rows per participant-day, or ~1,000 `csv-batch` calls.
- **Do not load full-rate accelerometer or BVP through `csv-batch`.** That's ~10.4M rows and ~21k calls per participant-day, and roughly 1–1.5 GB in Postgres (estimate, not measured). The importer computes windowed features instead, for example accelerometer magnitude and intensity per second or minute, and signal quality per window. The Avro files stay the raw archive.
- Full-rate storage needs its own decision (bulk `COPY` ingest, partitioning or compression, sub-second charts) and comes only when someone needs raw waveforms inside W4H.
- Derived features (PRV, SCR, nocturnal movement, circadian temperature) are analysis contributions that write back derived tables (`w4h-hr-anomaly` pattern), not importer logic.

In-app **Run import…** (ADR-022) uses the repo’s declared live sample (`contribution.yaml` → fixtures or a sibling sample package). **Team Admin** runs these on writable team catalog datasets; Super admin only **lists** them in Platform Admin → Contributions ([ADR-018](ADR-018-contributions-catalog.md)).

User-facing text for a listing comes from the **git repo README** (rendered on `/contributions/:slug`) plus the catalog **title** and **summary** Super admin saves after **Fetch repo info** — not from platform Help pages.

### Listing sample packages

Discovery is the in-app **Contributions** catalog ([ADR-018](ADR-018-contributions-catalog.md)): `w4h.contributions` (publisher, kind, language, repo, README). This ADR only defines **how** sample and importer repos are paired (typically two contribution rows, one repo each). The Samples sandbox is [ADR-017](ADR-017-community-package-registry.md).

**Import…** ([ADR-022](ADR-022-in-app-contribution-run-trigger.md); dialog title **Import into dataset**) is for **file importers** that load a PI’s own export (Fitbit CSV export, glucose monitor, Empatica, …). Sample-data packages (`kind: dataset`) and their paired sample importers are **not** offered in that dialog — they are shared repositories for demos, workshops, and broader reuse outside day-to-day ingest (browse under Contributions; clone or run from CLI / Jupyter).

### Credentials

API keys are read from **environment or local `.env`** in the importer repo. Keys are **never** versioned in git, manifests, or notebook outputs (ADR-007, MVP D-27).

### Import mechanics

- Importers use `POST /datasets/:id/import/csv-batch` (chunked rows, API key). **Read-only** Samples datasets reject all API ingest (ADR-017). Writable team catalogs: **Team admin** or **project owner** only — not Super admin ([ADR-004](ADR-004-acl-roles.md)).
- Payload carries `signal`, `table_prefix`, `columns`, `mapping` (GeoMTS role mapping, stored as-is in `w4h.tables.mapping_json`), `mode`, `dedupe_columns`, `rows`. `table_prefix` (e.g. `fitbit`, `icde_demo`) namespaces the physical table so multiple vendors in the same dataset-scoped schema don't collide on a shared signal slug (e.g. `heart_rate`) — the endpoint no longer hardcodes a vendor prefix.
- Physical tables live in dataset-scoped schemas; metadata and mapping register in `w4h.tables` (ADR-003).
- CLI supports **initial import** (`replace` / `append`) and **sync** (append with dedupe) for cron jobs.

### Deprecations

- Monolithic **w4h-datasets** → per-vendor sample repos + docs index.
- Direct-DB import scripts in **w4h-notebooks** (`import_data.py`, legacy `load_sample_data.ipynb`).

## Consequences

**Positive:** Each vendor ships independently; notebooks stay approachable; cron path is documented and testable.

**Negative:** More repositories to clone; platform must maintain minimal import API contract.

## Alternatives not chosen

- **Consolidated vendor-parser catalog** — rejected for MVP (unknown device abstractions). A later **mapping assistant + generic csv-batch client** that emits a downloadable runnable package is [ADR-024](ADR-024-ingest-assistant.md) (Draft) — that is not a parser framework and does not replace these paired sample repos.
- **CLI-only** — rejected; notebook is primary learning surface.
- **Direct Postgres in samples** — rejected (bypasses ACL, audit, mapping registry).

## Changelog

| Date | Change |
|------|--------|
| 2026-08-16 | Initial draft. |
| 2026-08-16 | Listing moved to Packages registry (ADR-017); Help is contribute-only. |
| 2026-08-16 | Listing is Contributions catalog (ADR-018); one repo per contribution. |
| 2026-08-21 | Added second sample/importer pair (`w4h-sample-icde-demo-csv`, with a `gps_track` geo signal) alongside `w4h-sample-fitbit-csv` (no geo) to exercise both branches of the ADR-008 mapping. Fixed `/import/csv-batch` hardcoding `fitbit_` as the physical table prefix; payload now carries an explicit `table_prefix`. |
| 2026-08-21 | Contributions admin's **Fetch repo info** ([ADR-018](ADR-018-contributions-catalog.md)) applies this pairing convention a second place: inspecting a `<sample-repo>-importer` repo without its own `manifest.yaml` now probes the paired `<sample-repo>`'s `manifest.yaml` directly on GitHub (same `owner/<slug>` convention `contribution-runner.js`'s `pairedDataSlugFor()` uses at run time, but resolved from the repo URL rather than the catalog, since the paired row may not be cataloged yet) and surfaces it as a "paired sample-data repo detected" note. |
| 2026-08-25 | Clarified the rejected alternative: no **vendor-parser** catalog. Private-file ingest via an obscured-profile assistant and a generated runnable package is [ADR-024](ADR-024-ingest-assistant.md), not a new sample pair per study. |
| 2026-09-26 | Documented first-party **file importers** (Fitbit, glucose monitor, E4 data recorder) and README-as-user-docs surfacing via Contributions. API ingest ACL no longer grants Super admin a bypass. |
| 2026-12-06 | Glucose file importer also loads Libre reader `.txt` into the same historic-glucose table as the CSV; duplicate rows are skipped. |
| 2026-12-03 | Clarified: sample-data packages are shared Contributions for demos / broader reuse; **Import…** is file importers only (PI exports). |
| 2026-10-29 | Recorder importer reads official **E4 Connect** CSVs (unix t0 + Hz, no header) and the Kaggle pain-prediction merged `person_ID` CSV. E3 and Embrace/Avro stay out of scope. |
| 2026-10-30 | Added **w4h-embraceplus-csv-file-importer** for Empatica Cloud `aggregated_per_minute` CSVs (`table_prefix: embrace`). Separate from the E4 recorder. |
| 2026-11-05 | Recorded a planned, separate **EmbracePlus Avro raw importer** (not built), citing Empatica's Data Access documentation. Per-minute stays the default. |
| 2026-12-01 | Profiled a real EmbracePlus Avro export (schema 6.5.0): rates, units, volume, file-boundary overlaps. Corrected the raw path to `<participant>/raw_data/v6/`. Build decision: load the low-rate streams and peaks, and compute features from full-rate accelerometer and BVP instead of loading them. |
