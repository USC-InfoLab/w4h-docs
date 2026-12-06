---
title: Contributions
description: Browse the in-app Contributions catalog; one git repo per tool (notebook, CLI, script, SQL module, or Postgres extension).
card_title: Contributions
sort_order: 2
---

## Browse in the app

Curated tools live in **Contributions** (`{{APP_URL}}/contributions`) — a marketplace-style index (publisher, kind, language, git README), not a Help page per tool.

**Who does what**

- **Admins** link or create datasets on a project, then load tables. On an empty dataset, **Import…** in the **Dataset overview** pane: drop **your** device export (Fitbit, glucose monitor, Empatica, …). A dataset that already has tables uses **Re-run import…**. To empty the tables without reloading the same files, **Start over** on that project card. **Runnable SQL jobs** (e.g. **w4h-sql-compute-mets**) are added with **Add analysis** on the project **Analytics** tab and run from their card. Loaded means tables and stats show on the overview.
- **Users** see the same overview, docs, analytics, and Jupyter tools. They run analysis against loaded tables. They cannot invite people or create/load team datasets.

Search for tasks such as “load CSV” or “approximate query”. Each listing points at **one git repo**. The README is rendered on the catalog detail page.

**W4H Samples sandbox:** you are a member of the Samples team. Platform seed jobs load canonical demo datasets (`read_only`). Use your **personal API key** and re-run contribution notebooks against that data. Do not re-ingest into the sandbox. Ingest into **your team’s** catalog when you need write/ETL practice.

### File importers (Import…)

These load **your** export into a project dataset. There is no separate “glucose dataset” contribution — glucose is the **Glucose monitor** file importer (Dexcom Clarity CSV, FreeStyle LibreLink CSV, Libre reader `.txt`), same pattern as Fitbit CSV export and Empatica.

| Contribution | Devices | In-app **Import…** (when `runnable`) |
|---|---|---|
| **w4h-fitbit-csv-file-importer** | Fitbit CSV export | Yes |
| **w4h-glucose-monitor-csv-file-importer** | Dexcom Clarity CSV, FreeStyle LibreLink CSV, Libre `.txt` | Yes |
| **w4h-data-recorder-csv-file-importer** | Empatica E4 (Connect ZIP, merged/per-signal research CSV) | Yes |
| **w4h-embraceplus-csv-file-importer** | Empatica EmbracePlus Cloud per-minute biomarker CSV | Yes |

Drop the export in the dialog (or use the notebook / `--data-dir`). Open a file to **peek** rows, types and a column histogram before Load. W4H names devices from a **built-in vendor list** plus the importers in this install. A mixed study folder (CGM next to ActivPAL and ActiGraph) opens a **wizard**: Load the devices you have importers for, then see the rest named (`.datx` is ActiGraph, `.pml` is ActivPAL) even when there is no importer yet. How much you can load is your database disk, not a 200 MB / 1 GB dialog cap. **Update** skips rows already in the table (first write wins); the run log shows how many were added vs already present. Tiny synthetic rows in each importer’s `tests/fixtures/` are for automated tests and optional smoke checks — not a second catalog of “sample datasets.” Use **one project** and **one or two linked catalog datasets** as Team Admin; each run uses a different importer/`table_prefix` (`fitbit_*`, `glucose_*`, `recorder_*`, …) so tables do not collide in the same dataset schema.

### Sample data contributions (shared packages, not Import…)

`kind: dataset` repos such as **w4h-sample-fitbit-csv** and **w4h-sample-icde-demo-csv** are **data contributions**: synthetic (or de-identified) packages people publish so others can try analytics, workshops, or papers **outside** day-to-day PI ingest. Browse them under **Contributions**; clone the git repo or use the paired sample importer from the command line / Jupyter. They are **not** offered in **Import…** — that dialog is for loading your own files.

| Pair | Geo signal? | Where to use |
|---|---|---|
| **w4h-sample-fitbit-csv** (+ sample importer) | No — `geo: null` on every signal | Contributions / clone repo / CLI or notebooks |
| **w4h-sample-icde-demo-csv** (+ sample importer) | Yes — `gps_track` (lat/lon, WGS84) | Same; exercises geospatial time series |

The ICDE demo pair is trimmed synthetic data from the ICDE 2024 prototype (`w4h-icde-demo`).

**Your own files (planned):** a PI loads data **into their project** with **Import files…**. That stays on the owning team: not shared, not Discoverable, not a Contribution, not Samples. Download the importer zip to edit or cron locally. **Submit to Super admin** is a later choice: importer package plus a synthetic/de-identified **sample** data package (not the live trial tables). Share to another research team remains a separate control.

**Credentials:** API keys live in local `.env` only — never in git or notebook outputs.

First-party listings also include **w4h-load-json** and **fft_approximate** (Postgres extension — install on your database; W4H does not vendor it).

**Also useful:** **w4h-fitbit-wear-compliance** and **w4h-compute-mets** (notebook and CLI), **w4h-demo-approximate-queries** (for `fft_approximate`), and **w4h-sql-compute-mets** (SQL job — add from Analytics → **Add analysis**, or run from a notebook against the API).

## How to contribute

**Admins** with a team draft: **[Submit a contribution](submit-a-contribution.md)** (chat → team → GitHub URL → Super admin). Authors shipping a full repo: **[Contribute a module](contribute-a-module.md)**. Super admin **publishes** the listing in production ([Platform Admin → Contributions](/admin/contributions)). They do not vet the module in Platform Admin. There is no in-app submit.

Until then, Super admin adds the catalog row (paste the repo URL → **Fetch repo info**, or enter fields by hand) and pins a GitHub **`v*` tag** when one exists (**Check for updates** on Platform Admin → Contributions). For vendor **sample data** packages, use `w4h-sample-<vendor>-<format>` plus a separate importer repo.

**Dataset vs. importer — which do I catalog first?** No order is enforced. Publish the **sample-data repo first** if the importer’s `contribution.yaml` live sample points at it — in-app import clones that sibling when the yaml (or the `<sample>-importer` naming) says so.

Project workspaces do **not** register your team’s analysis notebooks. Put repo links in **project documentation**.

Design: [ADR-018](../dev/ADR-018-contributions-catalog.md), [ADR-016](../dev/ADR-016-paired-sample-importer-repos.md), [ADR-022](../dev/ADR-022-in-app-contribution-run-trigger.md), [ADR-023](../dev/ADR-023-sql-analytics-contributions.md).
