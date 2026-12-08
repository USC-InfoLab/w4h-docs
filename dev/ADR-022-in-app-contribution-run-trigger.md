---
title: "ADR-022 — In-app run trigger for runnable catalog contributions"
description: A button in the app may trigger one catalog-curated, Super-admin-vetted contribution's standardized entrypoint on a project member's behalf — narrower than the project-notebook registry ADR-018 rejected.
updated_by: nocera@usc.edu
updated_at: 2026-08-23T00:00:00.000Z
---

**Status:** Draft
**Date:** 2026-08-20
**Relates to:** ADR-006 (TRE), ADR-007 (authentication model), ADR-011 (HIPAA audit logging), ADR-015 (Docker notebooks service), ADR-018 (contributions catalog), ADR-023 (SQL analytics contributions)
**References:**
- MVP D-14, D-22, D-25, D-31, D-33

---

## Context

A physician PI (or other non-technical project user) wants to run the sample-data importer from a button in the app, instead of opening Jupyter and running cells by hand.

ADR-018 dropped `w4h.project_notebooks` and the `launch_notebook` ACL permission, reasoning that "W4H is not in the business of managing people's notebooks." That decision is scoped to **researcher-owned, unversioned, per-project notebooks** — including a researcher's own adaptation of a community notebook to their data (e.g. editing a YAML signal mapping because a CSV export doesn't match the sample manifest). It does not address executing a **platform-curated catalog contribution** (`w4h.contributions`) that ships an already-hardened, non-interactive entrypoint — the Super admin already vets these rows, and ADR-015 already has the `notebooks` Docker service preload one. The one line that actually bites is in ADR-015: the `notebooks` service is framed as "not managed infrastructure the platform operates on the researcher's behalf." A "click to run" button is exactly that, for exactly one blessed contribution, so it needs a narrow amendment there — not a reversal of ADR-018.

## Decision

### 1. Standardized `run.sh` entrypoint per contribution repo

A contribution that wants to be triggerable ships a `run.sh` at its repo root (first instance: `w4h-sample-fitbit-csv-importer`). Its contract:

- If `W4H_API_KEY` (and `W4H_API_BASE`) are already set in the environment, run non-interactively against them (service mode).
- If not set and attached to a TTY, prompt for them and optionally save to a local `.env`.
- If not set and not a TTY, fail fast naming the required env vars.
- Bootstraps a local Python virtualenv and installs the package, then execs the contribution's existing CLI. It adds no new import/ingest logic — only credential and environment wiring around a CLI that already exists.

The same script serves a human running it manually, and `w4h-api` triggering it on a user's behalf — one entrypoint, not two implementations to keep in sync.

### 2. `runnable` is an explicit, Super-admin-curated flag

`w4h.contributions.runnable boolean NOT NULL DEFAULT false`. Most catalog rows stay `false` (docs/link-out only, ADR-018's existing behavior, unchanged). First-party CSV importers (`w4h-sample-fitbit-csv-importer`, `w4h-sample-icde-demo-csv-importer`) and the SQL job `w4h-sql-compute-mets` are seeded `runnable = true`. This keeps the feature a narrow, opt-in, Super-admin-curated capability, not a generic "run any notebook" surface.

### 3. No new authorization layer — the existing ingest ACL already governs this

`run.sh` is just another authenticated API client: it calls `POST /datasets/:id/import/csv-batch`, which `assertCanIngestDataset` (`w4h-api/lib/ingest-csv.js`) already gates (**team_admin** on the owning team, **project owner**, or team-admin fallback per D-12 — **not** Super admin; **read-only** datasets blocked for everyone). This is true whether a human runs the script, or `w4h-api` runs it on the user's behalf using that same user's own API key (resolved server-side via the existing key-reveal/issue path, never rotating a key the user already has). The new `POST /contributions/:slug/run` route therefore requires authentication only — it does not duplicate the ingest ACL, and a user without ingest rights simply gets a `403` surfaced in the run's log, the same as if they'd called the ingest endpoint directly.

### 4. Two ways `w4h-api` can execute `run.sh` — only one built now

- **Built now:** `w4h-api` spawns `run.sh` directly as a subprocess on its own host (no Docker involved). In-app, a linked writable dataset opens a contextual dialog from the **Dataset overview** pane. On a **first load** (empty dataset) the button is **Import…** and the dialog title is **Import into dataset**. The dialog is **files-first**: EmbracePlus, Fitbit CSV export, glucose monitor, Empatica E4 — drop the export (for an Empatica Cloud dump, unzip and choose the `participant_data` folder with EmbracePlus; `--data-dir` remains optional). Shared **sample data** packages (Fitbit / ICDE) stay under **Contributions** for demos and broader reuse — they are not listed in this dialog. A dataset that already has tables keeps **Re-run import…** (**Update** / **Full**). The run always writes into **that catalog row’s own schema**. Unlinking an empty catalog row archives it so it does not linger under Add existing; unlinking a loaded row keeps it in the team catalog (re-linkable). **Update** / **Full** mode only appear when the target already has tables; **Full** truncates tables in *this* dataset only. On **re-runs** (dataset already has data), the importer is inferred from the last successful load or dataset-name keywords when possible and mode defaults to **Update**. The dialog also shows the equivalent `W4H_DATASET_ID=<id> ./run.sh import --mode <append|replace>` command and links to that contribution's setup docs.
- **Import mode (D-33):** the dialog offers **Update** (`--mode append` — adds missing rows/tables, never truncates, safe to re-run; default when the dataset already has data) and **Full** (`--mode replace` — truncates and reloads every signal table from source; default on an empty dataset). Choosing **Full** against a dataset that already has data triggers a dependents check (`GET /datasets/:id/dependents`): other **linked projects** (`project_datasets`, excluding the current one) and **active shares** (`dataset_shares`). If either is non-empty, the dialog names them and requires an explicit confirmation checkbox before the button enables; if neither is non-empty, it runs with only an informational note. This is **not** a Super-admin gate — Team admin/project owner authority is unchanged (§3) — the friction is about blast radius (does this replace data someone else is relying on), not about who is allowed to press the button. The dependents check does not (and currently cannot) look at derived datasets or model runs — there is no lineage table for those yet (MVP D-05, M-02 are still `🚩 Todo`); this is a known gap, not an oversight.
- **Audit trail:** every run start writes an append-only `w4h.audit_log` row (`dataset.import.update` or `dataset.import.full_reimport`, `resource_type: 'dataset'`, `details: { contribution_slug, run_id, mode }`) — independent of `w4h.contribution_runs`, which is mutated in place as the run progresses and is not itself an audit record. Even though a full re-import truncates the dataset's own tables, the fact that it happened, who triggered it, and when is retained forever per ADR-010/ADR-011.
- Before spawning, `w4h-api` now **ensures the contribution's repo (and, by the ADR-016 paired-slug naming convention, its data repo) is cloned next to it if missing, and best-effort fast-forwards it (`git pull --ff-only`) if already present** — never a forced/destructive update, since the sibling checkout may be someone's own working copy. This closes a real gap: the first build assumed the sibling checkout already existed and 500'd otherwise.
- On success, the run's target dataset is re-fetched (`GET /projects/:id`) without a full page reload, so table/observation counts and the "Loaded" badge update immediately. Fixed a related bug found while wiring this up: `hydrateDatasetSummaries` (`w4h-api/routes/projects.js`) resolved a registered table's physical presence from `w4h.tables.name` assuming a `public.<name>` location, but ingested tables are schema-qualified (`w4h.tables.physical_schema`/`physical_table`, e.g. `ds_sample_dataset.fitbit_subjects`) — so `physical_table_count` silently stayed `0` and the dataset looked stuck on "Needs ingest" even after a successful import. Now resolves `physical_schema.physical_table` first.
- **Designed, not yet built (tracked as MVP D-31):** in the Docker distribution, `api`'s image has no Python (ADR-015), so it cannot run `run.sh` itself; it will need to delegate over the internal Compose network to the existing `notebooks` container, which already has Python, git, and connectivity to `api`. Generalizing this to catalog rows beyond the seeded importer means a runtime `git clone <repo_url>@<repo_ref>` inside `notebooks`, which is a new GitHub-egress requirement for that container worth calling out explicitly when it's built, not assumed.

### 5. Amendment to ADR-015

ADR-015 frames the `notebooks` service as "not managed infrastructure the platform operates on the researcher's behalf." This ADR carves a narrow, explicit exception: `w4h-api` may trigger **one catalog-curated, `runnable = true` contribution's standardized entrypoint**, gated entirely by the existing dataset-ingest ACL, on a project member's behalf. This is distinct from, and does not reopen, either (a) the arbitrary per-project notebook registry ADR-018 rejected, or (b) centrally administered multi-tenant JupyterHub orchestration, which remains TRE territory per ADR-006.

### 6. Considered, deferred

- **A local/enclave client** (e.g. an Electron wrapper of the same `w4h-app` build, with the Run button's execution target made pluggable between the server-side route and a local IPC-driven `run.sh`) is real and buildable, but only actually needed where server-side execution can't happen at all — no runner deployed, or an enclave/TRE deployment where the platform isn't allowed to operate execution infrastructure on the researcher's behalf. A PWA install of the existing app buys nothing here: an installed PWA is still a browser-sandboxed page with no filesystem/subprocess access, so it can only call the same API a plain browser tab already calls — it is not a substitute for a genuine desktop shell. Not built; captured for when a concrete no-server-runner or enclave need shows up.
- **Enclave (TRE) support** — not attempted. Per ADR-007, TRE access is already "via a managed notebook session inside the TRE," with MFA enforced at IdP login and the session credential injected automatically — TRE already solves credential injection for this exact problem, without an API key or `run.sh` at all. TRE packaging remains "not planned" (ADR-006, ADR-015). If TRE support is ever wanted, it means teaching `run.sh` to also accept a TRE-injected session credential — separate, TRE-scoped work.
- **2FA** is not a blocker for this feature in Flexible mode either way: web login has no MFA for MVP (ADR-007), and the API key `run.sh` authenticates with is a separate, longer-lived credential not gated by a live MFA session.

### 7. SQL contributions share the run entry point (ADR-023)

`run.sh` stays the trigger for **Python/CLI importers** (subprocess). SQL jobs (`kind: sql`, `runnable = true`) use the **same** `POST /contributions/:slug/run` route with body `{ dataset_id }`; `contribution-runner.js` calls `runSqlContribution()` in-process instead of spawning `run.sh`. Notebooks may also call `POST /datasets/:id/contributions/:slug/sql` directly for a sync result — same engine, not a separate execute model. Do not collapse importer subprocess logic with SQL bind/execute, but do not invent a third in-app run surface either.

### 8. Import into dataset suggests; the importer decides (2026-12-02)

People know their files, not the device generation (Empatica E4 vs EmbracePlus), so **Import…** suggests the importer from the dropped files:

- Each file importer declares its own patterns on the `files` input in `contribution.yaml`: `detect` (file names such as `ACC.csv`, folders such as `participant_data/`, or globs such as `*_eda.csv`), `detect_headers` (column sets such as `Id,ActivityDate`), and `keywords` (words in a dataset name **or** in the dropped file path, such as `embrace` or `cgm`). `w4h-app` `src/utils/importerDetect.js` matches files against every importer's declaration. **What this install can load** is still that catalog of file importers.
- **Known vendors (even with no importer)** live in `w4h-app/src/utils/knownWearables.js` (ActivPAL / `.pml`, ActiGraph `.datx`/`.gt3x`, Axivity `.cwa`, Garmin `.fit`, …). That registry is only for naming and wizard steps. It does not load files. A new *loadable* device still needs an importer; adding a name-only vendor is a small app list so people are not told “unknown .datx”.
- **Mixed-folder cards.** One drop, one screen: each sensor is a **collapsible card** (ready to load / no importer / documents). Expand a row to Load that importer or read why it cannot load. After Load, that card is Done and the next ready card opens. Not a multi-importer spawn in one run.
- **Files first.** The dialog opens on the drop zone. The importer list sits behind **Choose the importer yourself** / **Choose a different importer**, and appears on its own only when nothing matched. After a drop the drop zone gives way to a summary: the importer, how many files load, and how many will not and why, then **Load**. Sample-data packages are not in this dialog ([ADR-016](ADR-016-paired-sample-importer-repos.md)).
- **Ingest size.** Self-hosted / pilot: W4H does **not** impose a 200 MB or 1 GB upload cap. How much you can load is the Postgres disk (and the browser staying up while files stream). A managed/hosted deployment may set `CONTRIBUTION_UPLOAD_MAX_BYTES` (and optional `CONTRIBUTION_UPLOAD_MAX_FILE_BYTES`) as a **platform quota**; per-account disk quota is the same mechanism later, not a second dialog limit. Large optional files (`optional_files`, for example EmbracePlus raw Avro) stay a checkbox because they are slow, not because of a hidden byte cap.
- **Skipped files are explained, not just counted.** Each importer describes what it skips (`ignored_files`: match, label, why; `outside_include`), for example site metadata: "Changes to each participant's settings and, if your study collects it, demographics. Not loaded." Large files the importer can load on request are listed under `optional_files` with the same fields and a checkbox (EmbracePlus raw Avro).
- Only names and each CSV's header line are read, in the browser. Nothing is uploaded until **Load**.
- **Uploaded files are short-lived.** On **Load** the chosen files go to an upload folder on the API (`CONTRIBUTION_UPLOADS_ROOT`, a temporary folder by default). They are copies of participant data (PHI), so they live only as long as the import needs them: deleted when the importer stops, whether it succeeded or failed (`after_run`); when the run fails to start (`start_failed`, by the API, and by the app if the response is lost); when the person cancels or the dialog or tab closes mid-upload (`cancelled` / `upload_failed`, the tab case by a `keepalive` request). Anything left (computer asleep mid-upload, API stopped mid-run) expires once untouched for **6 hours** (`CONTRIBUTION_UPLOAD_TTL_HOURS`); the API sweeps at start and hourly, and never touches an upload a running importer is reading. Each deletion writes `contribution.upload.delete` to the HIPAA audit log with the reason, file count and bytes, never names ([ADR-011](ADR-011-hipaa-audit-logging.md)). The import audit row (`dataset.import.*`) records the uploaded file count and bytes.
- An empty dataset starts on **Choose the importer for your files…** unless it was loaded before or its name contains a declared keyword. It does not default to the first importer alphabetically.
- One clear match switches the importer and says so (with a button to go back). A tie asks the person to choose **below** the summary (the picker is not at the top). No match lists the importers in this install and still asks them to choose below — it does not say W4H “couldn’t tell” when the files simply match none of those importers. CSV header detection reads past a short vendor preamble (not only line 1).
- **The importer is the safety net.** Each file importer refuses, in `plan`, files that match none of its known shapes (`mapping.check_recognized`): if no file is recognized, it stops with "None of these files look like … files … Nothing was loaded"; if only some are, it warns and lists them. `W4H_ALLOW_UNRECOGNIZED=1` overrides this on the command line. Each importer tests that its own fixtures pass, that other devices' files are refused, and that its `detect` / `detect_headers` patterns match its fixtures.

### 9. Choices for one import (2026-12-08)

Some data is useful to a few studies and too large to load by default, for example the EmbracePlus accelerometer, gyroscope and pulse wave at 64 Hz (about 115,000 rows per sensor per 30-minute recording). An importer declares such choices in `contribution.yaml`:

```yaml
options:
  - key: raw_accelerometer        # lower-case, becomes W4H_OPTION_RAW_ACCELEROMETER
    type: boolean                 # the only type for now
    default: false
    requires: "*.avro"            # shown only while these optional_files are included
    label: Accelerometer at full resolution (64 Hz, in g)
    help: Plain words on what it adds and when you need it.
    rows_per_file: 115200         # for the dialog's "adds about N rows"
```

- The import dialog lists the choices that apply under the optional files, with the rows each would add. Nothing else in the dialog is device-specific.
- `POST /contributions/:slug/run` takes `options: { key: true|false }`. The API refuses keys the importer did not declare and values that are not booleans (400), fills the defaults for the rest, and sets `W4H_OPTION_<KEY>=1` or `0` for `run.sh`. Inherited `W4H_OPTION_*` variables from the API's own environment are dropped. Choices the person turned on are recorded in the run's usage event and the `dataset.import.*` audit row (keys only).
- Choices are declared by the importer, so an importer adapted with the ingest assistant ([ADR-024](ADR-024-ingest-assistant.md)) can declare its own: a different rate, a resampled table, a subset of sensors. W4H does not offer a generic resample or unit setting in the dialog.
- **Units.** Values are loaded in physical units, not raw sensor counts. The EmbracePlus importer converts accelerometer and gyroscope counts to g and °/s with each recording's `imuParams` (`physical = physicalMin + (count − digitalMin) × (physicalMax − physicalMin) / (digitalMax − digitalMin)`) and quotes the parameters in the table description, so the conversion can be checked or undone. Counts without `imuParams` are not loaded, and the run log says so. Loading raw counts was rejected: they mean nothing without the parameters, and every analysis would redo the conversion.

Uploading files to let every importer try them was rejected: it uploads before a choice is made and moves possibly identifiable files around for nothing.

## Consequences

**Positive:**
- A non-technical project user can populate the sample dataset without opening Jupyter or a terminal.
- The manual (`./run.sh`), in-app (button), and future desktop-client paths share one script and one credential model — no divergent reimplementations to keep in sync.
- No new authorization surface: the feature inherits exactly the dataset-ingest ACL that already governs who may cause a write, so it cannot grant access the platform didn't already grant.
- The `runnable` flag keeps this narrow and reversible — a Super admin can flip it off per contribution without a deploy.

**Negative / risks:**
- `w4h-api` gains a `child_process.spawn` surface for the first time; the spawned command is fixed to a path derived from a Super-admin-curated slug, not user input, which bounds the risk, but it's still new attack surface worth revisiting before the Docker/runtime-clone variant (which does take a repo URL from the catalog) is built.
- The Docker-hosted variant (D-31) is designed but not built; until it lands, the in-app button only works where `w4h-api` runs directly on a host with Python (Modality B1), not in the packaged Docker distribution. `w4h-docker/api/Dockerfile` builds `api` from plain `node:22` — no Python, no sibling contribution checkout — so this isn't a config toggle; it needs either Python + a baked-in contribution repo added to the `api` image, or the `notebooks`-delegation build described above. Deliberately out of scope for the Aug 21 demo, which runs dev/local only.

## Alternatives not chosen

- **Server-side execution only, no shared `run.sh` convention** — rejected; would mean reimplementing credential handling and bootstrap logic separately for the manual and in-app paths, with no single place to fix or audit it.
- **Generic "run any catalog contribution" with no curation step** — rejected; `runnable` defaults to `false` and is Super-admin-set per row, keeping this an opt-in, one-contribution-at-a-time capability rather than reopening ADR-018's rejected general notebook-launch surface.
- **Building the Electron/local client now** — rejected for this effort; no concrete no-server-runner or enclave need exists yet, and the design is unchanged whether built now or later.
- **Reversing ADR-018 §1** — rejected; the researcher-owned `project_notebooks` registry stays dropped. This ADR only concerns platform-curated catalog rows.

## Changelog

| Date | Change |
|---|---|
| 2026-12-08 | §9: importers declare **choices for one import** (`options:`); the run gets `W4H_OPTION_<KEY>`. First use: EmbracePlus raw accelerometer, gyroscope (converted with `imuParams`) and pulse wave at full resolution, off by default. Peek is a scrollable grid over every row, with statistics over the whole file; Avro files are previewed per sensor, motion in g and °/s. |
| 2026-12-07 | Uploaded files are short-lived: deleted after the run, on a failed start and on cancel or tab close; leftovers expire after 6 hours (`CONTRIBUTION_UPLOAD_TTL_HOURS`, swept at API start and hourly). Deletions are audited (`contribution.upload.delete`, counts only). The browser's own “Upload N files to this site?” question (folder picker) is explained under the drop zone. |
| 2026-12-06 | **Peek** a dropped file before Load (first/last 100 rows, column types, quality bar, histogram; hover a bin for its range and count). Glucose importer also accepts Libre `.txt`. **Update** skips duplicate keys (`ON CONFLICT DO NOTHING`); the dialog reports added vs already present. **Start over** (`POST /datasets/:id/clear-data`) is on the project dataset card only, not catalog Edit. |
| 2026-12-06 | Upload: no default W4H byte cap (Postgres disk). Hosted may set `CONTRIBUTION_UPLOAD_MAX_BYTES`. Docs/notes are not listed on a sensor card (folder keywords no longer claim PDF/txt). |
| 2026-12-06 | §8: mixed-device folders — one Import… per device, majority importer wins, other recognized files held back; keywords also match file paths; skipped non-CSV formats named (ActiGraph `.datx`, …); copy no longer says “choose one above” / “couldn’t tell”; glucose `detect` globs `*glucose*.csv`. |
| 2026-12-02 | §8: **Import…** suggests the importer from file names and header lines declared in each importer's `contribution.yaml` (`detect`, `detect_headers`, `keywords`); empty datasets no longer default to the first importer; importers refuse files that match none of their shapes. The dialog is files-first and explains skipped files (`ignored_files`). A failed or cancelled run no longer counts as a dataset's last importer. Importer titles now name the device and source ("Empatica E4 — …", "Empatica EmbracePlus — …"). |
| 2026-11-04 | Empty datasets use **Select importer…** (later renamed **Import…**). The picker then grouped **Your files** and **Sample package**. Loaded datasets keep **Re-run import…**. |
| 2026-12-03 | **Import…** / dialog title **Import into dataset**: file importers only (drop your export). Fitbit/ICDE sample-data packages remain under Contributions for demos and broader sharing — not in the dialog. Glucose remains a file importer (`w4h-glucose-monitor-csv-file-importer`), not a sample dataset. |
| 2026-08-25 | First-load **Run import…** is a copy into the selected catalog row’s schema, not a full update of a sibling that already has the sample. Hide **Update**/**Full** on empty targets; **Link … instead** is the primary action. Unlinking an **empty** catalog row archives it so it does not linger under Add existing; unlinking a **loaded** row keeps it re-linkable. |
| 2026-08-25 | **Run import…** moved into the **Dataset overview** pane. First load shows a **Sample / importer** picker (Fitbit vs ICDE); re-runs on loaded datasets infer the prior importer from the dataset name when possible. **Full** default on empty datasets; **Update** on loaded. Renamed **Full re-import** → **Full**. Seeded ICDE importer as `runnable`. |
| 2026-08-23 | SQL analytics contributions ([ADR-023](ADR-023-sql-analytics-contributions.md)) execute in-process via the API, not via this ADR’s `run.sh`. `run.sh` remains the Python/CLI importer trigger. The two execute models stay separate. |
| 2026-08-20 | **D-33:** Run import dialog now offers datasets that already have data, not just empty ones, with an explicit **Update** (`--mode append`, default) vs **Full re-import** (`--mode replace`) choice — both already supported by the importer CLI and forwarded by `run.sh`, only `w4h-api`'s spawn call and the dialog were hardcoded to replace-on-empty-only. Full re-import against a non-empty dataset runs a new `GET /datasets/:id/dependents` check (other linked projects, active shares) and requires confirmation if any exist; otherwise it proceeds with just a note. No new authorization gate — same Team admin/project-owner ACL as §3, still no Super admin approval required. Every run start now writes a `w4h.audit_log` row (`dataset.import.update` / `dataset.import.full_reimport`) independent of the mutable `contribution_runs` status row, so the decision to fully re-import is retained even though the dataset's own tables get truncated. |
| 2026-08-20 | Replaced the single "Run" button with a **"Run import…" dialog**: pick which `runnable` contribution and which dataset (grouped "already in this project" vs "from team catalog"), with in-dialog `run.sh` instructions that reflect the current picks. `w4h-api` now clones/fast-forwards a contribution's repo (and its ADR-016-paired data repo) on demand instead of 500ing if the sibling checkout is missing — never a forced update, to avoid clobbering a developer's own working copy. A successful run now refreshes the dataset's stats in place (no page reload); fixed a `physical_table_count` bug (`w4h-api/routes/projects.js`) that resolved registered tables against `public.<name>` instead of their real `physical_schema.physical_table`, so ingested datasets kept showing "Needs ingest" after a successful import. |
| 2026-08-20 | Fixed a bug where `getContribution`'s column selection never read back `runnable`, so every run request 400'd regardless of the seeded flag. Generalized the in-app button off the single hardcoded fitbit slug/dataset pair to any `runnable` contribution against any dataset a Team admin/project owner manages. Added an in-app "Prefer the command line?" disclosure pointing at the contribution's own `run.sh` docs. Confirmed Docker execution needs real work (not a toggle) — deferred past the Aug 21 demo, which stays dev/local only. |
| 2026-08-20 | Initial draft, alongside the Modality B1 in-app trigger build. |
