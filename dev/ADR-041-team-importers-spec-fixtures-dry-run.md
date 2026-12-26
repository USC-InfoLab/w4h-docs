---
title: "ADR-041 — Team importers: import spec, synthetic fixtures, dry run, load"
description: A team importer is drafted from file profiles as a declarative import spec (YAML), not code, whenever the files are tables. Only untouched vendor exports load; reformatted files are refused, and experimental devices declare a custom format. The browser runs the spec, so a researcher goes from draft to tested to loaded without installing anything and without W4H running unreviewed code. Fixtures come from a small public sample of the vendor's export when one exists, synthetic ones otherwise, plus altered copies that must be refused. A dry run on the real files shows what would load before anything is uploaded. Code packages remain for formats a spec cannot express, with the same fixtures and tests. First case: ActivPAL CSV exports.
updated_by: nocera@usc.edu
updated_at: 2026-12-18T00:00:00.000Z
---

**Status:** Draft  
**Date:** 2026-12-18  
**Amends:** [ADR-024](ADR-024-ingest-assistant.md) (the "dataset spec" becomes the default output of the ingest assistant, with a fixed format, fixtures and a dry run), [ADR-037](ADR-037-team-sql-modules.md) (team drafts of kind `import_spec`; code drafts carry fixtures and tests), [ADR-040](ADR-040-agent-skills.md) (`importer-from-profile` writes a spec first).  
**Amended by:** [ADR-042](ADR-042-importer-versions-git-and-editors.md) (versions, git, editors and remote RAs); [Amendment A1](#amendment-a1--the-device-clock-time-zone-is-chosen-at-load-2026-12-19) (the device clock time zone is chosen at load, per project and per subject).  
**Relates to:** ADR-008 (GeoMTS), ADR-016 (paired sample and importer repos), ADR-018 (catalog), ADR-022 (in-app Run), ADR-031 (pilot images never fetch code), ADR-035 (signal provenance), MVP D-35, D-39–D-41, D-42–D-49.

---

## Context

Drafting an importer with the assistant works (ADR-024 A1, MVP D-39), but what comes next is unclear:

- **A team draft cannot run anywhere in W4H.** Team drafts are files in Postgres (ADR-037); W4H never runs them. In-app Run (ADR-022) only starts catalogued, runnable packages, and pilot images carry them from build time and never fetch code (ADR-031). A team's importer runs only on someone's own computer, from the command line with a personal API key, until it is catalogued and shipped in a later release.
- **Drafts have no tests.** The starter tools write the importer, `contribution.yaml` and a README. First-party importers already declare `tests.automated` on synthetic `tests/fixtures`; drafts do not.
- **Nothing checks the real files before a load.** A researcher finds out what went wrong after rows are in the database, and clearing them (D-37) is the only undo.
- **ADR-024's declarative path was never built** (D-35: "Full Import files… load into a dataset still todo").

Most wearable exports are tables: CSV or TSV files, one or a few per participant, with a header, a time column and value columns. ActivPAL's PALanalysis exports (daily summary, events, AccelerometerComp) are such tables. Loading them needs rules, not a program.

## Decision

### 1. Two kinds of team importer; the spec is the default

| | **Import spec** (default) | **Code package** |
|---|---|---|
| For | Files that are tables (CSV, TSV, zipped CSV) | Formats a spec cannot express: binary files (`.datx`, `.gt3x`), joins across files, unusual parsing |
| What it is | One YAML file of declarative rules | `contribution.yaml`, code, `run.sh` (ADR-022) |
| Runs in | The browser, through the existing `csv-batch` endpoint | The person's computer, until catalogued and shipped in a release |
| Who can use it before review | The team, in the app | The team, from the command line |

The assistant writes a spec whenever the profiles fit one, and says why when they do not.

### 2. The import spec

A spec is data, not code. It lists file kinds; each kind becomes one signal (one table).

```yaml
spec: 1
name: activpal-palanalysis
title: ActivPAL PALanalysis exports
version: 0.1.0
time_zone: America/Los_Angeles      # the device clock; stored as wall-clock time (ADR-029)
subject:
  from: path                         # folder or file name, never file content
  pattern: "(?<subject>[^/]+)/[^/]+$"
vendor:                              # §2a: what an untouched export looks like
  device: activpal
  software: PALanalysis              # the export's own version line is recorded when present
  version_pattern: "PALanalysis (?<version>[0-9.]+)"   # optional, read from lines above the header
kinds:
  - id: daily_summary
    match: ["*DailySummaryOutcomes.csv"]
    fingerprint:                             # illustrative; taken from the device reference file
      header: [Date, Steps, "Sitting time (h)"]   # every column, exact names, file order
      header_exact: true                     # default: no added columns, same order
      delimiter: ";"
      time_order: increasing                 # default; "any" when the vendor does not sort
      # UTF-8 is always required; time.format sets the date style (a locale date means a re-save)
    header: { sep_line: true, row: 1 }       # a "sep=;" line, then the header
    signal: activpal_daily
    time: { column: Date, format: excel_serial_days }
    columns:                                 # illustrative names
      - { from: "Steps", name: steps, type: integer }
      - { from: "Sitting time (h)", name: sitting_h, type: number, unit: h }
    dedupe: [subject, time]
```

- **A fixed vocabulary.** Allowed transforms are: parse number or integer; parse date and time in a listed format (ISO, US, Excel serial days, epoch seconds or milliseconds, separate date and time columns); scale by a constant (unit change); map codes to labels from a table in the spec; take a value from the path with a named regex group; add a constant column. There are no expressions, no scripts and no `eval`. Anything else needs a code package.
- **GeoMTS roles come from the spec:** `subject`, `time`, optional `geo`, and the value columns (ADR-008). W4H writes them to `w4h.tables.mapping_json`, as importers do today.
- **The subject id comes only from the path or a named column.** It is shown to the person, never sent to the assistant (ADR-024 A1 §3).
- **Versioned.** Every change to a spec is a new version. Each load records the version (§7).

### 2a. Vendor exports only, as exported

W4H loads files **as the vendor's software exported them**. Files that someone has reformatted (opened and re-saved in Excel, columns renamed, reordered or deleted, files merged or split, dates retyped, rows filtered) are **not supported**. Such edits break reproducibility, lose the link to the vendor's documentation of each column and algorithm, and can change results without anyone noticing (for example a time zone applied twice, or rounding that turns 1-second epochs into duplicates).

- **Each file kind has a vendor fingerprint** in the device reference file (ADR-040 `importer-from-profile`): exact header names and order, delimiter, encoding, date and number style, metadata or version lines, file-name pattern, and how many subjects a file holds. A spec's `fingerprint` takes it from there; the person does not write it.
- **The dry run (§5) checks every file against it.** A file that does not match is marked **Not a vendor export** with the reason, and it is not loaded. Typical reasons:
  - header renamed, reordered, missing or extra columns;
  - dates or times in a locale style where the vendor writes Excel serial or ISO times; numbers in scientific notation (`4.5E+04`) or with thousands separators;
  - a delimiter, encoding or line format the vendor does not write; empty trailing columns (`,,,`) left by a spreadsheet;
  - two headers in one file (files pasted together), or several subjects in a file the vendor writes per subject;
  - a file name that does not follow the vendor's pattern (renamed by hand).
- **There is no override for a vendor device.** The message says what to do instead: export again from the vendor's software with the listed settings, and drop the export untouched. A study that only kept edited copies cannot load them; the team can still keep them as project documents.
- **Experimental devices are the exception.** A device with no vendor software (a lab prototype, a research sensor, a custom app) has no export to compare with. The team declares a **custom format** when it creates the spec: a column dictionary (name, type, unit, meaning, as in ADR-039 §2d), the file layout and the time convention. That declaration becomes the fingerprint, is versioned with the spec, and every table it loads is labelled **custom format** in its provenance (§7). A vendor device cannot be declared as a custom format.
- **What the export says about itself is kept.** When a file carries the vendor software name, version or export settings, the load records them with the table (§7), so results can be traced to the vendor's documentation.

### 3. Fixtures: public vendor samples first, synthetic otherwise, plus files that must be refused

**Where fixtures come from, in this order:**

1. **A small public sample of the vendor's own export**, untouched: vendor sample files, or an open dataset on Kaggle, PhysioNet, Zenodo or OSF that publishes the vendor's export as it came out. The assistant proposes candidates and the person chooses:
   - the device reference file lists known sources, checked by the core team (URL, licence, which file kinds, size, last checked);
   - the assistant may suggest others; the person confirms each one, because the assistant cannot verify a licence;
   - each choice is recorded with its URL, licence, checksum and the file kinds it covers.
   
   Only a few files and only the rows the tests need are kept. If the licence does not allow redistribution, the fixture stores the URL and checksum and the test downloads it when it runs; nothing is committed. Public research data is de-identified by its publisher, but it is still participant data: it stays in fixtures and never goes to the assistant beyond what a profile shows.
2. **Synthetic fixtures generated from the profile** when no public sample exists or none covers a file kind: one per file kind, from its header, column types, code lists and value ranges (D-41), with a fixed random seed, a few dozen rows. These are labelled **synthetic** in the test view. A public sample found later replaces them.
3. **The team's own de-identified sample** (ADR-024 §1a), only by choice, and required when submitting to the catalog, as for first-party importers (ADR-016).

Fixtures are never cut from the study's real files.

**Verifiable over invented, as much as possible.** The assistant asks whether a public sample or the team's own export is available before it generates synthetic rows, and uses one if offered; it writes synthetic fixtures only when neither is. Every test file says which kind it is.

**Chat wording.** "Fixture" is not a word to avoid: say "test files (fixtures)" once, then either word. A masked identifier in a file name or path is shown to the assistant as a numbered placeholder, `<identifier-1>`, `<identifier-2>`, …, not a bare `*`; its reply uses the same placeholder rather than an empty-looking quote.

**Edge cases** come from the device reference file and are added to whichever fixtures are used. For ActivPAL: Excel serial times crossing midnight and a daylight-saving change; non-wear codes; an empty file; a participant folder with no files.

**Negative fixtures: files that must be refused.** Each importer also ships altered copies of its fixtures, produced by a fixed set of transformations, and the test expects **Not a vendor export** with the right reason for each:

- re-saved by a spreadsheet: locale dates, scientific notation, trailing empty columns, a changed delimiter or encoding;
- header renamed, a column dropped, columns reordered;
- two files concatenated; subjects mixed in one file;
- a file renamed outside the vendor's pattern.

A spec whose fingerprint lets any of these through fails its tests (§4).

**Expected results** for each fixture: tables, columns and types, GeoMTS roles, row count, first and last time, rejected rows with the reason, and for negative fixtures the refusal reason. They are written with the fixture, reviewed by the person in the test view (§4), and kept with the importer.

### 4. Test on fixtures

- **Spec:** **Test on fixtures** runs the spec in the browser against each fixture and compares the result with the expected one. It shows pass or fail per fixture and per check, and the difference when a check fails. It runs automatically after each edit.
- **Code package:** the draft includes `tests/` (pytest) and `tests/fixtures/`, `contribution.yaml` declares them under `tests.automated` as first-party importers do, and `run.sh test` runs them. A GitHub Actions workflow file is included, so a pushed repo tests itself.
- **When a test fails,** the person can ask the assistant to fix it. The chat receives the failing check and the difference on the synthetic fixture. Fixture values are synthetic, so they may be sent.

### 5. Dry run on the real files

In Import…, with the files the person dropped, **Dry run** applies the spec to every file **in the browser** and uploads nothing. It shows:

- for each file: its kind, the subject, whether it matches the vendor fingerprint (§2a; a file that does not is **Not a vendor export** and is skipped), rows read, rows rejected with the reason, the time range, unknown codes and unmapped columns;
- for each signal: the total rows, subjects and time range, and the estimated size in the database;
- a preview of the first rows of any file, as the existing file peek does;
- **per table, on request: its column structure (name, type, description) next to a few of its own rows already mapped to those columns**, so the person can judge a table on its own before Load, not just on row counts. A **Load** checkbox per table, checked by default, lets them leave one out of this run without touching the others; unchecked tables are skipped at Load and can be reconsidered on the next dry run. This does not fix a wrong mapping — that still means fixing the spec.

The person sees real values; the assistant does not. If they ask the assistant for help, the chat receives only counts and reasons (for example "412 rows rejected in 3 files: time not an Excel serial number"), with file names masked as in ADR-024 A1 §3. A code package has the same step as `run.sh import --dry-run` on the person's computer.

### 6. Load

- **Spec:** **Load** streams each file in the browser, applies the spec and posts 500-row chunks to `POST /datasets/:id/import/csv-batch` with the spec's `signal`, `columns`, `dedupe_columns` and description. This is the same endpoint and permission check as every importer. Large files (the 3.7 GB ActivPAL AccelerometerComp group) are read in chunks, show progress per table, and resume from the last confirmed chunk after a dropped connection. Choices like D-38's full-resolution options are spec `options`.
- **Code package:** `./run.sh import` on the person's computer, with their personal API key and `W4H_DATASET_ID`, as today.

### 7. Update and provenance

- **The spec version is saved on the dataset**, so **Update** (append) and **Full** (replace) reuse it without another draft (ADR-022 modes).
- **Each table records what loaded it** (ADR-035, producer `import`): spec name, version and hash, or package slug and version; who ran it; when; the dry-run counts; the vendor software and version the files state (§2a), or **custom format** with the declared format's version; and where the importer's fixtures came from (public sample, synthetic or team sample).
- **A newer spec version is not applied to loaded tables by itself.** The dataset page shows "loaded with 0.1.0; 0.2.0 available" and offers **Full** with the new version.

### 8. Stored as team drafts; shared through the catalog

- **A spec is a team draft of kind `import_spec`** (ADR-037). The files are `spec.yaml`, `fixtures/` and `expected/`. The usual draft states apply, and a team Admin saves it.
- **Status follows the tests:** a spec can be used for a real load only after **Test on fixtures** passes on its current version. The person sees this as Draft, then Tested, then Loaded.
- **Submit to catalog** works as for other drafts: zip, a GitHub repo, the Super admin catalogs it (ADR-018). **A catalogued spec is usable by every team without a new release**, because W4H loads it as data and runs no code. A catalogued code package becomes runnable in the app in the next pilot image (ADR-031).
- The catalog gains the kind `import_spec`. Its review checks the fixtures, the expected results and the subject pattern. A pattern that captures more than a study id, such as a name, is refused.

### 9. What stays the same

- W4H never runs team code: not `run.sh`, not Python, not a spec expression (a spec has none).
- Real files never go to the assistant; it sees profiles, synthetic fixtures and dry-run counts.
- Loads use `csv-batch` and the dataset's ingest permission (project membership, ADR-027).

## Amendment A1 — the device clock time zone is chosen at load (2026-12-19)

**Context.** Most devices record wall-clock times with no zone; the vendor software sets the clock from the computer that starts the device. §2 put one `time_zone` in the spec, so every file an importer loads was read in that zone. A multi-site study, or devices set up centrally and shipped, would be stored hours off with no warning, and the only workaround was a copy of the importer per zone. The zone is a fact about the study's devices, not about the file format.

**Decision.**

1. **`time_zone` in a spec is a default.** It is used for the fixture self-check (so expected results do not depend on the project) and when nothing else is set.
2. **Load asks "Device clocks were set in".** The value comes from the project's `device_time_zone`, else the spec's default. The person can change it for this load and, if they manage the project, save it as the project's (`PATCH /projects/:id` `device_time_zone`, an IANA zone; fixed offsets such as `Etc/GMT+8`, shown as UTC−8, for clocks that ignore daylight saving).
3. **Per-subject exceptions.** After **Check files**, the subjects found can each get another zone ("Some participants' devices were set up in another time zone"), saved on the project as `subject_device_time_zones` (subject → zone). A subject's zone wins over the load's. Subject codes stay in the database and on the screen; they are not sent to the assistant.
4. **Changing a zone clears the check.** The files must be checked again before **Load**, so the first and last times shown are the ones that load.
5. **Provenance.** Each table's description records the zones used (`device clock read as America/Los_Angeles, America/New_York`). The import engine counts rows per zone (`time_zones` in each file's result).
6. **Device clock zone ≠ where the participant lives.** ADR-039's `time_zone` (subject's local time, for days and study days) stays separate. When the study roster is built (ADR-039), it carries an optional `device_time_zone` column that replaces `subject_device_time_zones`; until then the project map is the source.
7. **How to check** is shown at Load, in the chat's reply about a drafted importer, and in Help (*Check the time zone*): who set up the devices and on which computer; the first times against the visit log; nights in a plot; the night of a daylight-saving change.

**Not chosen.** One importer per zone (duplicates the format for a study fact); converting at analysis time (every query would need the zone, and stored instants would be wrong); guessing the zone from activity patterns (a check, not a source).

## Alternatives considered

- **Run team code in a sandbox on the server.** This is the most general option, but it means a container per run, resource limits and network isolation on every pilot install, and it reverses ADR-037's rule. It can be reconsidered for code packages after the pilot.
- **Run Python in the browser (Pyodide).** No server risk, but a large download, slow on gigabyte files, and a second Python environment to support. Specs cover the common case without it.
- **Only code packages, with better instructions.** This keeps a command-line step that most pilot researchers will not take, and leaves nothing to test in the app.
- **Fixtures cut from the real files.** Realistic, but they would put participant data into drafts, zips and possibly GitHub. Rejected; public vendor samples first, synthetic fixtures otherwise.
- **Accept reformatted files and normalise them.** It would load more studies, but the result could no longer be traced to the vendor's export or documentation, and silent edits (time zones, rounding, filtered rows) would pass into results. Rejected for vendor devices; experimental devices declare a custom format instead (§2a).
- **Only synthetic fixtures.** Simple and safe, but a generator built from a profile reproduces the importer's own assumptions. A real vendor export catches what the profile missed.
- **No dry run; rely on Clear imported tables (D-37).** Errors would be found after the load, and large loads take long to redo.

## Consequences

- A researcher can go from files to loaded tables in the app, with the assistant's help, without installing anything.
- Every team importer comes with tests that anyone can rerun, and every table says which importer version loaded it.
- The spec vocabulary will need to grow: each addition is a reviewed platform change to the browser runner and its tests, not a team decision.
- The browser runner becomes part of the ingest path. It must match what first-party importers do for the same files (time handling, dedupe, mapping), and its own tests use the same fixtures.
- Code packages still depend on the command line until a release ships them. That is acceptable for the formats that need code.

**Open:**

- Whether a team may use a spec that is Tested but not yet catalogued on a dataset shared with another team.
- Joins across file kinds (an events file plus a daily summary) as a spec feature, or code only.
- Converting a catalogued first-party CSV importer (Fitbit, glucose) into a spec, which would let it run on pilots without a new image.
- Applying the vendor-export check (§2a) to the first-party importers too, so the same edited file is refused whichever importer reads it.
- How often the core team rechecks the public sample sources listed in device reference files (links and licences change).

## Phasing

1. **Phase 1:** spec format and browser runner for one file kind per spec; vendor fingerprint check with negative fixtures; Test on fixtures; Dry run; Load through `csv-batch`; ActivPAL daily summary first (D-42, D-44, D-45, D-46, D-47, D-50).
   *Built 2026-12-18 (In review):* `w4h-app` `src/utils/importSpec.js` and `ImportSpecPanel.vue` (**Load with <importer>** on Import rows whose files match a saved team importer (plain wording: self-check on sample files, Check files, "Edited after export")), team draft kind `import_spec` in `w4h-api`. A spec may hold several file kinds. The ActivPAL daily-summary spec itself is not written: the real export header is needed (a public PALanalysis sample or the team's own header). Not yet built: dry-run counts to the assistant, resume after a reload, seeded synthetic fixtures, storing the vendor version with the table.
   *Built 2026-12-22:* per-table "Structure & sample" preview (columns + a few of the table's own mapped rows) and a per-table **Load** checkbox in the dry-run signals table, from data the dry run already computed (`signalSchema`, `result.sample`) — nothing new is read from the files.
   *Fixed 2026-12-22:* `w4h-api` `lib/ai/import-spec-guide.js` had the assistant end *every* reply in the conversation with the full "Save it to your team → Load → Share" checklist, even replies many turns after the save card had scrolled away or (for a non-Admin) was never shown at all — confusing ("press Confirm on the card above" with no card visible) and wrong for a non-Admin, whom `propose_save_team_module` refuses outright. The checklist is now scoped to the one turn it just proposed a save in, and a refused non-Admin proposal gets a plain-language explanation instead of the checklist. Also added plain-language, linked explanations for the US/day-first date assumption and for vendor columns left unloaded on purpose (new `guide/team-importers.md` sections **Check the date format** and **Why some columns are not loaded**), and clarified `fixtures/SOURCES.md`'s one-line purpose in the prompt.
   *Fixed 2026-12-22:* the checklist said "the card above" when the save-proposal card actually renders below the assistant's message (`ChatAgentTurn.vue` draws the message bubble first, the proposal card after) — reworded to "below this message". Also, the **Download zip** button on every draft-files card read like a required step next to Confirm; it is now visually secondary with a line saying it is optional (for the command line or a personal copy) and that saving to the team already keeps every file shown, fixtures included — nothing extra to download.
   *Fixed 2026-12-22:* on a saved import spec's page, **How to test it** linked to the top of `team-importers`, not the relevant step — now links `#3-test-it-on-its-test-files` directly. The **Contributions** icon in the top nav (`NavBar.vue`, `AdminNavBar.vue`) also did not light up on this page: its active check listed `contributions` and `contributionDetail` but not `teamModuleDetail`.
   *Fixed 2026-12-22:* a dropped file group recognized by a saved team import spec still showed **No importer** on the dataset import page (`RunContributionDialog.vue`): `planImportWizard`'s "Recognized" status only ever looked at catalog file importers, never at the team's own saved specs, which are checked separately only once a row is expanded. The status line now also checks `importersForRow(row)` and, when it matches, reads **Team importer · \<title>** instead, and the stale "not added to the database" note is skipped in that case. Catalog-recognized rows now also name the importer (**Recognized · \<title>**) instead of a bare "Recognized".
   *Fixed 2026-12-22:* saving a spec from the chat still showed **No importer** right after — `RunContributionDialog.vue` loads the team's import specs once, on mount, and nothing told it a new one had just been saved from the chat open alongside it. `stores/chat.js` gains `teamModulesVersion`, bumped by `ChatAgentTurn.vue`'s `save_team_module` confirm; the dialog now also refetches on that bump, no reload needed.
   *Fixed 2026-12-24:* a saved module could be invisible on **Contributions → Your team** with no explanation — that list is scoped to exactly one team (`GET /teams/:id/modules`), picked by a fallback with no way to choose, so a lab Admin with more than one team (common once ADR-036's lab holds several) would land on whichever team the fallback preferred, not necessarily the one the module was saved to. `ContributionsView.vue` now shows a team picker when the current lab has more than one team, driven through the shared `setActiveTeam` so clicking into a module afterward (`TeamModuleDetailView.vue`, which reads the same `activeTeamId`) resolves correctly.
   *Fixed 2026-12-24 (deeper fix, supersedes the above for Admins):* `w4h.team_modules` stayed keyed to `team_id` with no notion of the lab at all — even with the picker, a module built while working under one project's team was invisible from another project's team in the *same* lab, forcing a rebuild to reuse it (the exact complaint: "if I create an importer for a project and want to use it in another project I don't want to rebuild it"). `lib/team-modules.js`'s `listTeamModules` now takes `{ isAdmin }`: a lab Admin (Admin on every team in the lab, ADR-036) gets every module across the whole lab (`JOIN w4h.teams ... WHERE t.lab_id = …`, each row tagged with its own `team_name`); a plain project User still sees only their own team's modules, unchanged. `routes/team-modules.js`'s list route now resolves `isAdmin` via `isTeamAdminOnTeam` before calling it. No schema change: every module keeps the single `team_id` it was created under (shown as a badge on sibling-team cards) and single-item routes (get/zip/patch/delete/submit/sql) are unchanged — the admin can already reach any team in their lab through the existing per-team membership check, so a listed card just needs to carry its *own* `team_id` to the detail page. `ContributionsView.vue`'s cards now push `query: { team: row.team_id }`; `TeamModuleDetailView.vue` reads that (`ownerTeamId`, falling back to the globally active team) instead of always using `activeTeamId`, so opening, editing or deleting a sibling-team's module hits the team that actually owns it. Verified with a live-DB lab (two teams, one module each): the lab-wide join returned both; the old per-team query returned only one.
   *Fixed 2026-12-24 (removed the team picker):* once the list was lab-wide, the "Sedentary Breaks ▾" team pill next to the search box had nothing left to do — it could no longer change *what showed* (the list was already everything in the lab), so all it did was ask the Admin to think about team membership, an internal tenancy detail (ADR-036: Team = reusable people, not a work boundary) irrelevant to which contribution to reuse. Removed the dropdown, the per-card team-name badge, and `labTeamOptions`/`selectedTeamId`; the private section now just reads "Not public — only your lab sees these until shared," unconditionally on `activeTeamId` with no team-facing control. `GET /teams/:id/modules` still needs *a* team id to resolve the caller's lab, so `loadTeam()` keeps using the one `activeTeamId` already resolves to (silently); it is never surfaced for the Admin to pick. Also moved the function pills (Importers/Analysis/…) onto their own row below the search box instead of beside it, matching the reference layout the user pointed to.
   *Fixed 2026-12-24 (AI-drafted code package was never a code package):* §"Code package" above promises `run.sh`, `tests/` + `tests/fixtures/`, `contribution.yaml`'s `tests.automated`, and a CI workflow, "so a pushed repo tests itself" — but `lib/ai/contribution-starter.js`'s `filesFor()` for `kind: ingest/cli/script` wrote only `contribution.yaml`, `README.md` and a stub `main.py`: nothing runnable outside the app, nothing to test, no way to reuse it as a scheduled job. Confirmed by comparing to an actual published first-party importer (`w4h-fitbit-csv-file-importer`), which has all of the above. The scaffold now also writes `pyproject.toml`, `.env.example`, `.gitignore`, a real `run.sh` (`import` / `test`), `tests/test_main.py` + `tests/fixtures/`, and `.github/workflows/test.yml`; `contribution.yaml` gets a `tests.automated` block (`pytest tests/ -q`, fixtures at `tests/fixtures`). Verified every generated file parses: `bash -n` on `run.sh`, `js-yaml` on the workflow and on `contribution.yaml`.
2. **Phase 2:** the assistant drafts specs and fixtures, proposes public vendor samples, fixes failing tests from the difference, and offers a code package only when needed; code packages include fixtures, tests and the CI file; custom formats for experimental devices (D-43, D-49, D-51, D-52).
3. **Phase 3:** saved spec versions on datasets, Update and Full with a spec, provenance, and catalogued specs usable by every team (D-48).
