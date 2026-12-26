---
title: "ADR-024 — Ingest assistant: obscured file profiles, csv-batch, generated runnable package"
description: App file chooser builds a PHI-obscured profile; Import-mode chat proposes a GeoMTS mapping spec; ingest uses the same csv-batch path as sample importers; the durable output is a downloadable runnable package (manifest + notebook + CLI) the researcher can edit if the UI mapping is wrong.
updated_by: nocera@usc.edu
updated_at: 2026-08-25T00:00:00.000Z
---

**Status:** Draft
**Date:** 2026-08-25
**Amended by:** [ADR-041](ADR-041-team-importers-spec-fixtures-dry-run.md) (the dataset spec becomes a versioned import spec with fixtures, a dry run and a browser load); [Amendment A1](#amendment-a1--one-file-profile-that-goes-with-the-files-2026-12-17) (one profile everywhere; Import hands it to the chat; codes and serials hidden in file names; server-side profiles; no pasted headers).
**Relates to:** ADR-003 (table model), ADR-007 (API keys), ADR-008 (GeoMTS), ADR-012 (share ≠ link; discoverable), ADR-014 (PHI-safe AI chat), ADR-016 (paired sample/importer repos), ADR-017 (Samples sandbox), ADR-018 (no project notebook registry), ADR-022 (run.sh / Update vs Full)
**References:**
- MVP D-09, D-12, D-13, D-26, D-27, D-35
- [guide/ai-chat.md](../guide/ai-chat.md)
- [guide/sample-packages.md](../guide/sample-packages.md)

---

## Context

Team admins need to load **their own** CSV (or similar) files into a writable catalog dataset, then re-run **Update** (append) and **Full** (replace) later — the same modes first-party sample importers already expose via `POST /datasets/:id/import/csv-batch` and `run.sh`.

That path exists today only for **published** vendor samples ([ADR-016](ADR-016-paired-sample-importer-repos.md) Fitbit / ICDE pairs) and for researchers who already know how to adapt those repos. There is no in-app CSV ingest UI (D-09 still Todo). PHI-safe chat’s Import mode can explain mapping, but it must not read local files and must not take raw rows ([ADR-014](ADR-014-ai-assistant-claude.md)).

ADR-016 rejected a consolidated **vendor-parser** catalog (`w4h-ingest` as a device abstraction layer) because export shapes differ too much. That rejection still holds for *parsers*. It does not block:

1. An **app-owned file chooser** that samples files in the browser
2. A **PHI-obscured profile** sent to Claude so it can propose a GeoMTS mapping spec
3. A **generic csv-batch client** parameterized by that spec (same API as the samples)
4. A **downloadable runnable package** (notebook + CLI + `run.sh`) so a human can fix the mapping when the UI/assistant gets it wrong

W4H still does not register project notebooks ([ADR-018](ADR-018-contributions-catalog.md)). The package is an artifact the researcher **keeps** (download / their git), not a `w4h.contributions` row and not an `.ipynb` blob in the database.

## Decision

### 1. App samples files; Claude never sees the filesystem

The ingest assistant lives in the **app** (dataset overview / ingest dialog), not as an LLM tool with file access.

- Browser `<input type="file" multiple>` (and/or directory). Files stay in the page’s `File` list.
- JS builds a **file profile** per file: name, size, encoding/delimiter guess, header names, inferred types, approximate row count, cheap structural hints (column looks like time / id / lat-lon).
- A few **preview rows** are parsed **in the browser** for the user and for obscuring (below). Whole files are never uploaded to Anthropic. Ingest of the full file uses `csv-batch` (browser chunks while the `File` is still in memory, or the generated CLI later).

Same ingest ACL as today: Team admin or project owner on a writable dataset; read-only sample datasets reject all API ingest ([ADR-017](ADR-017-community-package-registry.md)). Ingest is **the PI’s own team catalog**, not a publish.

### 1a. Private to the PI’s project until they submit

The primary actor is a **physician PI** (UI: **Admin** — Team admin / project owner). They load files into a dataset **linked to their project**. That is trial work, not a community contribution.

Until the PI explicitly **submits packages to Super admin**, ingest must not:

| Action | Default |
|---|---|
| **Share** the dataset to another team ([ADR-012](ADR-012-project-dataset-linking.md)) | Off — no `dataset_shares` row |
| Appear in other teams’ **Others** catalog | Off — `discoverable = false` for datasets loaded (or created) via **Import files…**, even though generic catalog create today defaults Discoverable **on** (D-23). Own-team members still see **Mine**. |
| Insert `w4h.contributions` rows | Off |
| Seed **W4H Samples** canonical tables ([ADR-017](ADR-017-community-package-registry.md)) | Off |
| Copy rows into git or a public sample repo | Off — live tables stay in the team’s isolation schema |

Own **project members** (Admin / User on that project) keep their existing access to the linked dataset. That is the trial team, not “sharing with others.”

**Submit to Super admin** is a later, deliberate step (not built with first ingest). The PI sends two packages for **curation**, not a live dump of the project’s PHI:

1. **Importer package** — the downloaded runnable instance (`manifest.yaml` + notebook + CLI), edited if needed
2. **Data package** — a **synthetic or de-identified sample** that exercises that importer (ADR-016 sample repo shape). Super admin does **not** receive automatic access to the live project dataset.

Super admin then may catalog the pair (`w4h-sample-<vendor>-<format>` + `-importer`), optionally seed Samples. That is verification. It is **not** the same as **Share** to another research team (still a separate PI decision).

If the PI only wants another lab to query the live dataset, they use Share — still explicit, still not this ingest path.

### 2. PHI is obscured in the app before any Claude turn

Import mode may receive a **structured, app-built profile**, not raw wearable rows. The app redacts preview cells **before** they enter the chat payload (and the existing strict-mode scanner still runs as defense in depth).

Obscure at least:

| Class | Treatment in the profile sent to Claude |
|---|---|
| Subject / participant-like columns | Stable per-session token (e.g. `id_a3f1`), not the source value |
| GPS / high-precision coordinates | Presence + rough type only, or heavily coarsened; not full tracks |
| Emails, MRNs, long digit runs | Dropped or replaced with a type placeholder |
| Timestamps | Shape/format examples (`YYYY-MM-DD`, `HH:MM:SS`) rather than a real subject’s timeline when feasible |

**Keep:** file names, sizes, headers, inferred types, delimiter, signal-count / null-rate hints that do not include identifiers.

Unobscured cells may stay on screen for the human confirming the mapping. They must not be in the Anthropic request. Nothing skips this step.

### 3. Three artifacts — do not mix them with Contributions verification

| Artifact | Who creates it | Catalog (`w4h.contributions`)? | When |
|---|---|---|---|
| **Scaffold template** (`w4h-ingest`) | Platform / first-party git repo: generic csv-batch client + notebook + CLI + `run.sh` | **Optional, once** — Super admin may list the *engine* so people can find it. It is not required for the App ingest path. | Built with the feature, like other first-party tools |
| **Mapping spec** | Ingest assistant session (Claude proposes, user confirms) | **Never** | During Import on a dataset |
| **Runnable instance** (zip / folder) | **Assembled in the App at download time** (scaffold copy + filled `manifest.yaml` + dataset id). Lands in the user’s Downloads / their git. | **Never** — unverified, study-specific | After confirm (even if ingest then fails) |

Contributions registration is a **verification** step ([ADR-018](ADR-018-contributions-catalog.md) Super-admin curation; [ADR-022](ADR-022-in-app-contribution-run-trigger.md) `runnable`). This workflow happens **before** that. Auto-inserting a catalog row for every study dump would either skip verification or block ingest until Super admin reviewed it — both wrong.

A cleaned, reusable vendor export may **later** be published as an ADR-016 pair (`w4h-sample-<vendor>-<format>` + `-importer`). That is the PI’s **submit to Super admin** step (§1a), after the mapping has been proven on their private project — not a gate on first ingest.

### 4. How the App uses it (no contribution run)

The App is the csv-batch client for this workflow. It does **not** call `POST /contributions/:slug/run` and does not clone a generated repo.

1. Team admin / project owner opens a **writable** dataset → **Import files…** (distinct from **Run import…**, which remains sample-contribution only).
2. File chooser → obscured profile → Import-mode chat proposes spec → user confirms.
3. Persist the confirmed spec on **that dataset** (file→signal binding + mapping; `w4h.tables` still receives mapping at ingest). Re-runs do not need Claude.
4. **Load** while files are still in the chooser: the App chunks `File` objects to `POST /datasets/:id/import/csv-batch` (same payload as sample importers). Modes **Update** / **Full** as D-33.
5. **Download package**: the App zips the first-party scaffold + this dataset’s `manifest.yaml` (and README with dataset id). That zip is the editable fallback and the cron path. It is not uploaded back into W4H and is not a Contribution.

**Re-import in the App:** choose files again; the App applies the **saved dataset spec**. If the spec is wrong, download (or re-download) the package, edit `manifest.yaml` / notebook locally, run the CLI against the same dataset id, then optionally paste the corrected YAML back into the dataset spec UI.

**Not in the App:** cron, and any run that needs a directory on disk the browser no longer holds. Those use the downloaded CLI/`run.sh` with `W4H_API_KEY` in local `.env` ([ADR-007](ADR-007-authentication-model.md)).

### 5. Package contents (instance)

Claude proposes an ADR-016-shaped **`manifest.yaml`**: `table_prefix` / vendor slug, per-file `signals[]` (`slug`, `file`, `columns`, `geomts_mapping`, `sampling_interval`, `dedupe_columns`).

| Piece | Role |
|---|---|
| `manifest.yaml` | Mapping spec (this dataset’s files) |
| Notebook | Load manifest, chunk CSVs from a local data dir, `POST .../import/csv-batch` |
| CLI + `run.sh` | Cron / **Update** (`append`) / **Full** (`replace`) |
| README / `.env.example` | Dataset id, API base, data-dir convention; no secrets |

Fill the generic scaffold with YAML; do not generate a unique Python importer per study. If the CSV is too irregular, edit the notebook or fork the scaffold **locally**.

### 6. Execute with the sample-importer method

Ingest is `POST /datasets/:id/import/csv-batch` with `signal`, `table_prefix`, `columns`, `mapping`, `mode`, `dedupe_columns`, `rows`. Physical tables and `w4h.tables` registration stay as they are (ADR-003 / ADR-008). Modes match ADR-022 / D-33: **Update** = append; **Full** = replace (dependents check + audit when replacing a loaded dataset).

In-app **Run import…** stays for **catalog-curated** `runnable` sample importers that clone git data repos. The ingest assistant is a separate control on the same dataset pane.

### 7. Amendment to ADR-016

ADR-016’s rejected alternative was a **consolidated vendor-parser catalog**. This ADR does not add device drivers. It adds a **mapping assistant + generic csv-batch client + generated package**. First-party Fitbit / ICDE **paired repos** remain the model for published samples.

## Amendment A1 — one file profile that goes with the files (2026-12-17)

**Status:** Draft. Items 1–3, 7 and 8 are built on `luciano/docker-pilot-install` and were tried once in the UI on 2026-12-18 (that try found the folder-name leak and the `sep=` problem fixed below). Items 4–6 are not built.

**Problem.** Import… already recognises a group of files it has no importer for (for example ActivPAL) and can show them to the person. The chat can profile a file dropped on it. But the two are not connected: when someone asks the assistant to draft an importer, it asks them to paste a header line, or to find the file on their drive and drop it again. File names also leaked codes. The §2 rule kept file names, and the browser only replaced runs of four or more digits in them, so `P012-CREA-PB09010394-AccelerometerComp.csv` went out as `P012-CREA-PBn-AccelerometerComp.csv`, with the participant code still in it.

**Decision.**

1. **One profile, one builder.** Every place that holds a file builds the same profile (`src/utils/dumpProfile.js` in the app, and §4 below on the server): obscured path and name, size, delimiter, headers, column types, approximate row count, a `looks_like` guess and, once grouped, the file count. Files with the same header are grouped, so the assistant sees one shape and a count, not a list of wearers.
   - **Sizes and row counts are rounded** to two significant figures; the assistant needs the scale, not the value.
   - **A leading `sep=;` line** (Excel and PALbatch exports) gives the delimiter, and the header is read from the next line. Before this, such files were profiled as two columns, `sep=` and an empty name.
   - **The server's identifier check reads the profile's text fields only** (name, path, delimiter, headers, column types, `looks_like`). Sizes, row counts and file counts are numbers W4H computed, and checking them flagged a 3.7 GB group's byte count as a "long number (possible identifier)".
2. **Import hands the profile to the chat.** Every **No importer** group in Import… (a known vendor without an importer, or unrecognised CSVs) has **Draft an importer with AI**. It profiles that group's files in the browser, opens the chat in agent mode in a new conversation, attaches the profiles as pills and prefills the question. **Nothing is sent until the person presses Send**, and they can remove a pill first. The server runs its usual identifier check on the profiles (ADR-014). The person is never asked to paste a header or open the file again.
3. **File names: codes and serials are hidden.** This replaces §2's "keep file names". In the last path segment, every token that contains a digit (participant code, device serial, date) becomes `*`. A word glued to a code is kept (`P012DailySummaryOutcomes.csv` → `*DailySummaryOutcomes.csv`). Words without digits stay, because they say what the file is (`*-CREA-*-AccelerometerComp.csv`). **Folder names get the same rule** (`…/ActivPAL Free Living Data/SBS005H/…` → `…/ActivPAL Free Living Data/*/…`): per-participant folders carry the same codes as file names, and the earlier folder rule only caught names starting with `p`, `participant`, `subject`, `sub` or `id`. **Limit:** a name with no digits (`John Smith steps.csv`) is not caught by this rule. The server's identifier check is the backstop, and §5 adds the person's review.
4. **Server-side profiles (`get_file_profile`).** A **read** agent tool profiles files the server holds: staged uploads during their lifetime (MVP H-13), and later the import provenance of loaded tables (ADR-035), which keeps each table's source header. The agent can then fetch a profile itself instead of asking for one. Same output and limits as the browser profile.
5. **Safe extras in the profile**, added to both builders and to the server's list of allowed fields (`PROFILE_KEYS`):
   - **time format**: Excel serial days, ISO, US dates, epoch seconds, with the time zone if the file states one;
   - **code columns**: for a column with at most 20 distinct short values (an activity code 0/1/2, a record type), the list of values, with counts under 5 shown as "<5". Never for a column that looks like an identifier, a free-text field, or a date;
   - **numeric ranges** rounded to two significant figures, so the agent can tell steps from counts per minute.
   
   The profile pill shows these before sending.
6. **One generic importer skill, not one tool per device.** Drafting an importer from a profile becomes the `importer-from-profile` skill ([ADR-040](ADR-040-agent-skills.md)). Device knowledge goes in its reference files: time encoding, codes, file kinds and pitfalls, one file per device (activPAL, ActiGraph, Axivity, …). `start_activpal_importer` becomes `start_importer_from_profile`, which takes a profile, not a pasted line. A new device then needs a reference file and a detector entry, not server code.
7. **Device detection uses export words.** The vendor list recognises a device from words in file names as well as headers. ActivPAL now also matches `…DailySummaryOutcomes.csv` and `…-CREA-….csv`, not only `AccelerometerComp` or `activpal` in the name.

8. **Every chip says what it sends.** Clicking a chip in the chat composer opens a panel with exactly what goes with the next question. For a profile: file count, kind, masked name and folder path, delimiter, rounded size and rows, and each column with its type. For the page chip: the address. For the project chip: the name, a link and the project page titles. Removing a chip leaves it out. The panel text must match what the server adds (`lib/ai/prompt.js`); when one changes, so does the other. **A sent question's pills stay clickable** in the conversation history, opening the same panel from a snapshot taken at send time, so what was sent to a past question is as checkable as what is about to be sent to the next one.
9. **The profile finds the table and says what it found (2026-12-19).** Exports such as activPAL daily summaries can start with vendor lines (title, participant, software) above the table. The profiler takes the header from the longest run of lines with the same column count and reports `header_row`, counted as the import spec counts it (every line, after any `sep=` line). The lines above are never sent. It detects the text encoding (`encoding`: UTF-8 or UTF-16 by byte-order mark or zero bytes). A header cell that looks like a value (date, number, code like a participant id, e-mail) is sent as `*`, and `header_problem` says why (`no_header_row`, `values_in_header`, `one_column`). The assistant explains these in plain words and never says W4H hid the column names. Import specs read UTF-8 only; UTF-16 support waits for a confirmed vendor that writes it. Cells are split with quotes respected, trailing empty cells are not counted, and when rows are ragged the header is the first line with the most common column count. Codes inside a header cell (a file name such as `P012.datx`) are masked like file names. The file preview has a **Raw text** view of the first 16 KB as saved (encoding detected, tabs and Windows line ends shown), so a person can see the delimiter and any vendor lines without opening the file elsewhere; it stays in the browser.


**Unchanged:** the profile never holds row values; Claude never reads files; drafts are team-private (ADR-037); W4H never runs a drafted `run.sh`.

## Consequences

**Positive:** Private datasets get the same ingest contract as samples (API, mapping registry, Update/Full, CLI). Claude never needs filesystem access. When the assistant is wrong, the researcher has a notebook they can edit instead of a dead-end UI. ADR-018’s “no project notebook registry” is unchanged.

**Negative / risks:** Obscuring is heuristic (same class of caveat as ADR-014). Generated YAML can be wrong; the package is the mitigation. Browser ingest cannot satisfy cron (files are not retained). A generic reader will not cover every vendor quirk — those become local scaffold edits or a later ADR-016 pair. Two ingest buttons on the dataset pane (**Import files…** vs **Run import…**) must stay visually distinct so PIs do not think an unverified zip is a catalog contribution.

## Alternatives not chosen

- **Claude reads local files / raw rows** — rejected; PHI egress and no filesystem in the browser sandbox.
- **UI-only ingest, no package** — rejected; leaves no editable fallback when mapping or parsing fails.
- **New ICDE-style git pair for every study dump** — rejected as the default; too heavy, and private data should not be a public sample repo.
- **Store generated `.ipynb` on the project** — rejected (ADR-018).
- **Vendor parser framework / ingest catalog of drivers** — still rejected (ADR-016).
- **In-app Run import… against arbitrary local paths** — rejected; the API host cannot see the researcher’s disk. CLI/notebook on the machine that has the files.
- **Register each generated package as a Contribution so the App can run it** — rejected; catalog = Super-admin verification (ADR-018 / ADR-022). This workflow is unverified first ingest. The App posts `csv-batch` itself; the zip is a local fallback.
- **Require the `w4h-ingest` scaffold to be cataloged before anyone can import** — rejected as a gate. Cataloging the engine is optional discoverability. The App path only needs `csv-batch` + a dataset spec.
- **Ingest implies catalog publish or dataset share** — rejected. PI ingest is team-private until they submit packages to Super admin (§1a) or separately Share (ADR-012).

## Changelog

| Date | Change |
|------|--------|
| 2026-08-25 | Initial draft. |
| 2026-08-25 | Split **scaffold template** (optional one-time catalog) vs **dataset spec** vs **downloaded instance** (never a Contribution). App ingest is `csv-batch` from the chooser + saved spec (**Import files…**), not `POST /contributions/:slug/run`. Catalog registration stays a later, optional verification step. |
| 2026-08-25 | **PI private until submit:** ingest stays on the owning team/project (no share, Discoverable off, no catalog row, no Samples seed). Super admin later receives an importer package plus a synthetic/de-identified **sample** data package — not automatic access to live PHI. Distinct from ADR-012 Share. |
| 2026-12-17 | Amendment A1: one profile builder; **Draft an importer with AI** on Import… groups with no importer; codes and serials hidden in file names (replaces §2 "keep file names"); `get_file_profile` on the server; time format, code lists and rounded ranges; `importer-from-profile` skill (ADR-040). |
| 2026-12-19 | Amendment A1 §9: the profile finds the table below vendor lines (`header_row`), detects UTF-16, sends value-like header cells as `*` with `header_problem`. |
| 2026-12-22 | Amendment A1 §8: a sent question's pills stay clickable in history, from a snapshot taken at send time (`w4h-app` `PhiSafeChat.vue`). |
| 2026-12-22 | Amendment A1 §8: the open chip/pill panel leads with a "This is exactly what gets sent to the AI" badge (people read the panel as a generic file description otherwise), and the profile's own summary line says explicitly that the profile, not the files, is what is sent. |
| 2026-12-18 | A1 after a first try in the UI: folder names masked like file names; `sep=` lines; sizes and rows rounded; the server checks only profile text fields; chips show what they send (item 8). |
