---
title: "ADR-039 — Study timeline and endpoints: per-subject day 0, periods, visits and events; endpoints compared by group"
description: A project describes its study protocol once, as a versioned study timeline (day 0 for each subject, periods, visits, clinical events, a daily window, arms), drafted from REDCap where possible. The platform turns it into per-subject period and event tables, computes declared endpoints per subject, and compares them by arm, attribute or derived group. Charts gain a study-day axis. The agent reads and proposes timelines and endpoints. Lock and blinding come later. Reference case: ATOM-HP (NCT03098277). Without REDCap, an Admin builds the subject roster in the app.
updated_by: nocera@usc.edu
updated_at: 2026-12-16T00:00:00.000Z
---

**Status:** Draft  
**Date:** 2026-12-16  
**Amends:** [ADR-021](ADR-021-cohort-control-group-comparison.md) (study-day axis; grouping by attribute or arm, which closes its demographic gap), [ADR-033](ADR-033-redcap-connection.md) (also reads REDCap arms, events and form–event mapping; maps day 0 and event instruments; asks before a REDCap sync replaces a manual roster, and keeps local roster columns; keeps REDCap labels, choices and units in a column dictionary).  
**Relates to:** ADR-011 (audit), ADR-019 (wear compliance), ADR-023 (SQL engine), ADR-027 (project membership), ADR-029 (charts), ADR-032 (project analyses), ADR-034 (agent), ADR-035 (signal provenance), MVP §9, §10, §10.1 (ST-01–ST-17), RW-01, P-10.

---

## Context

Clinical studies are run against a protocol. Each subject has their own **day 0** (enrollment, randomization, first chemotherapy cycle, surgery). The protocol divides time after day 0 into **periods** (baseline, intervention, follow-up), schedules **visits** with a tolerance window, and records **clinical events** that can happen any number of times (emergency visits, hospitalizations, flares). Analysis means computing **endpoints** per subject over those periods (mean daily steps in weeks 10–12, change from baseline, number of unplanned encounters in 150 days, the performance status at the second visit) and comparing them **between groups** (arm, sex, age band, or a group defined by another endpoint).

The clinical side usually lives in **REDCap**. In a longitudinal REDCap project the schedule itself is there: arms, events with a day offset and a window, and which instruments are collected at which event.

Today W4H has part of this:

- ADR-033 syncs a `subjects` table (wearable id, `start_date`, `end_date`, `arm`, attributes) and one `redcap_<instrument>` signal for each dated instrument.
- Wear compliance (ADR-019) clips each subject's data to their enrollment window.
- Cohort comparison (ADR-021) compares picked subject IDs with a control group over **calendar** dates.
- P-10 stores the IRB protocol number and expiry date on the project.

What is missing: a per-subject time axis, named periods, visits, repeated events, endpoint definitions, and comparison by group. Without these, every protocol analysis is a hand-written query or notebook with its own date arithmetic, which cannot be checked, repeated or locked.

### Reference study

The design is tested against a published study run by the W4H group: ATOM-HP (*Accelerometry to Optimize and Monitor Human Performance in Cancer Chemotherapy Outpatients*, ClinicalTrials.gov NCT03098277; Nilanon et al., *JCO Clinical Cancer Informatics* 4:839–853, 2020). Patients with solid tumors starting highly emetogenic chemotherapy wore a wrist tracker for a **60-day tracking period** followed by a **90-day follow-up**, 150 days in all.

| Protocol element | In ATOM-HP | Needs |
|---|---|---|
| Day 0 and periods | Tracking days 0–59, follow-up 60–149 | Day 0 field; two periods |
| Visits | Two office visits with chemotherapy during tracking, **with no fixed day** | Visits matched by REDCap event, not only by offset |
| Visit values | ECOG performance status at visit 2, by three assessors (physician, coordinator, patient) | Value of a field at a visit, per assessor |
| Hourly signals | Hourly heart rate, steps and energy expenditure | Ordinary signals (an importer for the device export is separate work) |
| Daily PRO | Body weight daily, linearly interpolated over missing days | Dated instrument; interpolation in a derived signal |
| Wear | A wear hour is a clock hour with nonzero heart rate. A valid day has wear in ≥80% of 10:00–20:00. A subject is adherent on ≥80% of days. Primary outcome: % of patients adherent (28/41, 68%) | The existing wear protocol set to 80 / 80 / 10:00–20:00, over the tracking period |
| Derived activity | METs = hourly energy expenditure ÷ weight, baseline corrected to 1 MET. A nonsedentary hour is a 10:00–20:00 hour averaging >1.5 METs, counted over the tracking period | Derived signal; endpoint "count of hours above a threshold inside a daily window" |
| Derived groups | Higher vs lower physical activity: ≥10 vs <10 nonsedentary hours | A group defined by cutting an endpoint |
| Outcome | Unplanned health care encounters (urgent visits, urgent or unplanned hospitalizations, ED visits; planned chemotherapy and surgery excluded), counted over the 150 days, capped at 5 | Repeated events from an instrument filtered by type; count in a period, with a cap |
| Statistics | Shapiro–Wilk, Levene, t-test or Wilcoxon–Mann–Whitney (one-sided where directional), Spearman ρ; groups by sex, age band, ECOG 0 vs >0, activity group | Descriptives by group; a short fixed list of tests |
| Figures | Per-patient adherence; distributions; endpoint vs endpoint scatter with ρ; endpoints by group; per-patient heat maps of hour of day × study day | Study-day axis; scatter and group charts over endpoints |

A design that reproduces it also covers simpler randomized trials (arm × period endpoints), pre/post-procedure recovery, and questionnaire-vs-device analyses. Chemotherapy **cycles** (periods that repeat after each infusion) and time-to-event endpoints are the main things ATOM-HP-like oncology studies add; they are phase 4.

## Decision

### 1. A versioned study timeline per project

A project has at most one **study timeline**. It is stored as JSON in `w4h.study_timelines` (project, version, definition, author, created time, locked flag) and edited by project Admins. Every save creates a new version; nothing is edited in place. It applies to every linked dataset that has a `subjects` signal.

| Part | Content |
|---|---|
| **Day 0** | A `subjects` date column, or the first occurrence of a subject event (for example "first chemotherapy"). Fallback: the subject's first day of device data. Day numbering: day 0 or day 1 is the anchor day (default 0). |
| **Time zone** | A project default, optionally overridden by a `subjects` column. Days and study days are computed in the subject's local time. Naive timestamps stay as recorded (ADR-034 §5a). The zone the **device clock** was set in is separate (ADR-041 A1): the roster gets an optional `device_time_zone` column, defaulting to `time_zone`, which replaces the project's `subject_device_time_zones`. |
| **Periods** | Name, start and end as day offsets from day 0 or from another anchor, inclusive. The end may be "subject end date". Gaps between periods are allowed; excluded windows (washout) are periods marked *excluded*. |
| **Visits** | Name, with either a scheduled day and a ± window, or **unscheduled**: matched by REDCap event name or a dated instrument. A visit is the day it actually happened, with a flag when it fell outside its window. |
| **Events** | Name, source instrument, date field, and an optional filter on a coded field (for example `type in (urgent_visit, ed_visit, urgent_admission)`). A subject can have any number of them. |
| **Daily window** | Optional hours of the day (for example 10:00–20:00) used by endpoints and wear. The same structure as the wear protocol's windows. |
| **Valid day** | A reference to the project's wear protocol (ADR-019), not a copy of it, so wear rules are defined in one place. |
| **Arms** | Code → label, and whether arms are **blinded** (§7). |

**Name:** the UI calls this the **Study timeline**, not "protocol". "Wear protocol" is already a different editor, and P-10 uses "protocol" for the IRB record.

### 2. A subject roster, with or without REDCap

Everything here keys on the dataset's `subjects` signal: subject id, `start_date`, `end_date`, `arm` and other attributes. A REDCap connection fills it (ADR-033). Without REDCap (a study whose REDCap isn't connected yet, or one that keeps its roster in a spreadsheet), a project Admin builds it in the app:

- **Start from the device data.** W4H lists every subject id found in the dataset's signals, with the first and last day of data, as a draft roster. The Admin edits start and end dates, arm and other columns in a grid, or uploads or pastes a CSV with the same columns, matched on subject id.
- **CSV template.** **Download CSV** gives the draft roster as a template: one row per subject id found, with columns `id`, `start_date`, `end_date`, `arm` and `time_zone`, and the dates pre-filled from the first and last day of data. Columns already on the roster come along, so a downloaded roster can be edited and uploaded again. Dates are `YYYY-MM-DD`. A study can add its own attribute columns (age, sex, site), which upload as extra `subjects` columns. With no device data yet, the template has the header row only. The download holds study ids and dates, never values from the signals, and is audited (`subjects.export`).
- **Upload checks.** An upload is previewed before it is saved: unknown columns, unparseable dates, start after end, duplicate ids and ids not in the device data are listed, and nothing is saved until the Admin confirms.
- **The same table as REDCap's.** It is saved as the dataset's `subjects` signal through the ingest path, so wear compliance, charts, cohort comparison and the timeline behave the same whatever its source. Provenance (ADR-035) records it as a manual roster with its author.
- **Study ids only.** Columns whose names or values look like identifiers (names, record numbers, contact details, birth dates) are refused, as REDCap identifier fields are. The guide says to use study ids.
- **Mismatches are listed both ways:** roster ids with no device data, and device ids missing from the roster, like REDCap's "unlinked" count.
- **When REDCap is connected later,** its first sync into the dataset shows how it differs from the manual roster (subjects added or missing, changed dates or arms) and asks the Admin to confirm before replacing it. This amends ADR-033 §4, where a REDCap `subjects` replaces the existing one without asking. The manual version stays in the provenance history.
- **REDCap and local columns together.** Each roster column records its source: REDCap or local. A REDCap sync replaces only the REDCap columns and keeps the local ones (for example site, device batch, inclusion), matched on subject id. Subjects that REDCap no longer has keep their local values but are flagged, and the sync asks before dropping them. A local column whose name clashes with a newly mapped REDCap field is shown before the sync, and the Admin chooses which one to keep. This also amends ADR-033 §4.
- **Consent window.** `start_date` and `end_date` also bound which data is analysed. Data before consent or after withdrawal is left out of every analysis but not deleted; removing it is a separate act (ADR-010).
- **Audit:** `subjects.save` and `subjects.export` with row and column counts, never values.

#### 2a. Devices that are reused or replaced

The device id in the signals is not always the subject id. Studies recycle devices between participants (common with Empatica) and replace devices that fail. An optional `device_assignments` table (device id, subject id, from, to) maps them:

- It is edited like the roster: a grid, or **Download CSV** pre-filled with every device id found and its first and last day of data, then upload with a preview. The preview lists overlapping assignments for one device, data from a device outside any assignment, and subjects with no device.
- When it exists, W4H attributes each device sample to the subject assigned at that time, for every analysis (wear, charts, cohort comparison, endpoints, the agent's tools), through a platform-built view. Imported signals are not rewritten.
- Data outside any assignment is left out of analyses and counted.
- Without the table, the device id is the subject id, as today.

#### 2b. Who is included

Two roster columns, `included` (yes or no, default yes) and `exclusion_reason` (text), record withdrawals, device failures and protocol deviations without deleting anyone. The timeline (§1) can name **analysis sets** as filters on roster columns (for example *All enrolled*, and *Per protocol* = `included` is yes). Charts, cohort comparison and endpoints show which set they use, and every endpoint table reports how many subjects each set excluded and why.

#### 2c. Visits and events without REDCap

Visits and events (§1) can come from a spreadsheet instead of REDCap, with the same template flow. **Download CSV** gives `id`, `event`, `date` and, optionally, `type` and value columns, pre-filled with the roster's ids. The upload is previewed (unknown ids, bad dates, events outside the subject's window), saved as a dated `events` signal through the ingest path, and named in the timeline as an event or visit source exactly like a REDCap instrument. A later REDCap sync does not replace it unless the Admin chooses to.

#### 2d. A column dictionary for both paths

Every column of the roster, device assignments, events and other study tables has an entry in a **column dictionary**, the same whether the table came from REDCap or from an upload:

| Field | Meaning |
|---|---|
| Name | The column |
| Label | What people see in charts, tables and exports |
| Type | Text, number, integer, date, date-time or yes/no |
| Unit | Optional, for example kg or steps per hour |
| Choices | For coded columns: code → label, for example `1, Control \| 2, Intervention` |
| Identifier | Yes or no. Identifier columns are refused (§2), so this is mostly a check on the manual path |
| Source | REDCap (with the REDCap field name) or local |

- **Stored with the table.** The dictionary lives in the table's mapping in `w4h.tables`, next to the GeoMTS roles. Labels are also mirrored to the existing column comments. Device signals keep their GeoMTS mapping and ADR-035 measure as their dictionary, so nothing new is needed for them.
- **REDCap's format.** On the manual path the dictionary is downloaded and uploaded as CSV using a subset of the columns of REDCap's data dictionary (Variable / Field Name, Field Label, Field Type, Choices, Text Validation Type, Identifier?), with Unit added. Study staff already know the format, and a study that moves to REDCap later can import it there. The download comes pre-filled: the fixed columns (`id`, dates, `arm`, `time_zone`, `included`, `exclusion_reason`, device assignment and event columns) are described, and the study fills in the rows for the columns and codes it added.
- **REDCap path.** The sync keeps labels, choices, validation and field notes that hold units from REDCap's own dictionary (amends ADR-033 §2). Data stays as raw codes; labels are applied when shown.
- **Used everywhere.** Charts, cohort comparison, endpoint tables and the subject timeline show labels. Uploads are checked against types and choices in the preview. Endpoint filters (§5) are written against codes and shown with labels. Blinding (§7) masks columns marked as the arm. The agent (§8) reads the dictionary, never the values, to understand a study's columns.
- **Codebook on export.** Every export of study data or `endpoint_values` comes with a codebook CSV: the column dictionary, plus each endpoint's definition, period, unit and timeline version.
- **Optional.** Without a dictionary everything works as before, with raw codes and inferred types. The upload preview warns when a column looks coded (few distinct values) and has no choices.
- **Audit:** `dictionary.save`, with column names and counts.

Today a CSV ingested as a signal named `subjects` with `start_date` and `end_date` columns already bounds wear compliance (`lib/dataset-wear-summary.js`). This makes that a guided, supported path rather than a naming convention.

### 3. REDCap drafts the timeline and supplies events and visit values

ADR-033's connection additionally reads REDCap's **arms**, **events** (`day_offset`, `offset_min`, `offset_max`) and **form–event mapping**. Like the data dictionary, these hold no participant values. From them W4H **drafts** a timeline (arms, scheduled visits with windows, which instruments belong to which visit) that the Admin reviews and saves. Nothing is saved without that review.

The REDCap mapping gains:

- a **day-0 field** (a date field, or a dated instrument whose first entry is day 0);
- **event instruments**: dated instruments whose entries become subject events (each entry, with its REDCap event and repeat instance);
- **visit fields**: fields read at a visit (for example the three ECOG fields at visit 2).

Identifier fields stay refused (ADR-033 §2). For studies without REDCap, the same tables can come from CSV through the ingest path, and the timeline is entered by hand.

### 4. The platform builds per-subject period and event tables

Each time the timeline is saved or the dataset's `subjects` or event signals change, W4H rebuilds two tables in the dataset's schema and registers them in `w4h.tables`, with ADR-035 provenance (producer `study_timeline`, timeline version):

- `subject_periods`: subject, period, day-0 date, start and end timestamps in the subject's time zone, excluded flag, timeline version.
- `subject_events`: subject, event or visit name, date, study day, REDCap event and repeat instance, in-window flag, source row.

Every later step (endpoints, charts, the agent's tools) **joins to these tables** and does no date arithmetic of its own, so a period means the same thing everywhere. **Study day** is the subject-local date minus the day-0 date.

### 5. Endpoints are declared, not coded

An endpoint is a named definition stored with the timeline version. W4H compiles each one to a single SQL statement on the ADR-023 engine (identifiers bound from the mapping, parameters validated) and writes the results to `endpoint_values` (subject, endpoint, period, value, valid days, expected days, timeline version, computed time), registered with ADR-035 provenance.

| Kind | Definition | ATOM-HP example |
|---|---|---|
| **Signal summary** | Signal and value; optional daily window; a per-day or per-hour statistic (mean, sum, minutes or hours above a threshold); an aggregate over the period (mean of valid days, sum, count); minimum valid days | Mean hourly steps over tracking; nonsedentary hours = hours in 10:00–20:00 with mean METs > 1.5, summed over tracking |
| **Change** | Endpoint A in period X minus (or ratio to) the same in period Y | Change in daily steps from baseline (other studies) |
| **Event count** | Events of a name in a period; optional cap | Unplanned encounters over days 0–149, capped at 5 |
| **Visit value** | A visit field at a named visit | ECOG at visit 2, per assessor |
| **Adherence** | % valid days in a period, and adherent yes/no, from the wear protocol | Adherent on ≥80% of tracking days |
| **Group** | Cut an endpoint or attribute into labelled groups: thresholds, quantiles, or code lists | ≥10 vs <10 nonsedentary hours; age <45, 45–59, ≥60; ECOG 0 vs >0 |

**Group** endpoints become grouping columns for §5. A derived signal that no endpoint kind can produce (for example ATOM-HP's METs with interpolated weight and baseline correction) is made first, as a catalog contribution or a saved query (ADR-034 §6), and the endpoint then reads it.

### 6. A Study analysis on the Analytics tab

A new opt-in built-in analysis, `builtin:study` (ADR-032), with:

- **Subject timeline:** one row per subject showing periods, visits (out-of-window visits marked), events and daily device coverage, aligned by study day. This also serves monitoring: missing visits, subjects enrolled with no device data, wear falling off.
- **Per-subject heat map:** hour of day × study day for any signal (ATOM-HP Figs A2–A4).
- **Endpoints by group:** for each endpoint and period, n, missing, mean, SD, median and IQR by group (arm, attribute or group endpoint), with distribution and bar charts (ADR-029).
- **Endpoint vs endpoint:** a scatter of two endpoints with Spearman ρ.
- **Tests:** a fixed list: Shapiro–Wilk, Levene, Welch and Student t, Wilcoxon–Mann–Whitney, Spearman ρ, and Fisher's exact test for 2×2 tables, one- or two-sided as the user chooses. They are computed by one statistics module tested against SciPy reference values and labelled **exploratory, not adjusted for multiple comparisons**.
- **Everything else is a Python contribution.** Regression, mixed models, survival analysis, feature extraction and paper-specific figures are drafted by the agent (or written by hand) as Python contributions under ADR-032 §7 and ADR-034 §7. The model writes the code, never the results. The code reads `subject_periods`, `subject_events` and `endpoint_values` through the API, uses tested libraries (`scipy.stats`, `statsmodels`, `lifelines`, `pingouin`), and ships tests. It is first run on the synthetic reference fixture (ST-12), because the model never sees participant values. It runs through **Open as notebook** until Python is in the `api` image (D-31). Its output comes back as a derived signal or a published report (ADR-029), and it stays **Unreviewed** until a statistician approves it.
- **Export:** `endpoint_values` as CSV (one row per subject, one column per endpoint and period) with its codebook (§2d) for the study statistician, and to REDCap through RW-01 (ADR-033 §6).

Explore signals, the series API (A-11) and cohort comparison (ADR-021) gain a **study-day axis** (relative to day 0, or to a chosen visit or event) and **group by** any `subjects` column or group endpoint.

Project members see per-subject rows, as they already do (A-07, ADR-027). Chart and table counts under 5 are not suppressed on screen; the agent sees them as "<5" (§8).

### 7. Lock and blinding (phase 4)

- **Lock analysis plan:** an Admin locks a timeline version with its endpoints. The lock records a hash of the definition, who locked it and when, and is audited (`study.lock`). Later changes create a new version marked *after lock*, and results computed under it say so. This lets a study show that its endpoints were defined before anyone saw results by arm.
- **Blinding:** a project capability, `see_arms`. Members without it see arm codes masked as A, B, … in every surface, the agent included. Unblinding is an audited capability change.
- **Data freeze:** a snapshot of `endpoint_values` under a locked version, kept for the record.

### 8. The agent works through the timeline

The ADR-034 agent gets:

| Tool | Class |
|---|---|
| `get_study_timeline`: periods, visits, events, arms (masked when blinded), versions, lock | read |
| `get_endpoint_summary`: endpoint × period × group statistics and test results from §6 | aggregate (no per-subject values; counts under 5 as "<5") |
| `propose_study_timeline`: a draft from REDCap's events, or from the protocol text the user pastes | propose |
| `propose_endpoint`: an endpoint definition from the user's words, shown as a confirm card with the definition in plain language | propose |

The `ts_*` tools accept a **period** or a **study-day range** in place of dates. The agent still never computes numbers itself, and it does not get a general statistics tool: tests come only from the §6 list.

### 9. Audit

`study.timeline.save`, `study.endpoints.compute` (endpoints, row counts, timeline version), `study.export`, `study.lock` and `study.unblind` go to the audit log, with definitions and counts and never values.

## Alternatives considered

| Alternative | Why not |
|---|---|
| Keep calendar dates; enter per-subject date ranges in each analysis | What happens now. It doesn't scale past a handful of subjects, and each analysis defines periods slightly differently. |
| Let the agent write each analysis as free SQL (ADR-034 §5) | Fine for exploring, which it already allows. But definitions aren't named, versioned, shared between charts or lockable, so the result cannot be the study's analysis of record. |
| Adopt CDISC SDTM/ADaM or the OMOP model | Built for regulatory submission and EHR research, far heavier than an academic wearable study needs. The design borrows their ideas (a subject-level table, visit windows, analysis flags, a locked analysis plan) without the format. |
| Do all endpoint work in notebooks | Notebooks remain the route for models and edge cases. Endpoints in the platform are needed for in-app charts, REDCap write-back and locking. |
| Copy the wear rules into the timeline | Two places to define a valid day would drift apart. The timeline references the wear protocol. |
| A general statistics engine in the app | Easy to misuse and hard to validate. A short tested list covers the common two-group and correlation questions. |

## Consequences

- Charts, cohort comparison and the agent can align subjects by study day and group them by arm or attribute.
- A study's endpoints become named, versioned data with provenance, which can be exported, written back to REDCap and, later, locked.
- Two new platform-built tables per dataset (`subject_periods`, `subject_events`) and one per project-dataset pair (`endpoint_values`).
- The REDCap connection reads three more REDCap API contents (arms, events, form–event mapping), all metadata.
- A synthetic study shaped like ATOM-HP (subjects, hourly heart rate, steps and energy, daily weight, two visits with three ECOG ratings, encounter events) is needed as a docs fixture and acceptance test (ST-12). No real participant data is used.
- **Upgrades need no manual step.** Existing installs get the new platform tables and columns (`w4h.study_timelines` and the like) when the new `api` image starts: `ensureSchema()` re-applies `schema.sql`, which stays additive (`CREATE TABLE IF NOT EXISTS`, `ADD COLUMN IF NOT EXISTS`), then runs any pending migrations (ADR-031 §9). Nothing here needs a rename, drop or data rewrite, so no numbered migration. The per-dataset tables (`subjects`, `device_assignments`, `events`, `subject_periods`, `subject_events`, `endpoint_values`) are not created by the upgrade: they are made through the ingest path the first time someone saves a roster, uploads events or saves a timeline. Datasets that never use these features are untouched. The column dictionary is JSON in `w4h.tables.mapping_json`, so it needs no schema change; existing REDCap connections pick up labels, choices and units at their next sync.
- **Older `subjects` tables.** A `subjects` table from an earlier import or REDCap sync lacks `time_zone`, `included` and `exclusion_reason`. Code reading it treats a missing column as its default (the project time zone; included), as wear compliance already does by picking whichever columns exist, and the next save from the roster editor writes the full set.
- **Release note for the REDCap guards.** After the upgrade, a REDCap connection that maps an unflagged free-text field is refused at its next sync until the Admin allows or removes that field (ADR-033 Amendment A1). This is a behaviour change, not a schema change, and the release's What's New must say so.
- **Open:** pre-filling the roster from a device vendor's participant metadata (for example the Empatica export's `metadata/` folder, which the importer skips today, and which must be checked for identifiers first), pooling one endpoint across studies with different timelines (multi-site studies with separate protocols), repeating anchors (one period set per chemotherapy cycle), time-to-event endpoints (first event, censored at period end), more than one day 0 per subject in crossover designs, periods relative to visits that never happened, imputation rules beyond "valid days only", and whether `endpoint_values` should also be offered to other projects through dataset sharing.

## Phasing

| Phase | Scope | MVP rows |
|---|---|---|
| 1 | Subject roster without REDCap, device assignments, inclusion columns, REDCap and local columns together, column dictionary; day-0 field in the REDCap mapping or a `subjects` column; study-day axis and group-by in Explore signals, the series API and cohort comparison | ST-01, ST-02, ST-03, ST-13, ST-14, ST-16, ST-17 |
| 2 | Study timeline, drafts from REDCap events, `subject_periods` and `subject_events`, the subject timeline view; visits and events from CSV; synthetic ATOM-HP-shaped fixture | ST-04, ST-05, ST-06, ST-12, ST-15 |
| 3 | Endpoints and `endpoint_values`, endpoints-by-group card, fixed tests, CSV export; agent tools; then RW-01 write-back | ST-07, ST-08, ST-09 |
| 4 | Lock, blinding, data freeze; repeating anchors and time-to-event | ST-10, ST-11 |
