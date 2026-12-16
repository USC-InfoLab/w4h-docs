---
title: MVP
description: ""
updated_by: nocera@usc.edu
updated_at: 2026-12-07T00:00:00.000Z
sort_order: 3
---
**Protocol Version:** 1

**Date Updated:** December 16, 2026

**Title:** W4H Toolkit — Validating and Promoting the W4H Toolkit

**Principal PI:** Cyrus Shahabi, shahabi@usc.edu

**Co-Investigator:** Luciano Nocera, nocera@usc.edu

**Funding:** SC CTSI Pilot Funding Program

**Document Status:** Draft v0.47

> **Changelog (v0.46 → v0.47):** Added **§10.1 Study timeline and endpoints** (ST-01–ST-17, all Draft and Todo) from [ADR-039](ADR-039-study-timeline-and-endpoints.md) (Draft): per-subject day 0, periods, visits and events drafted from REDCap, declared endpoints compared by group, study-day axis, agent tools, and later lock and blinding. ATOM-HP (NCT03098277) is the reference study, reproduced on synthetic data only (ST-12). ST-01 lets a study without a REDCap connection build its subject roster in the app. ST-13–ST-16 cover reused devices, inclusion and analysis sets, visits and events from CSV, and REDCap and local roster columns together; ST-17 adds a column dictionary (labels, units, code lists) for both paths, in REDCap's dictionary format, with a codebook on every export. Also added **R-12** and **R-13** ([ADR-033](ADR-033-redcap-connection.md) Amendment A1, Draft): unflagged free-text REDCap fields are refused unless allowed per field, and `record_id` is not copied when a wearable id is mapped. M7 now counts 26 rows (2 done, 7 in review, 4 in progress, 13 todo): 43% → 40%. The rows are post-MVP and not counted in any milestone, so §17 is unchanged.
>
> **Changelog (v0.45 → v0.46):** Added **D-38**, choices for one import (`options:` in an importer's `contribution.yaml`), first used for EmbracePlus raw accelerometer, gyroscope and pulse wave at full resolution (in review). Not counted in a milestone, so §17 is unchanged.
>
> **Changelog (v0.44 → v0.45):** Added **H-13**, uploaded files are short-lived and their deletion is audited (in review). M7 now counts 24 rows (2 done, 7 in review, 4 in progress, 11 todo): 41% → 43%.
>
> **Changelog (v0.43 → v0.44):** Added **Dep-09**, install the app from the browser (PWA manifest and icons, no service worker, so nothing is cached offline; in review), and **Dep-10**, What's New reopens once per release with the dismissal stored per browser (done). M5 now counts 9 rows (3 done, 3 in review, 2 in progress, 1 todo): 69% → 74%.
>
> **Changelog (v0.42 → v0.43):** **D-37** — guarded **clear imported tables** (`POST /datasets/:id/clear-data`): type the dataset name, confirm checkbox; same ingest ACL; catalog/shares/links/audit stay. Distinct from archive (D-32) and empty-row catalog delete. [ADR-010](ADR-010-soft-delete-no-hard-deletion.md).
>
> **Changelog (v0.41 → v0.42):** [ADR-035](ADR-035-signal-provenance-registry.md) signal provenance registry built: new rows PV-01–PV-04 (in review); D-05 moves to in review for signals. M1 now counts 90 rows (71 done, 12 in review, 3 in progress, 4 todo): 93%.
>
> **Changelog (v0.40 → v0.41):** Added **AI-26**, time-series tools and charts in chat (in review). Agentic AI slices 1–3 of [ADR-034](ADR-034-agentic-ai-sql-agent.md) built on `luciano/docker-pilot-install`: tool loop in the app-shell chat (AI-18), confirm cards (AI-19, A-17 in progress), SQL on the per-project read-only role with **Ask in SQL** as an opt-in analysis (AI-23), and **Save as signal** into `derived_<name>` with provenance (AI-24). All four in review: API checked on a scratch database, chat and card UI not yet built or exercised. D-05 in progress (derived signals carry provenance), so M1 counts are 4 in progress and 4 todo; M1 stays at 92%. Slices 4–5 (drafts, evals: A-16, AI-22, AI-25) still todo.
>
> **Changelog (v0.39 → v0.40):** Statuses brought up to date with the 2026-11-29 work on branch `luciano/docker-pilot-install` (all four repos). **Pilot package**: Dep-06 and Dep-08 in review, Dep-07 in progress (published `oci://` artifact still needs Dep-04); email through the **W4H mail relay** with no tester setup, own SMTP still possible ([ADR-031](ADR-031-builtin-database-install-mode.md) §7, U-19 in review); recovery record downloadable any time (§6); **Send to W4H team** always sends the full usage history and the Start/End test control is removed (§8, D-19f in review). **REDCap** connection for any instance ([ADR-033](ADR-033-redcap-connection.md)): R-01–R-03, R-05, R-06 and D-11 in review, R-07 in progress, write-back added as RW-01. **Project analyses** ([ADR-032](ADR-032-project-analyses-add-extend-export.md)): A-13–A-15 in progress; A-16–A-18 are agentic AI and counted there, not in M3. **D-22 retired**: delegation is done by making the member a Team admin for as long as needed. §17 recomputed: M3 76%, M5 69%, M7 41%; M1 unchanged at 92%.
>
> **Changelog (v0.38 → v0.39):** **[ADR-031](ADR-031-builtin-database-install-mode.md)** (Draft) revised for pilot delivery. The two-way database wizard is removed: the pilot package always includes **PostgreSQL 18**, and external PostgreSQL stays the separate ADR-015 deployment. Testers install and update with **one Docker Compose command** from public Docker Hub images, with no zip or token. All `runnable` packages ship in the images. The first person signs up with email and password as Admin, the install owner can recover the generated credentials, Gmail is a Settings preset, Admins can download or email team logs, and testers can record timed test sessions. Updates back up, migrate and preserve the local database. Dep-04, Dep-06–Dep-08, D-19f and U-19 are reworded; all remain Todo, so §17 progress is unchanged. Testers own PHI handling for their installs.
>
> **Changelog (v0.37 → v0.38):** **[ADR-031](ADR-031-builtin-database-install-mode.md)** (Draft) — a **built-in database** install option for single-computer pilots, next to the existing external PostgreSQL. A `db` container in a Compose profile, secrets generated on each machine by an **Install** launcher, a single-user bootstrap (the person becomes Admin of their own team; the Super admin gets a random password in a one-time recovery record), and **Update** / **Backup** launchers that replace only the app containers. Added Dep-06–Dep-08 (counted in M5, which drops from 60% to 36% while they are Todo), D-19f (pseudonymized usage export and **Send to W4H team** by SMTP, for M8), and U-19 (hide email-code sign-in without SMTP; hide Request access on built-in installs; invites unchanged). M1 gains U-19 (93% → 92%). Dep-04 (published images) is now part of this work. Build checklist: [Built-in install: implementation plan](builtin-install-implementation-plan.md).
>
> **Changelog (v0.36 → v0.37):** **[ADR-030](ADR-030-project-report-drafts-rich-text.md)** — project pages become **rich-text report drafts** stored as HTML, with Markdown export (Doc-19, Doc-20), embedded notebook plots (Doc-21), an optional slide workflow (Doc-22) and a later contributed-docs round trip (Doc-23). Platform Help is edited only in `w4h-docs`; the in-app Help editor is dropped (Doc-05 retired). Plots, slides, project-wide export and removing the Help editor are scheduled after the analytics are useful on basic EmbracePlus per-minute data. M2 now counts Doc-19 and Doc-20 (the proposal's WYSIWYG deliverable) and drops Doc-05, then **built** the editor, HTML storage and per-page Markdown export the same day (Doc-19, Doc-20 `✅ Done`), which takes M2 from 80% to **83%** (recomputed from the rows; the old 80% was itself stale at 82%). Added P-15 (last project remembered on the account).
>
> **Changelog (v0.35 → v0.36):** **[ADR-027](ADR-027-cross-org-project-collaboration.md)** — **dataset data follows project membership** (team membership alone no longer reads a dataset; owning-team Admin and Super admin keep access). Collaborating teams / “another organization” were added in v0.36 and **retracted 2026-10-30** (P-11): collaboration is People + linked datasets. Fixed a dual-hat read leak in `canReadProject` (global `users.role` was honoured across teams), blanked project pages and ACL rules for team members who are not on the project, and limited ingest-by-project-owner to the owner's own team's datasets. Added P-12–P-14. REDCap: multi-site studies map to one dataset per site team contributed into a shared project (data access groups inside one dataset stay out of scope). Docs screenshot scripts now capture the Super admin **Requests** page instead of the removed Add Team page (the docs fixture seeds one synthetic pending request); the Users edit screen lets a Super admin save an approved Admin who has no team yet; the Admin getting-started cards, guides and Help chat lead with *create a team → project → invite people*. **§17 Delivery Timeline re-baselined**: statuses and progress are now derived from the requirement rows (standalone Docker is built, the documentation system is complete, §7 sharing is verified), and stale rows were corrected (Dep-01/03/05, S-01–S-07, S-10, U-02–U-04, D-06, D-07, D-23, A-01a, A-04a, A-04c). Also audited §3.2 (T-07–T-14; T-11 stays in progress) and fixed team-member removal, which left project access behind and could strand a user with no team or a team with no Admin. Counted the **dataset overview stats** (new A-08) and the **approximate-queries** analysis (new A-09) toward M3, which moves M3 from 45% to 55%, then added the planned **generic visualization component, series API and published reports** (A-10–A-12, [ADR-029](ADR-029-visualization-component-and-reports.md) Draft), which brought M3 to 44% while unbuilt, then **built and verified** (series API, ECharts component, published reports; A-02 and A-06 updated), which took M3 to 64%. A follow-up **audit of A-03, A-04 and A-07** moved A-03 and A-07 to `✅ Done` but found the wear-compliance cache has no producer and the METs cache has no refresh trigger (A-01a, A-04, A-04a, A-04c back to `🚧 In progress`), leaving M3 at 63%. A **second pass** then built the missing pieces: a platform producer for the wear-compliance cache (`lib/dataset-wear-summary.js`), a **Refresh** button and automatic refresh after every run, a wear-protocol editor and per-subject filter, and catalog rows for the existing `w4h-fitbit-wear-compliance` and `w4h-demo-approximate-queries` repos — A-01a, A-04, A-04a–c and A-09 are `🔁 In review`, taking M3 to **81%** (built, not yet used on real data). The audit also fixed a timezone bug (cohort default end date a day late; dataset **Date range** tile always empty; chart time axes shifted by the browser's timezone) and a project-page bug (a team member who is not on the project saw "Unauthorized" errors). Also added the missing **project count** to the Teams list (T-02 → `✅ Done`). Also set R-01, R-03, R-04, R-05, R-06, D-12 and D-16 to `✅ Done` after auditing code, added R-10/R-11, and retired the global `users.role = team_admin` (R-08, R-09 → `✅ Done`: schema migration, membership-only checks, dual-hat project creation now needs Admin on the target team); D-09, D-10 and D-15 to `🚧 In progress`. Fixed the `dataset.import.csv` audit write, which never wrote a row. Onboarding (§3.0): stage 1 is an in-app **Request access** form writing to `w4h.access_requests`; the Super admin is notified (email + home/menu count) and **Approves** from a queue — their only act; they do not create or approve teams. The approved Admin creates their own teams on first sign-in (T-15; T-16–T-20, [ADR-028](ADR-028-platform-access-requests.md)), limited to verified USC email addresses for now — built and verified at the API level; the new pages are not yet exercised in a browser. **M4 re-scoped to one worked example** (§11): the milestone is now a single example model contribution — the per-subject resting heart-rate anomaly detector `w4h-hr-anomaly` (adapter + model, notebook + CLI) — applied to a project dataset and shown in the dashboard. M-03–M-06 are marked post-MVP and excluded from the count; added M-09 (catalog row and `display:` drawing); M-01, M-02 and M-08 are `🚧 In progress`. M4 moves from 10% to 76% after the example was run against a live API (M-02 Done, M-01 In review, M-09 In progress). Fixed `format()` bind-parameter casts in `w4h-api/lib/ingest-csv.js` (`COMMENT ON` failed with 42P18, so any csv-batch import carrying a description returned 500).
> **Changelog (v0.34 → v0.35):** §17 Delivery Timeline now carries the **proposal milestone plan** (M1–M9: scope, deliverable, completion month) as a **Proposal target** column beside the current **Target**, so slippage is explicit (M1: May → July 2026; M3: August → September 2026). Added the proposal's deliverable wording (WYSIWYG documentation, reusable analytics/plotting library, standalone vs Spark Docker, public release). Status and progress unchanged.
> **Changelog (v0.33 → v0.34):** **Contribution version pin** ([ADR-018](ADR-018-contributions-catalog.md)): catalog rows store `version` plus last-seen GitHub tag (`latest_version` / `latest_repo_ref`). Super admin **Check for updates** / **Update** on `/admin/contributions` (`POST /contributions/check-updates`, `POST /contributions/:slug/update-version`) — inspect the tag, then pin `repo_ref`. Never auto-follow `main`. In-app Run checks out the pin; dirty sibling checkouts stay as-is. `contribution_runs` records the pin used. Added **D-36**. Publishers cut `vMAJOR.MINOR.PATCH` tags (GitHub Release preferred). Not a versions table and not community self-publish (still M9).
> **Changelog (v0.32 → v0.33):** Scoped **agentic AI** and **multi-provider LLM** as **post-MVP** ([ADR-025](ADR-025-phi-safe-agent-tools.md), [ADR-026](ADR-026-multi-provider-llm.md), §13.4). MVP §13.1 unchanged: single-turn PHI-safe chat, **Claude** proxy (AI-02b), streaming (AI-01a). Ingest assistant (D-35 / ADR-024) stays MVP Todo — app-orchestrated, not an LLM tool loop. Added §16 rows so agent orchestration and non-Claude providers do not expand MVP scope.
> **Changelog (v0.31 → v0.32):** Pulled **[ADR-021](ADR-021-cohort-control-group-comparison.md)** filter-based cohort comparison onto the project Analytics tab (ICDE demo offline query: selected subjects vs control, date range, optional time-of-day windows, KPI deltas, downsampled series, comparison bars). Live `GET`/`POST /datasets/:id/analytics/cohort` over mapped signals — not Streamlit, not free SQL, not a third MET formula. Attribute matching, maps, and real-time remain out. A-02/A-03/A-07 moved to in progress.
> **Changelog (v0.30 → v0.31):** Opened **[ADR-024](ADR-024-ingest-assistant.md)** (Draft): in-app ingest assistant for a team’s own files — browser file chooser builds a **PHI-obscured** profile (headers, types, sizes, redacted preview cells) for Import-mode chat; ingest still uses `POST /datasets/:id/import/csv-batch` (same as sample importers); durable output is a **downloadable runnable package** (generic `w4h-ingest` scaffold + generated `manifest.yaml` + notebook/CLI/`run.sh`) the researcher can edit if the UI mapping fails. Not a new ICDE-style git pair per study and not a project notebook registry (ADR-018). Added **D-35**. D-09 remains the CSV ingest requirement (still `🚩 Todo`).
> **Changelog (v0.29 → v0.30):** **[ADR-023](ADR-023-sql-analytics-contributions.md)** Accepted — YAML-bound SQL analytics contributions executed by the API (`kind: sql`), not free SQL and not ADR-022 `run.sh`. First listing is a **new** planned repo **`w4h-sql-compute-mets`**; the pandas **`w4h-compute-mets`** notebook/CLI (ADR-019) is unchanged. Added **D-34** (discovery + bind/execute engine + mapping interval/unit; `🚩 Todo`). D-14/D-25 list the SQL kind and the new slug. Analytics cards (A-04c) still read cached summaries — not flipped to done. Options memo [analytics-sql-engine-options.md](analytics-sql-engine-options.md) is superseded.
> **Changelog (v0.28 → v0.29):** **D-29**: Contributions admin (`/admin/contributions`) gets a **Fetch repo info** action — paste a repo URL and `POST /contributions/inspect` (`w4h-api`, new `lib/contributions-manifest.js`) auto-fills the catalog row from the README and, for sample-data repos, `manifest.yaml`, running a minimal manifest sanity check (required fields, unusual column types, `geomts_mapping.values[].source` not matching a declared column) surfaced as errors/warnings before save. Manual entry is unchanged and never blocked by validation. Scoped to Super-admin curation of first-party contributions the team keeps producing/improving — not a community self-publish validator (still M9). Also fixed the PHI-safe AI chat (ADR-014): it was telling Super admins to "go to /admin/contributions" as plain text instead of a link, and had no grounded facts about the ADR-016 dataset-vs-importer publish order, so it improvised (and got the manifest filename wrong). `linkInstructions()` now knows the static Platform Admin routes; a new `contributingInstructions()` block states the real manifest.yaml field and the publish-order guidance (`w4h-api/lib/ai/prompt.js`).
> **Changelog (v0.27 → v0.28):** Added **D-33**: Run import dialog (D-31) now covers re-fixing a partial/failed import, not just first load — datasets that already have data are now valid run targets, with an explicit **Update** (`--mode append`, adds missing rows/tables, default) vs **Full re-import** (`--mode replace`, truncates and reloads) choice; both flags already existed in the importer CLI and `run.sh`'s pass-through, only `w4h-api`'s spawn call and the dialog were hardcoded to always replace. Full re-import against a non-empty dataset calls a new `GET /datasets/:id/dependents` (other linked projects via `project_datasets`, active shares via `dataset_shares`) and requires an explicit confirmation checkbox if either is non-empty; with none, it proceeds with just a note — **not gated by Super admin**, same Team admin/project-owner authority as D-12/D-13 throughout. Every run start now writes a `w4h.audit_log` row (`dataset.import.update` / `dataset.import.full_reimport`) so the choice to fully re-import is retained per ADR-011 even though the dataset's own tables get truncated (distinct from the mutable `contribution_runs` status row). Known gap, called out rather than silently skipped: the dependents check has no way to see derived datasets or model runs yet (D-05, M-02 remain `🚩 Todo`), so those aren't part of "dependents" until that lineage tracking exists. See [ADR-022](ADR-022-in-app-contribution-run-trigger.md).
> **Changelog (v0.26 → v0.27):** **D-31**: replaced the single "Run" button with a **"Run import…" dialog** (`ProjectDatasetMasterDetail.vue`) — pick the `runnable` contribution and the target dataset, grouped **already in this project** vs **from team catalog** (picking a catalog one links it as part of starting the run). `w4h-api`'s `contribution-runner.js` now clones a contribution's repo (and its ADR-016 paired data repo) on demand and best-effort fast-forwards it if already checked out — never force/reset, so it can't clobber a developer's own working copy — instead of 500ing when the sibling checkout is missing. A successful run refreshes the dataset's stats in place (`ProjectsEdit.vue`'s new `refreshDatasetsOnly`, no full page reload). Fixed a real bug this surfaced: `hydrateDatasetSummaries` (`w4h-api/routes/projects.js`) resolved a registered table's physical presence assuming `public.<name>`, but ingested tables are schema-qualified (`physical_schema`/`physical_table`, e.g. `ds_sample_dataset.fitbit_subjects`) — so `physical_table_count` stayed `0` and datasets looked stuck on "Needs ingest" even after import succeeded. All four changes verified against the live dev DB (real runs via `startContributionRun`, not mocked), not just read.
> **Changelog (v0.25 → v0.26):** Fixed **D-31**: `getContribution`'s `SELECT_COLS` (`w4h-api/lib/contributions.js`) never selected the `runnable` column, so every in-app run request 400'd with "not runnable from the app" — the button was wired end-to-end but could never actually succeed. Also **generalized the trigger away from the single hardcoded fitbit slug/dataset**: `ProjectDatasetMasterDetail.vue` now loads whichever catalog contributions are `runnable = true` and offers a "Run" action on **any** empty, non-read-only dataset a Team admin/project owner manages (picker if more than one runnable contribution applies), not just the one seeded `sample-fitbit-csv` id — closing the "why not project admin's own datasets" gap ADR-022 review raised. Added a "Prefer the command line?" disclosure next to the button linking to the contribution's own `run.sh` instructions (its README, already documented per-repo). **Docker execution intentionally deferred** — confirmed `w4h-docker/api/Dockerfile` builds `api` from plain `node:22` with no Python and no sibling contribution checkout, so `run.sh` cannot run inside it today; the Friday demo runs the dev/local (Modality B1) path only. Authorization unchanged: still gated solely by the existing dataset-ingest ACL, no new grant model.
> **Changelog (v0.24 → v0.25):** Corrected **D-12**: catalog-row dataset creation already works for Team admin/Super admin via the project workspace's inline "Create new catalog dataset…" control (`ProjectHub.vue`), moved from `🚩 Todo` to `🚧 In progress` — only signal-table DDL/ingest UI (D-09–D-11) remains Todo. Added **D-32** to track dataset **archive** (ADR-010: Team admin/Super admin, no `status` column or endpoint yet — `🚩 Todo`), distinct from dataset delete which W4H never does (ADR-010). Fixed a **P-01** gap: archived projects were not actually hidden from default lists (`w4h-api` `listProjects` had no status filter), contradicting ADR-010's "invisible in default UI" — added a default active-only filter plus an Active/Archived/All override so admins can find and unarchive a project (`/admin/projects`). Confirmed and documented in ADR-010 that archiving a **project** does not cascade to its linked datasets or dataset shares (only dataset archive cascades to that dataset's own shares) — raised while auditing why an Admin couldn't find dataset add/delete controls.
> **Changelog (v0.23 → v0.24):** Opened **[ADR-022](ADR-022-in-app-contribution-run-trigger.md)** (Draft): a Super-admin-curated `runnable` flag on `w4h.contributions`, a standardized `run.sh` entrypoint convention (`w4h-sample-fitbit-csv-importer` first), and an in-app **"Run sample import"** button that has `w4h-api` run it on the calling user's own API key — no new ACL, it inherits the existing dataset-ingest check (D-12/D-13). Built and local-dev-only (no Docker) this session; tracked as new **D-31** (`⚠️ Draft` / `🚧 In progress`). Docker-distribution execution (delegating to the `notebooks` container) is designed in the ADR but not yet built. Candidate addition to the [§17.1 demo checkpoint](#171-demo-checkpoint-friday-august-21-2026) if verified end-to-end in time.
> **Changelog (v0.22 → v0.23):** **D-16a shipped** — a personal API key is now automatically issued at Super admin bootstrap ([lib/db-init.js](https://github.com/USC-InfoLab/w4h-api/blob/main/lib/db-init.js) `createInitialAdmin`) and at invite acceptance ([routes/users.js](https://github.com/USC-InfoLab/w4h-api/blob/main/routes/users.js) `acceptInvite`), reusing a new shared `issueApiKeyForUser` helper (`lib/utils/apiKeys.js`) also adopted by the existing manual rotate endpoint. Best-effort: a key-issuance failure does not block account creation/activation. Audited as `user.api_key.auto_issued`. Req/Impl status moved to `✅ Stable` / `✅ Done`. First gap closed from the [§17.1 demo checkpoint](#171-demo-checkpoint-friday-august-21-2026)'s status table.
> **Changelog (v0.21 → v0.22):** Added **§17.1 Demo checkpoint (Friday, Aug 21, 2026)** — an ad hoc internal demo, not an `M#` milestone, built on the pre-M3 notebook path already smoke-tested in August (see [august-2026-release-plan.md](august-2026-release-plan.md)). Includes an honest "what's real today vs. planned" status table and opens **[ADR-021](ADR-021-cohort-control-group-comparison.md)** (Draft) to formally scope cohort **control-group comparison** (A-03), which previously had no decision record. Outlier detection (A-05) and the legacy prototype's real-time/trajectory-mapping ideas remain unscoped — candidates for future ADRs only if pilot/community demand justifies them.
> **Changelog (v0.20 → v0.21):** Pulled a slice of M3 into **August 2026**: notebook **CLI automation** for `w4h-fitbit-wear-compliance` / `w4h-compute-mets` (parity with the Fitbit importer, ADR-019), new demo contribution **w4h-demo-approximate-queries**, and a vendor-agnostic **basic dataset stats card** (A-01) split out into new **ADR-020**. Assigned to Tracy (10h) and Bharghav (20h); see [dev/analytics-contributions.md](analytics-contributions.md#assignments-august-2026) for tasks and timeline. API cohort summary + wear/MET UI cards (WP4/WP5) remain **September (M3)**.
> **Changelog (v0.19 → v0.20):** **METs & wear compliance** (ADR-019): two planned first-party Contributions (`w4h-fitbit-wear-compliance`, `w4h-compute-mets`); extend Fitbit sample with `heart_rate` + `calories`; basic cohort stats on project **Analytics** tab (A-01a, A-04a–c). Full chart library (A-02–A-03, A-05–A-06) stays deferred within M3. RA handoff: [dev/analytics-contributions.md](analytics-contributions.md).
> **Changelog (v0.18 → v0.19):** **Contributions catalog** (ADR-018): drop `project_notebooks`; in-app catalog is `w4h.contributions` (publisher, kind, language, repo README). `fft_approximate` listed as an external Postgres extension. Ingest notebooks `w4h-load-csv` / `w4h-load-json`. D-14/D-25 retargeted; project workspace no longer tracks notebooks.
> **Changelog (v0.17 → v0.18):** **PHI-safe AI chat** shipped (ADR-014): docked Cursor-like panel; team BYOK Anthropic keys; Super admin **provisioned** platform key with **per-team monthly token quota**; Help / Import / IRB / Process modes; strict PHI egress filter. AI-01…AI-04, AI-13…AI-16, AI-05…AI-08 (IRB drafting mode) marked in progress/done as applicable.
>
> **Changelog (v0.16 → v0.17):** **Community package registry** (ADR-017 Draft): in-app **Packages** browse/search (`registry/packages.json`); Help is contribute-by-PR, not a page per package. **W4H Samples** sandbox — Super admin seeds canonical demo datasets; members auto-enroll and re-run analysis with **personal** API keys (no shared team key; no per-user sample ingest). D-14/D-25 rewritten; D-28–D-30 added. ADR-016 listing decision points at ADR-017.
>
> **Changelog (v0.16 mapping clarification):** GeoMTS is a **role mapping** over physical tables (`w4h.tables` in platform schema), not forced column rename to `subject_id`/`ts`/`lat`/`lon`. ADR-003 / ADR-008 / architecture dataset model revised 2026-08-14. D-03 updated.
>
> **Changelog (v0.15 → v0.16):** **ADR-014 Accepted** — **PHI-safe AI chat** (Claude): Cursor-like multi-chat; **team-scoped API keys** (team pays) + optional Super admin **platform key**; context chips; default **PHI-safe (strict)** egress filter with team setting. Expanded MVP §13.1 (AI-01a…, AI-13…AI-16). CTSI pilot: assistant supports knowledge-transfer / usability without central LLM budget.
>
> **Changelog (v0.14 → v0.15):** Documentation Quality assessments split into **platform Help** vs **project pages**. Account menu: **About** + **Report an issue** (email to `HELP_EMAIL`). Docs mention GitHub Issues for technical contributors (no PHI). UI adoption events (`user.login`, `session.start`, `page.view`) feed `/admin/usage`; unique users expanded (UI vs API). Admin home remains a thin snapshot.
>
> **Changelog (v0.13 → v0.14):** Aligned **Usage** operator surface with CTSI protocol Study Assessments and Measures. Renamed route/menu `/admin/api-usage` → `/admin/usage` (label **Usage**). Expanded D-18/D-19*; ledger purpose is platform study metrics (adoption, latency/reliability, workflow outcomes, knowledge transfer, usability aggregates) — still distinct from HIPAA `audit_log` and anonymous telemetry. Added study-assessment → surface map; M8 export of descriptive usage metrics.
>
> **Changelog (v0.12 → v0.13):** **PI / trial onboarding model:** Super admin bootstraps **platform access** (Team admin account + first team) — they do **not** approve or manage individual trials. After onboard, the Team admin (PI) self-serves trial setup (teams/projects/datasets/members). Draft **T-15–T-18** / **U-17**; revises who may create teams (T-01). **UI:** Super admin always stays in Platform Admin (no app-shell toggle); Team admin **Add Team** self-service.
>
> **Changelog (v0.11 → v0.12):** **Discoverable** datasets (`discoverable`, default **on**): other teams may see name, description, and owning team in the catalog without access to link or query until an explicit share. Catalog filters: **Mine** / **Others** / **Shared**. Clarifies discoverability ≠ share (D-07, S-07 updated).
>
> **Changelog (v0.10 → v0.11):** **Per-team roles** on `team_members` (`team_admin` | `member`) so the same account can be Team admin on one team and a regular member on another (dual-hat). Effective Team admin is membership-scoped, not a single global `users.role`. Clarified that **PI → student ingest without full Team admin** is a finer-grained **ACL/capability** (not solved by per-team roles alone) — tracked as Draft D-22.
>
> **Changelog (v0.9 → v0.10):** Documented **home surfaces** for operators: Super admin Platform Admin home (`/admin/home`) with KPIs, platform-health checks, and usage/audit deep links to validate the deployment; Team admin home (normal app shell — not Platform Admin) with team-scoped **IRB access reports** (H-09). Super admin **attention strip**: invites pending, datasets without team, teams without Team admin, last successful backup / reminder, link to HIPAA checklist. Clarified ledger split: HIPAA `audit_log` vs API usage (D-19) vs optional product telemetry. Project users / project `owner`s do not browse the raw audit log (H-11); owners may generate project-scoped IRB reports from the workspace. **Impl:** Super admin home + `GET /config/admin-home` + stub `/admin/audit-log` and `/admin/api-usage` shipped as 🚧 In progress.
>
> **Changelog (v0.8 → v0.9):** Invite flow aligned with U-14/U-15: time-limited activation link (no password in email); resend/revoke; `invited` user status; quick-start updated. Hard user delete replaced by discontinue/resume (ADR-010, U-01/U-05/U-08–U-12). **Platform Admin UI is Super admin only**; Team admins manage their team from the normal app shell (not “W4H Toolkit Admin”).
> **Changelog (v0.7 → v0.8):** Re-audited **Impl Status** against `w4h-api` / `w4h-app` (teams/projects/datasets catalog, platform docs, roles). Corrected overstated M1/M2 progress. Gaps remain: user discontinue/resume, dataset share CRUD, GeoMTS/ingestion, project-scoped docs, HIPAA audit viewer.
>
> **Changelog (v0.6 → v0.7):** MVP doc editor is a **Markdown editor with preview** (not rich-text WYSIWYG). Project page edit rights follow project membership and may be refined via project ACL `resource_type=doc`. Corrected Doc-* implementation statuses to match existing platform docs work. Removed misplaced “project UI editor for admins” row that collided with Doc-08.
>
> **Changelog (v0.5 → v0.6):** Clarified **project documentation pages** as distinct from platform docs: separate DB table, project-scoped hierarchy (same patterns as platform docs), member edit access, and owner/Super-admin import/export for team versioning. Retires the “link platform doc slug to project” model for project pages.
>
> **Changelog (v0.4 → v0.5):** Renamed document to *MVP*. Unified two-column status tracking (`Req Status` / `Impl Status`) across all sections. Added status and progress tracking to milestone table. Sections previously lacking status columns (Teams, Sharing, REDCap, Analytics, ML, Docs, AI, Deployment) now fully tracked. Redefined **M1** as *Core Platform Foundation* (requirements, architecture, auth, users, teams, projects, datasets, RBAC, core schema) — in progress.
>
> **Changelog (v0.3 → v0.4):** Aligned role vocabulary with ADR-004 (**Super admin** · **Team admin** · **Project user**; "Group Admin" retired as an alias). Documented shared-dataset vs project visibility (ADR-012). Clarified push-share UX and multi-dataset project linking. Project membership simplified to `owner` / `editor` / `viewer` (dropped project `admin`).
>
> **Changelog (v0.2 → v0.3):** Added user discontinue/resume lifecycle (replaces hard "remove"); added personal API key timeout and revocation-on-discontinuation; scoped audit log *viewing* access to Super admin / Team admin; added grant-writing device & trial-design AI capabilities; moved basic email invitation (Google SMTP) into MVP scope and out of "Out of Scope."

---

## Status Key

### Required Status
| Value | Meaning |
|-------|---------|
| `✅ Stable` | Requirement is agreed and unlikely to change |
| `⚠️ Draft` | Placeholder; not yet agreed |
| `❌ Deprecated` | Removed from scope |

### Implementation Status
| Value | Meaning |
|-------|---------|
| `✅ Done` | Fully implemented and verified |
| `🔁 In review` | Implemented; pending verification or rework |
| `🚧 In progress` | Actively being built |
| `🚩 Todo` | No implementation yet |

---

## 1. Overview

The W4H Toolkit is a research-grade, open-source wearable health data platform for clinical research teams. It enables researchers to ingest, store, analyze, visualize, and model wearable data — standardized using the **GeoMTS (Geospatial Multivariate Time Series)** abstraction — within a secure, multi-tenant, HIPAA-compliant environment.

The MVP establishes the core platform architecture: multi-tenant team isolation, dataset sharing across teams, HIPAA-compliant data pipelines, REDCap data import, project-scoped analytics, AI-assisted research tools, and a comprehensive documentation system.

Role and sharing semantics follow [ADR-004](ADR-004-acl-roles.md), [ADR-002](ADR-002-cross-trial-sharing.md), and [ADR-012](ADR-012-project-dataset-linking.md).

---

## 2. Roles & Access Model

Access is layered: **platform role** → **team membership role** → **project membership role** → optional **resource ACL** (e.g. docs). Dataset data is reached through **project membership** ([ADR-027](ADR-027-cross-org-project-collaboration.md)); team membership alone does not read a dataset. See [ADR-004](ADR-004-acl-roles.md).

| # | Requirement | Req Status | Impl Status |
|---|-------------|------------|-------------|
| R-01 | Platform role **Super admin** is account-wide (`users.role`). Non–Super-admin accounts are standard users whose team/project authority comes from memberships (ADR-004). | `✅ Stable` | `✅ Done` |
| R-02 | Project membership roles are `owner`, `editor`, and `viewer`; project `admin` is retired. The UI shows **Admin** (`owner`) and **User** (`editor`); `viewer` is legacy and shown as User. | `✅ Stable` | `✅ Done` |
| R-03 | A user may belong to multiple teams, each with its own **team membership role**. | `✅ Stable` | `✅ Done` |
| R-04 | Every project belongs to exactly one owning team. | `✅ Stable` | `✅ Done` |
| R-05 | Sharing a dataset never shares a project (ADR-012). Dataset data access follows project membership (ADR-027). | `✅ Stable` | `✅ Done` |
| R-06 | All users (except Super admin), projects, and datasets must belong to a team. Enforced by the API on create (`team_id` required for projects and datasets; at least one team for non–Super-admin users); the columns are not `NOT NULL` in the schema. **One exception:** an Admin approved from an access request has no team until they create their first one on first sign-in (`users.can_create_teams`). | `✅ Stable` | `✅ Done` |
| R-07 | Users are never hard-deleted; lifecycle uses `active` / `discontinued`. | `✅ Stable` | `✅ Done` |
| R-08 | **Team membership roles** on `team_members.role`: `team_admin` \| `member`. The same user may be `team_admin` on team A and `member` on team B (dual-hat). | `✅ Stable` | `✅ Done` — every authority check reads `team_members` for the team in question (project create/manage/read, dataset create/edit/ingest, sharing, team and user admin). Dual-hat verified: Admin on A and member on B cannot create or manage on B. |
| R-09 | Effective Team admin for team T = Super admin **or** membership on T with role `team_admin`. Global `users.role = team_admin` is legacy and migrates onto `team_members`. | `✅ Stable` | `✅ Done` — migrated by the schema bootstrap (global `team_admin` → `team_admin` on each of their teams, then `users.role = project_user`); the API no longer writes or honours the global value. `team_admin` remains only as an input alias when creating/updating a user. The JWT `caps.team_admin` claim is derived from memberships. |
| R-10 | **Dataset data follows project membership** ([ADR-027](ADR-027-cross-org-project-collaboration.md)): a non-admin reads or queries a dataset only through a project that links it and in which they are a member. Team membership or a team-wide share alone grants nothing. The owning team's Admin and Super admin keep access. | `✅ Stable` | `✅ Done` |
| R-11 | **Project visibility tiers:** (1) project members — full workspace incl. pages; (2) owning-team members not on the project — overview only (roster, linked datasets), no pages, ACL rules, analytics or reports; the project page shows only the Datasets and People tabs plus a note; (3) everyone else — nothing. | `✅ Stable` | `✅ Done` |

Project membership roles are **not** a fourth platform tier. Team membership roles are **not** a fourth platform tier either — they scope Team admin vs member **per team**.

### 2.1 Key Rules

- A user **can belong to multiple teams** with **different roles per team** (e.g. Team admin on their home trial, `member` on a collaborator team).
- **Team admins** (per team) manage that team's users, projects, and datasets — including inviting, discontinuing, and resuming members — within that team only.
- **All projects belong to one owning team.** There are no dual-owned or platform-level "Super admin" projects. Collaboration is people and linked datasets on that project ([ADR-027](ADR-027-cross-org-project-collaboration.md)) — not a second team or “organization” invite.
- **Sharing a dataset does not share a project.** A Team A project that links Team B's shared dataset is visible to Team A only (ADR-012). Team B sees the share agreement, not Team A's project. To work in one workspace, add people on **People**.
- **Dataset data follows project membership** (R-10). A dataset's owning team keeps control of it: only that team's Admin links or unlinks it in another team's project, and only its own team's Admin or project owner ingests into it.
- New deployments **must** assign all non–Super-admin users, projects, and datasets to a team at setup time. Unscoped records are not permitted.
- Users are **never hard-deleted** from the platform. A user account has a `status` of `active` or `discontinued`; discontinuing a user is reversible (see §4).
- **Ingest without full Team admin** (PI delegates wearable ETL to a student) is **not** covered by per-team roles alone — that is a finer-grained ACL/capability (see D-22).
---

## 3. Multi-Tenancy (Research Teams)

### 3.0 Platform access vs trial setup (onboarding)

Super admin **does not** manage or approve individual trials — they have no trial-domain knowledge. Separation of duties:

| Stage | Who | What |
|---|---|---|
| 1. Request access | Prospective PI (guest) | Fills in the public **Request access** form on the login screen (name, **USC email**, affiliation, brief purpose), then clicks the **verification link** emailed to that address. Only then does the request reach the Super admin as `pending` in `w4h.access_requests` — no account yet. Non-USC addresses are rejected. |
| 2. Approve | Super admin | Is **notified** of the request (email + a count on the admin home and menu), opens the **Access requests** queue and clicks **Approve**. That sends the PI an **Admin invitation** — the Super admin's whole job. The Super admin does **not** create teams, approve teams, or configure anything for the trial; they only decide who may join. They can also **Decline** or mark spam. |
| 3. Trial setup | Admin (PI) | Accepts the invitation, then **creates and defines their own teams** (first sign-in opens *Create your team*; more teams later from the account menu) with datasets, projects, members, and shares. Collaborators are invited on the project (**People**). Full self-service — no Super admin involvement. |

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {
  'actorBkg': '#e6edf7', 'actorBorder': '#4a5d8a', 'actorTextColor': '#1b1f24',
  'actorLineColor': '#8b949e', 'signalColor': '#8b949e', 'signalTextColor': '#8b949e',
  'noteBkgColor': '#fff4cc', 'noteBorderColor': '#b08800', 'noteTextColor': '#1b1f24'
}}}%%
sequenceDiagram
  participant PI as Prospective PI
  participant API as W4H
  participant SA as Super admin
  participant TA as Team admin (PI)

  PI->>API: Submit Request access form
  API-->>SA: Notify: email + home / menu count
  SA->>API: Open queue, click Approve
  API->>TA: Send Admin invitation
  Note over PI,TA: Super admin stops here:<br/>no teams, projects, datasets, or IRB
  TA->>TA: Create own team(s)
  TA->>TA: Set up trials (datasets / projects / members / shares)
  TA->>TA: Invite people on the project (People)
```

### 3.1 Team Management

| # | Requirement | Who | Req Status | Impl Status |
|---|-------------|-----|------------|-------------|
| T-01 | Create a research team (name, slug). **Only an Admin creates teams**: an approved Admin makes their own team(s) — the first on their first sign-in, more later from the account menu (T-15) — and becomes each team's Admin. The **Super admin does not create or approve teams**; they only approve who may join (T-17) and can review, edit or deactivate teams afterwards (T-03, T-04). | Admin (approved) | `✅ Stable` | `✅ Done` — `POST /teams` is limited to Admins (and approved Admins who have no team yet); a Super admin gets 403. |
| T-02 | List all teams with member count and project count (active projects only). A Team admin sees only their own teams. | Super admin; Team admin (own teams) | `✅ Stable` | `✅ Done` — `GET /teams` returns `member_count` and `project_count`; shown on the Teams list. |
| T-03 | Edit any team's name and metadata. | Super admin | `✅ Stable` | `✅ Done` |
| T-04 | Deactivate any team (soft-delete; preserves data). | Super admin | `✅ Stable` | `✅ Done` |
| T-05 | View, edit, and manage their own team's details, metadata, and membership. | Team admin (scoped to own team) | `✅ Stable` | `✅ Done` |
| T-06 | Each team has a unique URL-friendly `slug`. | System | `✅ Stable` | `✅ Done` |
| L-01 | Labs exist above teams: each team belongs to exactly one lab; lab Admins are tracked in `lab_members`; existing `team_admin` checks keep working via a synced compatibility copy. | System | `⚠️ Draft` | `🔁 In review` — schema + API routes are built (`labs`, `lab_members`, `teams.lab_id`, sync), UI validation pending |
| L-02 | First sign-in for an approved Admin names their own lab; W4H creates the first team with the same name; Super admin still does not create labs or teams. | Admin | `⚠️ Draft` | `🔁 In review` — first-sign-in flow moved to lab naming; browser validation pending |
| L-03 | Header shows current lab mark (logo, or header text if none) then Home or the project name; project picker lists only the current lab's projects; lab switcher only when the person belongs to more than one lab. | Admin / User | `⚠️ Draft` | `🔁 In review` — header logo and per-lab project list in the app shell; no GIF capture yet |
| L-04 | Lab settings page (`/lab/settings`) for lab Admins: name, optional header text, logo drop zone / choose file / remove (PNG/JPEG/WebP, ≤256 KB, stored in `lab_branding`, applied on Save). | Lab Admin | `⚠️ Draft` | `🔁 In review` — API + UI wired (drop zone, Save commits logo); no GIF capture yet |
| L-05 | AI key/model/quota ownership is per lab (`lab_ai_settings`): lab Admins manage their lab key; Super admin manages quota only. | Lab Admin / Super admin | `⚠️ Draft` | `🔁 In review` — API + UI wired; browser validation pending |
| L-06 | Usage for PHI-safe AI chat is shown per lab with per-team and per-person breakdown; team routes resolve to the lab scope. | Lab Admin / Super admin | `⚠️ Draft` | `🔁 In review` — API + UI wired; browser validation pending |
| L-07 | A lab Admin can move a team between labs they also administer; source lab must keep at least one team; action is audited. | Lab Admin | `⚠️ Draft` | `🔁 In review` — API checks implemented and exercised on scratch DB |
| T-15 | An approved Admin creates **their own lab and teams** without Super admin involvement: on first sign-in they name their lab (W4H creates its first team with the same name), then use *New team* in the account menu for further trials or study groups. | Admin | `✅ Stable` | `🔁 In review` — built (`/team/new`, account-menu entries, `GET /users/me/session`); API verified on a scratch DB, UI not yet exercised in a browser. |
| T-16 | **Request access form (public):** a guest-facing page (`/request-access`, linked from the login screen) collects name, email, affiliation, and a short purpose (no patient or study data). **Only USC researchers may apply for now:** the email must be on an allowlisted USC domain (environment setting `ACCESS_REQUEST_ALLOWED_DOMAINS`, default `usc.edu`; exact match — e.g. `usc.edu`, `med.usc.edu`, `keck.usc.edu`; never suffix matching, so `usc.edu.evil.com` fails). Submitting inserts an **`unverified`** row in **`w4h.access_requests`** (`id`, `name`, `email`, `affiliation`, `purpose`, `status` `unverified` \| `pending` \| `fulfilled` \| `declined` \| `spam`, `verified_at`, `created_at`, `handled_by`, `handled_at`, `note`, `user_id`) and emails a **one-time, expiring (24 h) verification link** to that address; the token is stored hashed. Clicking it proves control of the mailbox and moves the row to `pending`. Unverified rows never notify the Super admin and are purged after the link expires. It creates **no account** and needs no login. This is **not** a per-trial approval queue. | Guest / System | `✅ Stable` | `🔁 In review` — built ([ADR-028](ADR-028-platform-access-requests.md)); API verified against a scratch DB, UI not yet exercised in a browser |
| T-17 | **Access requests queue** (`/admin/access-requests`, Super admin): list pending and handled requests with the submitted details. **Approve** sends the requester the Admin invitation (U-13–U-16) and records who approved; it **creates no team** — the Admin creates their own after signing in (T-15). The invited account is `project_user` flagged `can_create_teams` until it has a team. If the email already has an account, it is flagged and notified instead. **Decline** and **Mark spam** take an optional note. | Super admin | `✅ Stable` | `🔁 In review` — built; API verified, UI not yet exercised in a browser |
| T-18 | **Super admin notification:** a **verified** request (1) emails every active Super admin through the existing SMTP path (best-effort; a mail failure never blocks the submission), (2) adds a **pending-requests count** to the attention strip on `/admin/home` (`GET /config/admin-home`) and a badge on the **Access requests** menu item. Optional: a reminder when a request has been pending for more than a few days. | Super admin | `✅ Stable` | `🔁 In review` — built; API verified, UI not yet exercised in a browser |
| T-19 | **Requester feedback:** on submit the PI sees a generic "received — a person will review this" message and gets a confirmation email; on **Approve** they get the Admin invitation, on **Decline** an optional short notice. Messages never reveal whether an account already exists. | Guest / System | `✅ Stable` | `✅ Done` — verified against a scratch DB |
| T-20 | **Abuse protection and audit** for the unauthenticated endpoint: the USC-domain gate and email verification (T-16) keep bots and outsiders out of the queue; plus per-IP and per-email rate limits, a honeypot field, length caps, one open request per email, output escaping in emails, and no secrets or PHI stored. Submit, verify, approve (`fulfill`), decline and spam are written to `w4h.audit_log` (ADR-011). Processed requests are kept for the audit trail; spam may be purged. | System | `✅ Stable` | `✅ Done` — verified against a scratch DB |

### 3.2 User–Team Association

| # | Requirement | Who | Req Status | Impl Status |
|---|-------------|-----|------------|-------------|
| T-07 | Assign a user to one or more teams at creation, with a **team membership role** per team (`team_admin` \| `member`). A Team admin may assign only to their own teams. | Super admin / Team admin (own team only) | `✅ Stable` | `🔁 In review` — People → Invite (ADR-036): **Admin** is lab-wide; **User** is ticked projects; existing accounts are updated. API still takes `{team_id, role}` plus project membership. |
| T-08 | Remove a user from a team (membership link only — does **not** discontinue the user's account or their membership in other teams). Guards: a user keeps at least one team (R-06), and a team keeps at least one Admin. Removal also drops the user's seats on that team's projects (P-12). | Super admin / Team admin (own team only) | `✅ Stable` | `✅ Done` — verified; the project-seat cleanup and both guards were added in v0.36 (previously removal left project access behind). |
| T-09 | Users with no team assignment are Super admins — or an Admin approved from an access request who has not created their first team yet (`users.can_create_teams`, ADR-028). | System | `✅ Stable` | `✅ Done` |
| T-10 | Team admin can view, invite, edit, discontinue, and resume members of their team (scoped by that team's membership). | Team admin | `✅ Stable` | `✅ Done` — verified: list and detail are limited to their teams; editing, discontinuing and inviting outside them returns 403. |
| T-11 | Users can see teammates across all their teams; Super admin sees all users globally. | System | `✅ Stable` | `🚧 In progress` — `GET /teams/:id` returns the member list to any member of that team (others get 403) and Super admin sees everything, but a plain User has no page for it: the Teams list is not in the app shell for them. |
| T-12 | Discontinuing a user does not remove their team or project memberships; resuming restores their prior access immediately. | System | `✅ Stable` | `✅ Done` — verified: discontinued users are locked out, memberships are kept, and access returns on resume. Their personal API key is revoked on discontinue (D-21), so a new key must be issued after resume. |
| T-13 | Change a member's **team membership role** on a team without changing their roles on other teams (dual-hat). | Super admin / Team admin (own team) | `✅ Stable` | `✅ Done` — `PATCH /teams/:id/members/:userId`; verified a role change on one team leaves the others untouched. |
| T-14 | Add an existing user to a team with an explicit team membership role (no duplicate account). A Team admin can add only people who already belong to one of their teams; a Super admin can add anyone. | Super admin / Team admin (own team) | `✅ Stable` | `✅ Done` — `POST /teams/:id/members` by `user_id` or email; a duplicate returns 409. |

---

## 4. User Management

### 4.1 Core Lifecycle

| # | Requirement | Req Status | Impl Status |
|---|-------------|------------|-------------|
| U-01 | Create, edit, discontinue, and resume users. Users are never hard-deleted. | `✅ Stable` | `✅ Done` |
| U-02 | Assign platform role `super_admin` (account-wide). Non–Super-admin authority is via **team membership roles** and **project membership roles** (ADR-004). Legacy `users.role` values `team_admin` / `project_user` / `admin` / `researcher` / `clinician` migrate accordingly. | `✅ Stable` | `✅ Done` — `team_admin` is retired as a platform role and migrated onto memberships (R-09); `researcher`/`clinician`/`admin` remain accepted legacy aliases |
| U-03 | Users have multi-valued team membership (`team_members`) including per-team role. | `✅ Stable` | `✅ Done` — `team_members` with a per-team role; verified (T-07, T-13) |
| U-04 | Team admin invites **Admins** (who get the inviter's teams) and **Users** (invited to one or more projects; team membership follows). | `✅ Stable` | `🔁 In review` — invite form rebuilt 2026-12-04 (T-07); not yet exercised in a browser |
| U-05 | Team admin can discontinue and resume Project users in their team. | `✅ Stable` | `✅ Done` |
| U-06 | `team_id` (primary) embedded in JWT at login for request scoping. | `✅ Stable` | `✅ Done` |
| U-07 | User profile displays their team(s) and project memberships. | `✅ Stable` | `🚩 Todo` |
| U-08 | Users have a `status` field: `active` or `discontinued`. | `✅ Stable` | `✅ Done` |
| U-09 | Discontinuing a user preserves their full historical record (audit trail, prior contributions, team/project links) — only their ability to authenticate and access data is suspended. | `✅ Stable` | `✅ Done` |
| U-10 | Discontinuing a user immediately invalidates all of that user's active web-app sessions/JWTs and all of their personal API keys (see D-20). | `✅ Stable` | `✅ Done` |
| U-11 | Resuming a discontinued user restores web-app login ability; the user must issue new API key(s) post-resume (old keys remain revoked). | `✅ Stable` | `✅ Done` |
| U-12 | `/admin/users` list and `/admin/users/:id` detail show current status (`active` / `discontinued`) with a toggle action, scoped per role. | `✅ Stable` | `✅ Done` |

### 4.2 Email Invitations

| # | Requirement | Req Status | Impl Status |
|---|-------------|------------|-------------|
| U-13 | Super admin / Team admin can invite a new user by email via **Google SMTP**. A Super admin may also invite an **Admin with no team** (direct provisioning, same account as an approved access request, [ADR-028](ADR-028-platform-access-requests.md) §4); all other invites need a team. | `✅ Stable` | `🔁 In review` — no-team Admin invite added 2026-10-23; UI builds, not yet exercised end to end |
| U-14 | Invitation email contains a time-limited signed link for password set and account activation. | `✅ Stable` | `✅ Done` |
| U-15 | Expired or unused invitations can be revoked or resent by the inviting admin. | `✅ Stable` | `✅ Done` |
| U-16 | Invite flow is intentionally basic for MVP: single SMTP provider (Google), plain-text/simple HTML template, no custom branding. | `✅ Stable` | `✅ Done` |
| U-17 | Platform access request (T-16) is distinct from Team admin **inviting** members to an existing team (U-13). Approving an access request (T-17) reuses the invite flow (U-13–U-16); the invitee becomes an Admin only once they create their first team (T-15). | `⚠️ Draft` | `🔁 In review` — access requests are built (T-16–T-20, ADR-028) |
| U-18 | **More than one Super admin.** A Super admin invites another Super admin (Access → **Invite Super admin…**, no limit, dedicated email, no team). Break-glass from the server: `w4h promote-super-admin <email>` promotes an account or creates one with an invitation link, audited as `user.break_glass.super_admin_granted`. | `✅ Stable` | `🔁 In review` — invite, accept and CLI checked against `w4h-sample`; UI not clicked through |
| U-19 | **Mail and install-mode gating** ([ADR-031](ADR-031-builtin-database-install-mode.md) §7): **Sign in with email code** is hidden, and `POST /users/send-code` returns 503, while no mail is set up (neither the W4H mail relay from the kit nor SMTP saved in Settings); **Request access** is hidden on built-in-database installs. Pilot installs send through the W4H mail relay; a Super admin or the install owner may save their own SMTP, and **Switch back to W4H mail** returns to the relay. Invites are unchanged (U-13–U-16): on a single computer the invitee opens the email on that machine. | `⚠️ Draft` | `🔁 In review` — gating in code (send-code 503, login screen); relay mode checked against a relay stand-in (10 + 7 checks); not yet run on a real install |

---

## 5. Project Management

| # | Requirement | Req Status | Impl Status |
|---|-------------|------------|-------------|
| P-01 | Create, list, view, edit, archive projects. Archived projects are hidden from default lists (per [ADR-010](ADR-010-soft-delete-no-hard-deletion.md)). **Archived projects** in the project menu opens that list so a Team admin, project `owner`, or Super admin can find and unarchive one. Archiving a project leaves its linked datasets and dataset shares untouched — no cascade. | `✅ Stable` | `✅ Done` |
| P-02 | Project member roles: `owner`, `editor`, `viewer` (retire project `admin`). | `✅ Stable` | `✅ Done` |
| P-03 | At least one `owner` enforced per project. | `✅ Stable` | `✅ Done` |
| P-04 | Projects have a `team_id` (owning team). | `✅ Stable` | `✅ Done` |
| P-05 | Team admin can create projects within their team and link multiple owned or inbound-shared datasets (D-06, ADR-012). | `✅ Stable` | `✅ Done` |
| P-06 | Users see only projects in their team(s) or where explicitly added as members. A team member who is not on a project's roster sees its overview (members, linked datasets) but not its private pages. Team admin is judged per team from `team_members.role`, never from a global `users.role`. | `✅ Stable` | `✅ Done` |
| P-07 | Super admin sees all projects across all teams. | `✅ Stable` | `✅ Done` |
| P-08 | Project list and detail views display the owning team name. | `✅ Stable` | `✅ Done` |
| P-09 | Project documentation pages stored in a dedicated project-scoped table (see §12.2). | `✅ Stable` | `✅ Done` |
| P-10 | IRB protocol metadata stored per project (protocol ID, expiry date). | `✅ Stable` | `✅ Done` |
| P-11 | **Retracted** ([ADR-027](ADR-027-cross-org-project-collaboration.md) amended 2026-10-30): no collaborating-team / “another organization” invite. Collaboration is People + linked datasets. | `❌ Retracted` | `❌ Removed` (UI); leftover team-invite API is not a product surface |
| P-12 | Project members are the People roster. Add and remove them on the project. | `✅ Stable` | `✅ Done` |
| P-13 | A project member sees that project (roster, linked datasets, pages). They do not see other projects unless they are members there. | `✅ Stable` | `✅ Done` |
| P-14 | Only an Admin of a dataset's owning team can link it into a project that is not owned by their team, and can unlink it at any time. A project Admin ingests only into datasets their own team owns. Link and unlink are audited. | `✅ Stable` | `✅ Done` |
| P-15 | The app remembers each person's last project on their account (`w4h.users.preferences.last_project_id`, `GET`/`PATCH /users/me/preferences`). Choosing or opening a project saves it. Signing in, on any browser or computer, opens Home on that project, or on their first project if they no longer have access to it. People sharing a browser do not inherit each other's project. | `✅ Stable` | `✅ Done` — verified on `w4h-sample`: API (save, read, clear, per-user, bad input rejected, not in the JWT) and browser sign-in restore and save. |

---

## 6. Dataset Management & GeoMTS Abstraction

All datasets in the W4H Toolkit are interpreted using the **GeoMTS (Geospatial Multivariate Time Series)** abstraction: subject-anchored, multivariate time series with **optional** geospatial context. GeoMTS roles (`subject`, `time`, optional lat/lon, values) are applied through a **platform mapping registry** in `w4h` (`w4h.tables`) — physical tables keep researcher-/device-familiar column names and need not include lat/lon ([ADR-003](ADR-003-dataset-table-model.md), [ADR-008](ADR-008-geomts-data-model.md)).

### 6.1 Dataset Core

| # | Requirement | Req Status | Impl Status |
|---|-------------|------------|-------------|
| D-01 | Datasets have a `team_id` (owning team). | `✅ Stable` | `✅ Done` |
| D-02 | Datasets have rich metadata: name, description, device type, sampling rate, subject count, date range, GeoMTS schema, IRB reference. | `✅ Stable` | `🚧 In progress` |
| D-03 | Datasets used for GeoMTS analysis have registered tables in `w4h.tables` with a role **mapping** (subject, time, optional geo, values). Physical column names are not required to be normalized. | `✅ Stable` | `🚧 In progress` |
| D-04 | Original data is always preserved. Derived or modified data is stored separately (additive model). | `✅ Stable` | `🚩 Todo` |
| D-05 | Each dataset version (original, derived) is tracked with provenance metadata. | `✅ Stable` | `🔁 In review` — signals: `w4h.signal_provenance` ([ADR-035](ADR-035-signal-provenance-registry.md)) records producer (import, REDCap, catalog method with version, saved query with SQL), sources, measure, author, AI or not, review status; backfilled on schema apply; 37 checks on a scratch Postgres. Dataset versions not yet |
| D-06 | Datasets can be linked to one or more projects with per-link access type (`read` / `read_write`). Linkable set = project team’s owned datasets ∪ inbound shares ∪ datasets the actor admins on their other teams (linking those auto-creates a team share). | `✅ Stable` | `✅ Done` — linking, per-link access type and the linkable set are verified (ADR-027 tests) |
| PV-01 | **Signal provenance registry** ([ADR-035](ADR-035-signal-provenance-registry.md)): one row per dataset signal with producer, version or SQL, sources, measure, author and review status; shown per signal on Project datasets (*Where these signals come from*). | `✅ Stable` | `🔁 In review` — API checked on a scratch Postgres; `SignalProvenanceList.vue` not yet built or exercised |
| PV-02 | **Per-signal visibility:** saved query results start visible to their own project only; a project owner/editor validates them with a note; someone with ingest rights shares them with every project on the dataset or takes them back. Enforced in signal lists, charts, agent tools and the scoped SQL role. | `✅ Stable` | `🔁 In review` — checked: other project's lists, tools and SQL role cannot see it; validate before share; share and unshare grant and revoke; re-save resets |
| PV-03 | **Measures:** one platform-wide list (`w4h.measures`); catalog methods declare the measures they compute; Super admin adds keys and tags methods. | `✅ Stable` | `🔁 In review` — API only; no Super admin screen yet (use `POST /contributions/measures`, `PATCH /contributions/:slug`) |
| PV-04 | **Catalog first:** the agent's `find_method` lists reviewed methods and already computed signals for a measure before it computes one itself; save cards and the signal list flag a reviewed alternative. | `✅ Stable` | `🔁 In review` — checked with a scripted model |
| D-07 | Team catalog shows: (1) **Mine** — owned datasets; (2) **Shared** — inbound shares (linkable); (3) **Others** — peer datasets marked **Discoverable** (name, description, owning team only — **not** linkable until shared). Non-discoverable peer datasets stay hidden. | `✅ Stable` | `✅ Done` — Mine / Shared / Others verified; hidden datasets never exposed |
| D-08 | Super admin sees all datasets across all teams. | `✅ Stable` | `✅ Done` |
| D-23 | **Discoverable** flag on each dataset: when on, other teams can see the dataset’s name, description, and owning team in **Others**. Does **not** grant link, query, or project access (share still required). Default **on** at create; Team admin / Super admin can change anytime. | `✅ Stable` | `✅ Done` — default on at create, switch on the create/edit forms; listing verified |
| D-24 | Datasets list supports filters **All** / **Mine** / **Others** / **Shared** (D-07). | `✅ Stable` | `🔁 In review` — All / Mine / Others / Shared filters exist on the Datasets page; not exercised in a browser |
| D-32 | Datasets can be **archived** (Team admin / Super admin, per [ADR-010](ADR-010-soft-delete-no-hard-deletion.md)): archiving hides a dataset from default views and blocks new ingestion without deleting data; archiving auto-revokes that dataset's own sharing agreements and unlinks it from projects. Restore via catalog **Archived** filter. No hard delete. | `✅ Stable` | `✅ Done` |

### 6.2 Data Ingestion

| # | Requirement | Req Status | Impl Status |
|---|-------------|------------|-------------|
| D-09 | Import datasets via **CSV**. | `✅ Stable` | `🚧 In progress` — works today through `POST /datasets/:id/import/csv-batch` (importer notebooks/CLIs, Update/Full modes) and the in-app **Run import…** dialog (D-31, D-33). Still missing: a browser file chooser for a team's own files — the ingest assistant, [ADR-024](ADR-024-ingest-assistant.md) (D-35). |
| D-10 | Import datasets via **JSON**. | `✅ Stable` | `🚧 In progress` — first-party **w4h-load-json** notebook ingests JSON through the API with personal-key auth. No in-app JSON import or CLI/`run.sh` yet. |
| D-11 | Import datasets via **REDCap** (see §9). | `✅ Stable` | `🔁 In review` — through the REDCap connection (§9, [ADR-033](ADR-033-redcap-connection.md)) |
| D-12 | **Team admin** (team membership role on the owning team) or **project owner** creates team catalog datasets and ingests via the API (`POST …/import/csv-batch`, in-app **Run import…**). **Super admin** does not ingest into PI datasets; Samples canonical tables are seeded by platform jobs and stay `read_only`. | `✅ Stable` | `✅ Done` — catalog rows via the project workspace's "Create new catalog dataset…" (`actorCanManageCatalogOnTeam`); ingest via `csv-batch` and in-app **Run import…** gated by `assertCanIngestDataset` (owning-team Admin, or project owner **of the owning team**, ADR-027); physical signal tables are created on ingest; Super admin and archived/`read_only` datasets are refused. Further input formats are D-09–D-11. |
| D-13 | **Team members** who are not Team admin ingest data via **API key** only (no direct DB / DDL) when so authorized (project membership + key scope). | `✅ Stable` | `🚧 In progress` |
| D-14 | Catalog first-party tools (ADR-018): paired **w4h-sample-fitbit-csv** + **w4h-sample-fitbit-csv-importer** (ADR-016), **w4h-load-json**, and listed **`fft_approximate`** Postgres extension (not vendored into the API). **In progress, August 2026 (ADR-019):** extend Fitbit sample with `heart_rate` + `calories`; catalog **w4h-fitbit-wear-compliance** and **w4h-compute-mets**, each with a CLI automation entry point (`kinds: notebook, cli`) mirroring the Fitbit importer; catalog demo notebook **w4h-demo-approximate-queries** for `fft_approximate`. **Planned (ADR-023):** separate SQL contribution **`w4h-sql-compute-mets`** (`kind: sql`) — YAML + parameterized SQL via the API; do not rewrite the pandas METS repo. **Catalog (2026-10-04):** `w4h-fitbit-wear-compliance` and `w4h-demo-approximate-queries` are now seeded in `w4h.contributions`; both repos are **private** and untagged, so their README and tag check fail until they are public or the API gets a token. | `✅ Stable` | `🚧 In progress` |
| D-15 | Ingestion logs stored with timestamp, user, row count, and status. | `✅ Stable` | `🚧 In progress` — each `csv-batch` call writes a `dataset.import.csv` audit row (user, time, signal, mode, inserted/skipped) and Run import writes `dataset.import.update` / `dataset.import.full_reimport` (D-33). Fixed in v0.36: the `csv-batch` audit call used the wrong signature and wrote nothing. Failed imports and a per-run status log are not recorded yet. |
| D-22 | **Ingest delegation (ACL/capability):** a Team admin may grant a team `member` permission to create/ingest datasets for that team **without** elevating them to `team_admin` (e.g. PI delegates wearable ETL to a student). This is finer-grained than per-team RBAC; exact grant model TBD (team capability flag vs resource ACL). | `❌ Retired` | Covered 2026-11-29 by making the member a **Team admin** for as long as needed, then back to member (manual; no automatic expiry). Revisit if PIs need time-limited grants. |
| D-25 | **Contributions catalog** in `w4h.contributions` (ADR-018): publisher, one or more kinds (`notebook` \| `cli` \| `script` \| `postgres_extension` \| `dataset` \| `sql`), language, git repo, README, **pinned version** (`repo_ref` + display `version`). `kind: sql` is a YAML-bound SQL **job** executed by the API ([ADR-023](ADR-023-sql-analytics-contributions.md)), distinct from `postgres_extension`. Super admin CRUD; authenticated browse (`GET /contributions`). Help is contribute-only, not a page per tool. | `✅ Stable` | `🚧 In progress` |
| D-26 | Importer repos support **incremental sync** (append/delta CSV) with documented cron path. | `✅ Stable` | `🚧 In progress` |
| D-27 | Importer credentials via **environment / local `.env` only** — API keys never in git (ADR-007). | `✅ Stable` | `🚧 In progress` |
| D-28 | **W4H Samples sandbox:** platform team owns one canonical ingested demo per curated sample. Auto-enroll all accounts as team `member` + sandbox project **viewer**. Canonical tables are loaded by **platform seed/migration** (`read_only`); no role may re-ingest via the API. Members re-run analysis notebooks (read). Concurrent query OK. Synthetic data only. | `✅ Stable` | `🚧 In progress` |
| D-29 | Contribute a package by **PR** to `registry/packages.json` (plus git repos). No in-app **community self-publish** UI in MVP (M9). Super admin curating first-party contributions has an in-app assist: paste a repo URL on `/admin/contributions` and **Fetch repo info** auto-fills the catalog row from the README / `manifest.yaml` **and detected kinds** (notebook, CLI, Postgres extension, dataset, SQL job) and runs a minimal manifest sanity check (`POST /contributions/inspect`), shown as errors/warnings before save; manual entry still works and is never blocked by validation. | `✅ Stable` | `🚧 In progress` |
| D-30 | Sandbox notebook access uses each user’s **personal API key** scoped by Samples project membership. No shared sample-team key in multi-user deployments. | `✅ Stable` | `🚩 Todo` |
| D-31 | **In-app run trigger** for Super-admin-curated `runnable` catalog contributions (ADR-022): a **"Run import…" dialog** — pick contribution + dataset (already-linked or from team catalog) — POSTs to `w4h-api`, which clones/updates the contribution's repo on demand and runs its standardized `run.sh` entrypoint using the calling user's own API key, then refreshes the dataset's stats in place on success. Offered on **any** non-read-only dataset a Team admin/project owner manages (empty or already loaded, D-33) — not tied to one hardcoded dataset — for whichever contribution(s) are marked `runnable`. Built and working for `w4h-api` running directly on a host with Python (no Docker); the earlier `runnable`-column read bug and a `physical_table_count` resolution bug are both fixed. Docker-distribution execution — `api` delegating to the existing `notebooks` container (ADR-015) since the `api` image has no Python — is designed but not yet built and is **out of scope for the Aug 21 demo**. Authorization reuses the existing dataset-ingest ACL (D-12/D-13); no new grant model, distinct from D-22's ingest-delegation capability. | `⚠️ Draft` | `🚧 In progress` |
| D-33 | **Update vs Full re-import mode** on the Run import dialog (ADR-022): **Update** (`--mode append`, default) adds missing rows/tables without touching existing data; **Full re-import** (`--mode replace`) truncates and reloads every table from source — the fix path for a partial/failed prior import (e.g. missing tables), instead of archiving and recreating the dataset (no such thing exists per ADR-010 anyway). Full re-import against a dataset that already has data runs a dependents check (`GET /datasets/:id/dependents`: other linked `project_datasets`, active `dataset_shares`) and requires explicit confirmation if either is non-empty; otherwise it proceeds with just a note. No Super admin approval required — same Team admin/project-owner ACL as D-12/D-13. Every run start writes a `w4h.audit_log` row (`dataset.import.update` / `dataset.import.full_reimport`), independent of the mutable `contribution_runs` status row, so the audit trail survives even though a full re-import truncates the dataset's own tables. Does **not** check derived datasets / model runs as dependents — no lineage table exists yet (D-05, M-02 still `🚩 Todo`). | `✅ Stable` | `🚧 In progress` — backend (`contribution-runner.js`, `POST /contributions/:slug/run`, `GET /datasets/:id/dependents`) and UI (`ProjectDatasetMasterDetail.vue`) built; not yet verified against a live run |
| D-34 | **SQL analytics contributions** ([ADR-023](ADR-023-sql-analytics-contributions.md)): catalog `kind: sql`; `GET /datasets/:id/signals` discovery over `w4h.tables`; `POST /datasets/:id/contributions/:slug/sql` binds Super-admin-vetted YAML + parameterized SQL (no free SQL body); persist `sampling_interval` on mapping at ingest; materialize derived signals as **new** tables (`table_prefix`). First listing **`w4h-sql-compute-mets`** (SQL job plus notebook/CLI that target one dataset in a project). Users preview; Team admin / project owner materializes. Distinct from ADR-022 `run.sh`. | `✅ Stable` | `🚧 In progress` — discovery + bind/execute + catalog seed + thin notebook/CLI; GitHub remote for the SQL repo not required for local sibling checkout |
| D-35 | **Ingest assistant** ([ADR-024](ADR-024-ingest-assistant.md)): PI / Team admin uses **Import files…** on a writable dataset **in their project** (distinct from catalog **Run import…**). Private by default: no share, `discoverable = false`, no `w4h.contributions` row, no Samples seed. JS builds a **PHI-obscured** profile; spec stored on that dataset; App posts `csv-batch` (**Update** / **Full**). Optional download of importer zip for local edit/cron. **Submit to Super admin** is later and explicit: importer package + synthetic/de-identified sample data package (not live PHI). Claude has no filesystem access. | `⚠️ Draft` | `🚧 In progress` — chat can take a **CSV dump**: browser profile (headers/types/sizes only) is sent; rows never leave the device. Full Import files… load into a dataset still todo |
| D-36 | **Contribution version pin** (ADR-018): Super admin tracks GitHub `v*` tags on catalog rows (`version`, cached `latest_*`). **Check for updates** then **Update** (inspect + confirm) promotes `repo_ref`. In-app Run clones that pin. No versions table, no auto-update, no Docker image rebuild. First-party seeds may still say `main` until a tag exists. | `✅ Stable` | `🚧 In progress` |
| D-37 | **Clear imported tables** (start over): Team admin / project owner who can ingest may drop that dataset’s exclusive `ds_*` schemas and `w4h.tables` / provenance so a messy import can be redone. Catalog row, shares, project links, and audit stay. Guards: `confirm_name` must match `datasets.name`, `confirm: true`, not `read_only` / archived / empty. UI: **Start over** on the project dataset card (not catalog edit). Audit `dataset.clear_data`. Not catalog hard-delete (D-32, [ADR-010](ADR-010-soft-delete-no-hard-deletion.md)). Distinct from Full re-import (D-33), which reloads from the same source. | `✅ Stable` | `🔁 In review` — API + confirm modal on the project card; catalog Edit has no Start over |
| D-38 | **Choices for one import** ([ADR-022 §9](ADR-022-in-app-contribution-run-trigger.md)): an importer declares on/off choices in `contribution.yaml` `options:` (key, label, help, default, `requires` an optional-files match, `rows_per_file` for an estimate). The import dialog shows them with the rows each adds; `POST /contributions/:slug/run` takes `options`, refuses undeclared keys and non-booleans, and passes each as `W4H_OPTION_<KEY>=1\|0`. Chosen keys go in the run's usage meta and the `dataset.import.*` audit row. First use: EmbracePlus raw Avro accelerometer (g) and gyroscope (°/s), converted with the file's `imuParams` and quoted in the table description, and the pulse wave (BVP), all 64 Hz and off by default. | `✅ Stable` | `🔁 In review` — API (`lib/contribution-inputs.js`, runner env, unit tests), importer (`raw_avro.py`, pytest on the synthetic fixture) and dialog built; not yet run end to end against `w4h-sample` |

### 6.3 API Key Data Access

| # | Requirement | Req Status | Impl Status |
|---|-------------|------------|-------------|
| D-16 | Project users authenticate against the data API using a **personal**, individually-issued API key. | `✅ Stable` | `✅ Done` |
| D-16a | A personal API key is **automatically generated when a user account is created/activated** (Super admin bootstrap, invite acceptance) — removes the manual first-use "Generate new key" step. Shared `issueApiKeyForUser` helper (`lib/utils/apiKeys.js`) used by bootstrap, invite acceptance, and the existing manual rotate endpoint; best-effort, does not block account creation/activation on failure; audited as `user.api_key.auto_issued`. Discontinuing a user still immediately invalidates it (D-21); TTL (D-20) applies the same as a manually generated key. | `✅ Stable` | `✅ Done` |
| D-17 | API keys are scoped to a user's project memberships and their allowed datasets. | `✅ Stable` | `🚩 Todo` |
| D-18 | API key analytics: log every API access event to `usage_events` (user, timestamp, duration; `metadata` includes status, path/method, and when available dataset, query type, row count). | `✅ Stable` | `🚧 In progress` |
| D-19 | **Usage** dashboard at `/admin/usage` (menu: **Usage**) visible to Super admin (platform-wide) and Team admin (team-scoped). Sections: **Adoption / key hygiene**; **System performance** (latency p50/p95, error rate); **Workflow outcomes** when richer event types exist; **Knowledge transfer** milestones; optional **Usability** summary. Not a HIPAA audit viewer. | `✅ Stable` | `🚧 In progress` |
| D-19a | Super admin home (`/admin/home`) surfaces a **thin usage snapshot** (API calls, active keys / 24h–7d) with deep link to `/admin/usage`. Full study metrics live on the Usage page — not on home. | `✅ Stable` | `✅ Done` |
| D-19b | Richer `usage_events` beyond `api.request` (e.g. `dataset.import`, `query.run` with success/fail, duration, format/row counts) feed Data Integration and Workflow Performance assessments. Depends on D-15 ingest logging. | `⚠️ Draft` | `🚩 Todo` |
| D-19c | Knowledge-transfer metrics on `/admin/usage`: time from invite → first API key → first successful data action; % of invited users completing a representative task within N days (supports M8 / protocol Knowledge Transfer). | `⚠️ Draft` | `🚩 Todo` |
| D-19d | Usability aggregates on `/admin/usage` from `survey_responses` (e.g. SUS / satisfaction summary) or deep link; raw survey entry elsewhere. CSV/export for SC-CTSI descriptive reporting. | `⚠️ Draft` | `🚩 Todo` |
| D-19e | UI adoption events in `usage_events`: `user.login` (password / email-code), `session.start`, `page.view` (JWT). Usage page reports unique UI users, logins, page views separately from unique API users — so dashboard use is visible without collapsing into admin home KPIs. | `✅ Stable` | `🚧 In progress` |
| D-19f | **Team logs and timed test sessions for pilot evaluation** ([ADR-031](ADR-031-builtin-database-install-mode.md) §8): the W4H team coordinates scripted test times with testers and finds them in the log by timestamp (the **Start/End test** control was removed 2026-11-29). On `/admin/usage`, Super admin (platform) and Admin (their teams) can **download** usage events and test sessions as CSV/JSON, **email** them to a chosen address, or **send** them to the W4H team by SMTP (`TELEMETRY_TO`) after a preview. Per user but pseudonymous (`HMAC(install_id, user_id)`); metadata reduced to status, method, route template without IDs, row count; header has `install_id`, version and install type. No emails, names, dataset names or raw paths. Audited as `usage.exported` / `usage.sent`. Not the HIPAA `audit_log`. | `⚠️ Draft` | `🔁 In review` — export, preview and **Send to W4H team** (always the full history, gzipped over 2 MB, install owner = whole install) checked on a scratch DB (9 + 4 checks) and by the branch's unit tests; not yet received from a real install |
| D-20 | API keys have a configurable timeout/expiration (TTL). | `✅ Stable` | `🚩 Todo` |
| D-21 | When a user is `discontinued`, all personal API keys are immediately invalidated. | `✅ Stable` | `✅ Done` |

---

## 7. Dataset Sharing (Cross-Team)

Sharing is **dataset-scoped**, not project-scoped. See [ADR-002](ADR-002-cross-trial-sharing.md) and [ADR-012](ADR-012-project-dataset-linking.md).

**Push-share UX (MVP default):** Team admin A opens an **owned** dataset → Share → Team B (or a Team B project). Team admin B then sees it as *"Shared by [Team A]"* and may **link** it to a Team B project. A's modeling project that also uses that dataset remains **visible only to Team A**.

**Discoverable ≠ share:** Turning **Discoverable** on only lists metadata for other teams (**Others** filter). Access to link or query still requires an explicit share (S-01).

| # | Requirement | Who | Req Status | Impl Status |
|---|-------------|-----|------------|-------------|
| S-01 | Share a dataset owned by your team with one or more other teams (push share). | Team admin, Super admin | `✅ Stable` | `✅ Done` — verified on a scratch DB (v0.36) |
| S-02 | Share is **team-wide** (recipient team can link from any of their projects). A **project-scoped** share (`target_project_id`) also exists for a link into one project ([ADR-027](ADR-027-cross-org-project-collaboration.md)). | Team admin | `✅ Stable` | `✅ Done` — verified on a scratch DB (v0.36) |
| S-03 | Default share access type is `read`; `read_write` is explicitly granted. | Team admin | `✅ Stable` | `✅ Done` — verified on a scratch DB (v0.36) |
| S-04 | Revoke a dataset share at any time. | Team admin (own datasets), Super admin | `✅ Stable` | `✅ Done` — verified on a scratch DB (v0.36) |
| S-05 | Shared datasets show owner team name in the UI: *"Shared by [Team Name]"*. | System | `✅ Stable` | `✅ Done` — verified on a scratch DB (v0.36) |
| S-06 | Super admin can view all active share agreements across all teams. | Super admin | `✅ Stable` | `✅ Done` — verified on a scratch DB (v0.36) |
| S-07 | Recipient catalog: **Mine** ∪ **Shared** (linkable) ∪ **Others** (discoverable metadata only). Never expose non-discoverable peer catalogs or peer project links. | System | `✅ Stable` | `✅ Done` — verified on a scratch DB (v0.36) |
| S-08 | Linking a shared dataset into a project does not grant the source team visibility into that project. | System | `✅ Stable` | `✅ Done` |
| S-09 | Optional: recipient may request share; owner Team admin or Super admin approves (pull path). | Team admin, Super admin | `⚠️ Draft` | `🚩 Todo` |
| S-10 | Discoverable listing does not auto-create a share and does not appear in the project linkable set until shared. | System | `✅ Stable` | `✅ Done` — verified on a scratch DB (v0.36) |

---

## 8. HIPAA Compliance

The platform must comply with HIPAA Security Rule requirements for handling Protected Health Information (PHI).

| # | Requirement | Req Status | Impl Status |
|---|-------------|------------|-------------|
| H-01 | Append-only audit log for all PHI access and mutations (`w4h.audit_log`). | `✅ Stable` | `🚧 In progress` |
| H-02 | Audit log records: timestamp, user, action, resource type, resource ID, IP address, user agent. | `✅ Stable` | `🔁 In review` |
| H-03 | Audit log records must be retained for a minimum of **6 years**. No deletions permitted. | `✅ Stable` | `🚩 Todo` |
| H-04 | All PHI-modifying API endpoints must write to the audit log. | `✅ Stable` | `🚩 Todo` |
| H-05 | Data at rest encrypted (PostgreSQL-level or filesystem-level encryption). | `✅ Stable` | `🚩 Todo` |
| H-06 | Data in transit encrypted via TLS/HTTPS. | `✅ Stable` | `🚩 Todo` |
| H-07 | Role-based access enforcement on all data endpoints (least-privilege), including immediate revocation for `discontinued` users. | `✅ Stable` | `🚧 In progress` |
| H-08 | Automated HIPAA compliance checks as part of CI/CD pipeline. | `✅ Stable` | `🚩 Todo` |
| H-09 | Ability to generate an access audit report per dataset or project for IRB review (filtered summary from `audit_log`; not a dump of unrelated teams). | `✅ Stable` | `🚩 Todo` |
| H-09a | **Team admin home** (normal app shell) provides entry points to generate / download **IRB access reports** for the team's datasets and projects. | `✅ Stable` | `🚩 Todo` |
| H-09b | **Project `owner`** may generate an IRB access report for **their project only** from the project workspace. They cannot browse the raw platform audit log. | `✅ Stable` | `🚩 Todo` |
| H-10 | Support de-identification pipelines before data is shared across teams. | `⚠️ Draft` | `🚩 Todo` |
| H-11 | Audit log viewing access is role-scoped: Super admin sees all; Team admin sees own team only; Project users cannot browse raw audit log. | `✅ Stable` | `🚧 In progress` |
| H-12 | Super admin Platform Admin home (`/admin/home`) shows a **compliance / ops snapshot** (audit write health, recent privileged events, failed logins) with deep links to `/admin/audit-log` — not a full log table on the home page. | `✅ Stable` | `✅ Done` |
| H-12a | Super admin home **attention strip** flags: invites pending; datasets without an owning team; teams without a Team admin; last successful backup / backup-reminder ops note; plus a link to the in-app **HIPAA compliance checklist** doc. | `✅ Stable` | `✅ Done` |
| H-13 | **Uploaded files are short-lived** (disposal, §164.310(d)): files staged for an in-app import are deleted when the importer stops, when the run fails to start, and when the person cancels or closes the tab mid-upload; leftovers expire after 6 hours (`CONTRIBUTION_UPLOAD_TTL_HOURS`, swept at API start and hourly, never while an importer reads them). Each deletion is audited (`contribution.upload.delete`: reason, file count, bytes; no names), and the import row carries the uploaded count and bytes ([ADR-022](ADR-022-in-app-contribution-run-trigger.md), [ADR-011](ADR-011-hipaa-audit-logging.md)). | `✅ Stable` | `🔁 In review` — `lib/contribution-uploads.js` sweep, in-use guard and audited `removeUpload`; route and runner cleanup on failed start (including the API-key failure path). Unit tests (`lib/contribution-uploads.test.js`) and an API run on `w4h-sample` with synthetic files (failed start and cancel both deleted and audited). The app's tab-close `keepalive` delete is not yet exercised in a browser |

**Ledger split (do not conflate on home pages):**

| Ledger | Store | Purpose | Who |
|--------|-------|---------|-----|
| HIPAA audit | `w4h.audit_log` | PHI access, ACL, auth, privileged admin actions (ADR-011) | Super admin (all); Team admin (own team); IRB reports for Team admin / project owner |
| Platform usage | `usage_events` + key analytics (D-18 / D-19*) | CTSI study assessments: adoption, latency/reliability, workflow/ingest outcomes, knowledge transfer; optional usability aggregates — **not** PHI compliance | Super admin; Team admin (own team) via `/admin/usage` |
| Product telemetry | external / opt-in | Product improvement | Settings toggle only — never a compliance or study-assessment surface |

### Study assessments → platform surfaces (CTSI protocol)

Maps protocol **Study Assessments and Measures** to where operators observe descriptive metrics. Analyses remain primarily descriptive (protocol §XIII).

| Protocol domain | Platform surface | MVP reqs |
|-----------------|------------------|----------|
| System performance (latency, speed) | `/admin/usage` — duration percentiles, error rate | D-18, D-19 |
| Data integration (ingest success, formats) | `/admin/usage` + ingest logs when available | D-15, D-19b |
| Workflow performance (task completion / time) | `/admin/usage` — event completion and duration | D-19b |
| Modeling performance | Model-run tracking (later); PHI aspects in audit | M-04; M-08 |
| Usability (SUS / satisfaction) | Survey entry elsewhere; summary on `/admin/usage` | D-19d |
| Usability (unprompted feedback) | Account menu **Report an issue** → email to `HELP_EMAIL` | UX-01 |
| Knowledge transfer (assistant-assisted tasks) | Optional **PHI-safe AI chat** (ADR-014); task time in M8 | AI-01…; D-19c |
| Documentation quality — platform Help | Doc-assisted onboarding tasks; platform doc completeness surveys | Doc-01…Doc-07; Doc-17 |
| Documentation quality — project pages | % projects with pages; task success finding trial materials in project docs | Doc-08…Doc-16; Doc-18 |
| Compliance (HIPAA / FHIR) | `/admin/audit-log`, H-* — **not** Usage | H-01… |
| Knowledge transfer (time-to-task) | `/admin/usage` onboarding milestones | D-19c |
| Wearable value quantification | Pilot analysis / notebooks — not admin Usage KPIs | M8 analysis |
| Community engagement / outreach | GitHub Issues / stars (external); workshops | M9; FAQ |

**Protocol note (Documentation Quality):** Amend the study assessment table to list **platform documentation** and **project documentation** as two outcome lines under the same domain (not a new Aim).

---

## 9. REDCap Integration

REDCap is the most widely used data capture platform in academic clinical trials. W4H must interoperate with it. How: [ADR-033](ADR-033-redcap-connection.md) (any instance, per-project connection, mapped fields, sync; write-back phase 2).

| # | Requirement | Req Status | Impl Status |
|---|-------------|------------|-------------|
| R-01 | Connect to a REDCap instance via REDCap API (token-based). | `✅ Stable` | `🔁 In review` — any instance; Admin's own token, encrypted; https + private-address guard; checked against a REDCap stand-in on a scratch DB ([ADR-033](ADR-033-redcap-connection.md)); not yet tried on a real REDCap |
| R-02 | Import a REDCap project's records into a W4H dataset. | `✅ Stable` | `🔁 In review` — **Sync now** replaces the mapped `subjects` and `redcap_<instrument>` tables in a chosen dataset; checked against a REDCap stand-in on a scratch DB ([ADR-033](ADR-033-redcap-connection.md)); not yet tried on a real REDCap |
| R-03 | Map REDCap field names to GeoMTS schema fields during import. | `✅ Stable` | `🔁 In review` — mapping from the data dictionary (wearable id, enrollment, arm, subject fields, dated instruments); identifier fields refused; checked against a REDCap stand-in on a scratch DB ([ADR-033](ADR-033-redcap-connection.md)); not yet tried on a real REDCap |
| R-04 | Schedule recurring REDCap syncs (incremental import of new/updated records). | `✅ Stable` | `🚩 Todo` — manual **Sync now** only (full replace); scheduled/incremental later (ADR-033 §4) |
| R-05 | Log REDCap import events in the audit log. | `✅ Stable` | `🔁 In review` — `redcap.connect`, `redcap.mapping.update`, `redcap.sync`, `redcap.disconnect`; checked against a REDCap stand-in on a scratch DB ([ADR-033](ADR-033-redcap-connection.md)); not yet tried on a real REDCap |
| R-06 | Validate imported REDCap data against the dataset's GeoMTS schema. | `✅ Stable` | `🔁 In review` — fields re-checked against the live dictionary at every sync (unknown, identifier, non-date time fields refused); typed columns; checked against a REDCap stand-in on a scratch DB ([ADR-033](ADR-033-redcap-connection.md)); not yet tried on a real REDCap |
| R-07 | Surface import errors and validation warnings in the admin UI. | `✅ Stable` | `🚧 In progress` — REDCap card on **Project datasets** shows last sync status, counts and errors; not yet built or opened in a browser |
| R-12 | **Free-text guard** ([ADR-033](ADR-033-redcap-connection.md) A1): unflagged `notes` and unvalidated `text` fields are refused unless the Admin allows each one after confirming it holds no identifiers; email, phone and postal-code fields are treated as identifiers; the wearable id field is exempt; re-checked at every sync; audited. | `⚠️ Draft` | `🚩 Todo` |
| R-13 | **Record id not copied** ([ADR-033](ADR-033-redcap-connection.md) A1): when a wearable id is mapped, `subjects` holds only that id; **Keep REDCap record id** is an audited opt-in; write-back (RW-01) looks up record ids at write time without storing them. | `⚠️ Draft` | `🚩 Todo` |
| RW-01 | **Write results back to REDCap** (phase 2, [ADR-033](ADR-033-redcap-connection.md) §6): W4H summaries into REDCap fields the study maps as outputs, with preview, confirmation and audit; import-rights token. | `⚠️ Draft` | `🚩 Todo` |

---

## 10. Analytics Dashboards

Basic analytics dashboards allow researchers to understand the data available in their projects without writing code. **M3 (September 2026)** ships **basic cohort stat cards** on the project Analytics tab (A-01a, A-04a–c) plus **Contributions** notebooks for protocol-grade wear and MET reports (A-04). A **filter-based cohort comparison** (A-02/A-03 v1) is on the Analytics tab now — selected subject IDs vs a control group, [ADR-021](ADR-021-cohort-control-group-comparison.md). Remaining chart-library work (A-05–A-06, attribute filters, maps) stays later in M3. A slice of this — the vendor-agnostic **basic dataset stats card** ([ADR-020](ADR-020-basic-dataset-stats-dashboard.md)) and **Contributions** notebook automation tooling ([ADR-019](ADR-019-mets-wear-compliance-analytics.md)) — is pulled into **August 2026**, assigned to Tracy / Bharghav; see [analytics-contributions.md](analytics-contributions.md#assignments-august-2026) for the timeline. The API wear/MET summary cards (WP4/WP5) stay on the September track.

| # | Requirement | Req Status | Impl Status |
|---|-------------|------------|-------------|
| A-01 | Per-project summary dashboard: subject count, date range, device types, dataset sizes. **Basic stats card:** [ADR-020](ADR-020-basic-dataset-stats-dashboard.md), in progress August 2026 (Tracy). | `✅ Stable` | `🚧 In progress` |
| A-01a | **Analytics tab cohort overview** — cached wear/MET cohort stat cards when linked dataset has HR/calories/MET signals (Users + Admins). | `✅ Stable` | `🔁 In review` — cards built and checked in a browser: wear compliance, METs, **Refresh** button and a **Wear protocol…** editor; refreshes automatically after every successful in-app run. METs values not hand-verified |
| A-02 | Signal-level visualization: time series plots for individual subjects or group averages. **v1:** downsampled heart rate / calories / METs series on the Analytics tab (ADR-021). | `✅ Stable` | `🔁 In review` — the generic **Explore signals** time-series chart (A-10) covers any mapped numeric signal; cohort series use the same chart layer |
| A-03 | Comparative analytics: compare selected subjects against a control group. **v1:** filter-based subject IDs + control (entire dataset / everyone else / IDs), not matched cohorts — [ADR-021](ADR-021-cohort-control-group-comparison.md). | `✅ Stable` | `✅ Done` — v1 as specified (filter-based, not matched cohorts, ADR-021). Audited: 23 API checks with hand-computed averages, deltas and ±2σ band; control modes all / everyone-else / specific IDs; time-of-day windows; validation (no subject, unknown subject, empty control, bad dates, injection); access and audit. Fixed a timezone bug that pushed the default end date a day late |
| A-04 | **Wear compliance (Contributions)** — catalog notebook + CLI (`w4h-fitbit-wear-compliance`); per-subject protocol wear reports; port legacy `ComplianceAnalyzer`. CLI automation in progress August 2026 (Tracy). | `✅ Stable` | `🔁 In review` — `w4h-fitbit-wear-compliance` exists (notebook + CLI, branch `feature/wp2-cli`, no tag) and is **seeded in the catalog**; the repo is **private**, so its README and tag check cannot load until it is public. Its notebook still reads local CSVs, not the API |
| A-04a | **Wear compliance (cohort)** — cached cohort wear stats on Analytics tab (% subjects meeting threshold, median daily wear %). | `✅ Stable` | `🔁 In review` — the platform now produces `summary.wear_compliance` (`lib/dataset-wear-summary.js`, interim ADR-019 port): 23 API checks against hand-computed days, thresholds, enrollment bounds and protocol overrides; median daily wear % shown |
| A-04b | **Wear compliance (subject filter)** — same stats scoped to selected subject(s) on Analytics tab. | `✅ Stable` | `🔁 In review` — per-subject table with tick boxes scopes the wear numbers on the Analytics tab; checked in a browser |
| A-04c | **METs cohort summary** — when `mets` or `mets_computed` exists, show mean MET-hours / simple cohort summary on Analytics tab. | `✅ Stable` | `🔁 In review` — `mets_summary` refreshes with the wear card (button and after every run); the cohort mean shows. METs values not hand-verified |
| A-05 | Outlier detection visualization for health metrics. | `✅ Stable` | `🚩 Todo` |
| A-06 | Export dashboard views as PDF or PNG for reporting. | `✅ Stable` | `🚧 In progress` — per-chart **PNG and CSV export** exist (A-10); exporting a whole dashboard as PDF does not |
| A-07 | Dashboard cohort stats accessible to all project members (Viewer and above); Admins additionally get Contributions links for full notebook reports. | `✅ Stable` | `✅ Done` — audited in a browser: Admins and plain members see the same Explore-signals charts and cohort comparison; Admins also get **Run analysis…** and **Publish a report…**; everyone sees the Contributions list. A team member who is not on the project now gets a clean overview-only page instead of "Unauthorized" errors (`capabilities.is_participant`) |
| A-08 | **Dataset overview stats** (project workspace → Datasets): tiles for datasets, tables, observations, participants, participant-days and collection date range, plus per-signal detail (observed vs declared sampling cadence, ingestion sources). Built from registered tables and the cached `datasets.summary` (`buildMetadataSummary`, [ADR-020](ADR-020-basic-dataset-stats-dashboard.md)); Users and Admins see the same view. A-01's Analytics-tab card is separate. | `✅ Stable` | `🔁 In review` — built; v0.36 audit found and fixed a bug that left the **Date range** tile empty for every dataset (DATE values were not readable by the summary code) |
| A-09 | **Approximate range queries** — the [`fft_approximate`](https://github.com/USC-InfoLab/fft_approximate) PostgreSQL extension (FFT top-k approximate aggregate range queries on time series), listed in the Contributions catalog (D-14), plus a demo notebook **`w4h-demo-approximate-queries`** that runs it against the sample dataset and an install path for `w4h-docker`. | `✅ Stable` | `🔁 In review` — `fft_approximate` and the notebook demo `w4h-demo-approximate-queries` both exist and are **seeded in the catalog**; the Docker guide now has an install section. The demo repo is private and notebook-only; not executed in this audit |
| A-10 | **Generic visualization component** ([ADR-029](ADR-029-visualization-component-and-reports.md)): an in-app chart layer (Apache ECharts via `vue-echarts`, lazy-loaded) that picks charts from the dataset's GeoMTS mapping and column types, not from a vendor — time series, event timeline, histogram/box, coverage heatmap, group comparison, scatter, table fallback. Works for any wearable and for clinical data. Shared `ChartCard`: PNG/CSV export (A-06), dark-mode tokens, colour-blind-safe palette, "view as table", loading/empty/error states. Replaces `CohortLineChart.vue`. | `✅ Stable` | `🔁 In review` — built and checked in a headless browser on a scratch DB: time series, distribution (histogram + box), coverage heatmap, scatter, events, table view, PNG/CSV export; replaces the hand-written SVG. Not yet used on real study data; maps, attribute grouping and PDF are open |
| A-11 | **Generic series API** — `POST /datasets/:id/analytics/series`: one mapped signal, subject and time filters, bucket, aggregate, optional group-by, `max_points`. Identifiers validated against the mapping, values parameterized, no free SQL ([ADR-023](ADR-023-sql-analytics-contributions.md)); access by project membership; audited; returns only aggregates or downsampled points. | `✅ Stable` | `✅ Done` — `GET /datasets/:id/analytics/catalog` and `POST /datasets/:id/analytics/series` with kinds `series`, `distribution`, `coverage`, `scatter`, `events`; 46 API checks passed on a scratch DB (mapping shapes, injection attempts, caps, access, audit) |
| A-12 | **Published notebook reports** — a project Admin publishes a notebook's interactive HTML to a project for edge cases the component cannot show. Project-members only, size-capped, shown in a sandboxed iframe (`allow-scripts`, no same-origin) with a "snapshot as of" stamp and provenance (contribution, datasets, publisher); warns that the HTML embeds the plotted data; audited; limited to datasets the publisher's team owns (ADR-027). Contributions may also declare a `display:` block that the app renders from the fixed chart set. | `✅ Stable` | `🔁 In review` — publish, list, open and delete work; the sandbox blocks network and parent access (checked in a browser); revocation on unlink works. The display contract reaches the API response but the app does not draw it yet |
| A-13 | **Project analyses list** ([ADR-032](ADR-032-project-analyses-add-extend-export.md) §1): the Analytics tab shows only the analyses the project added (built-ins Explore signals and Reports by default; Wear and activity, Cohort comparison and Ask in SQL are opt-in), with **+ Add analysis** (Admins) listing catalog analyses by manifest-based readiness for a dataset chosen on the card. Stored in `w4h.project_analyses`; same cards for Users and Admins. | `⚠️ Draft` | `🚧 In progress` — branch `feat/project-analyses` in `w4h-api` and `w4h-app`. API: 46 checks on a scratch DB (defaults, ACL, unlinked dataset, importer/unknown/injection keys, add/hide/re-add, readiness from manifests, audit). App: written, not yet built or opened in a browser |
| A-14 | **Producer analyses** (ADR-032 §2): a card for an analysis that writes a derived signal shows whether the output exists, its last run (when, who, version, outcome) and **Run / Re-run**, flagged **Out of date** when an import finished after the last successful run. | `⚠️ Draft` | `🚧 In progress` — same branch; API checks cover output present, last run, and out-of-date after a later import. The flag is lightweight, not lineage (D-05) |
| A-15 | **Open as notebook** (ADR-032 §5): generate a Python notebook for any card that calls the same API with the user's own `W4H_API_KEY` from the environment; audited. | `⚠️ Draft` | `🚧 In progress` — same branch; five generated notebooks parse as Python and carry provenance with no key embedded; not yet run against a live API |
| A-16 | **Duplicate & customize** (ADR-032 §3): project-private drafts of a contribution — settings first, then code (labelled Unreviewed) — with **Submit to catalog**. | `⚠️ Draft` | `🚩 Todo` |
| A-17 | **Agent drives analyses** (ADR-032 §4): list/add/remove/run/draft analyses as ADR-025 tools with UI confirmation. | `⚠️ Draft` | `🚧 In progress` — add/run analyses as agent proposals (AI-19); remove and draft not yet |
| A-18 | **AI-drafted statistical contributions** (ADR-032 §7): agent drafts analyses on tested libraries, with reference tests, assumption checks, statistician review and provenance; research use only. | `⚠️ Draft` | `🚩 Todo` |

### 10.1 Study timeline and endpoints (post-MVP)

Analysing a clinical study against its protocol: each subject's own day 0, periods, visits and clinical events, and endpoints compared between arms or groups. How: [ADR-039](ADR-039-study-timeline-and-endpoints.md) (Draft). Reference study: ATOM-HP (NCT03098277), reproduced on synthetic data. Studies without REDCap build the subject roster in the app (ST-01). These rows are post-MVP and are not counted in any §17 milestone.

| # | Requirement | Req Status | Impl Status |
|---|-------------|------------|-------------|
| ST-01 | **Subject roster without REDCap** (ADR-039 §2): a project Admin builds the dataset's `subjects` signal in the app, drafted from the subject ids and first/last data days in the device signals, edited in a grid or as CSV: **Download CSV** gives a template pre-filled with one row per subject id and its first/last data days (`id`, `start_date`, `end_date`, `arm`, `time_zone`, plus any study attribute columns), and an upload is previewed with errors listed before it is saved; same table as a REDCap sync; identifier-like columns refused; mismatched ids listed both ways; a later REDCap sync asks before replacing it; audited (`subjects.save`, `subjects.export`). | `⚠️ Draft` | `🚩 Todo` |
| ST-02 | **Day 0 and study day** (ADR-039 §1, §4): a day-0 field from the REDCap mapping or a `subjects` column; a study-day axis (relative to day 0, a visit or an event) in Explore signals, the series API (A-11) and cohort comparison (A-03), in the subject's local time. | `⚠️ Draft` | `🚩 Todo` |
| ST-03 | **Group by arm or attribute** (ADR-039 §6): charts and cohort comparison group by any `subjects` column (arm, sex, age band) or group endpoint; closes the attribute-filter gap in ADR-021. | `⚠️ Draft` | `🚩 Todo` |
| ST-04 | **Study timeline** (ADR-039 §1): one versioned timeline per project (day 0, time zone, periods with excluded windows, scheduled and unscheduled visits, events with type filters, daily window, arms); the wear protocol is referenced, not copied; edited by project Admins; audited (`study.timeline.save`). | `⚠️ Draft` | `🚩 Todo` |
| ST-05 | **Timeline from REDCap** (ADR-039 §3): read REDCap arms, events (`day_offset`, window) and form–event mapping to draft a timeline the Admin reviews; map a day-0 field, event instruments and visit fields; identifiers still refused. | `⚠️ Draft` | `🚩 Todo` |
| ST-06 | **Per-subject periods and events, and the subject timeline view** (ADR-039 §4, §6): platform-built `subject_periods` and `subject_events` with provenance; one row per subject with periods, visits (out of window marked), events and device coverage; per-subject hour × study-day heat map. | `⚠️ Draft` | `🚩 Todo` |
| ST-07 | **Declared endpoints** (ADR-039 §5): signal summary (daily window, per-day or per-hour statistic, threshold hours, minimum valid days), change between periods, event count with cap, visit value, adherence, and group endpoints (thresholds, quantiles, code lists); compiled to SQL on the ADR-023 engine into `endpoint_values` with provenance; audited. | `⚠️ Draft` | `🚩 Todo` |
| ST-08 | **Endpoints by group** (ADR-039 §6): n, missing, mean, SD, median, IQR by group; endpoint-vs-endpoint scatter with Spearman ρ; a fixed test list (Shapiro–Wilk, Levene, t, Wilcoxon–Mann–Whitney, Spearman, Fisher) tested against SciPy and labelled exploratory; CSV export; REDCap write-back through RW-01. | `⚠️ Draft` | `🚩 Todo` |
| ST-09 | **Agent tools for studies** (ADR-039 §8): `get_study_timeline`, `get_endpoint_summary` (aggregates only, counts under 5 as "<5"), `propose_study_timeline`, `propose_endpoint`; `ts_*` tools accept a period or study-day range. | `⚠️ Draft` | `🚩 Todo` |
| ST-10 | **Lock and blinding** (ADR-039 §7): lock a timeline version with its endpoints (hash, audited); later versions marked *after lock*; `see_arms` capability masks arms everywhere, the agent included; audited unblinding; data freeze of `endpoint_values`. | `⚠️ Draft` | `🚩 Todo` |
| ST-11 | **Repeating anchors and time to event** (ADR-039 Open): periods repeated per chemotherapy cycle or other repeated event; time to first event censored at period end, with Kaplan–Meier through a report. | `⚠️ Draft` | `🚩 Todo` |
| ST-12 | **Reference study fixture** (ADR-039 Consequences): a synthetic ATOM-HP-shaped sample (subjects, hourly heart rate, steps and energy, daily weight, two visits with three ECOG ratings, encounter events) and an acceptance test that reproduces the paper's analyses on it. No real participant data. | `⚠️ Draft` | `🚩 Todo` |
| ST-13 | **Device assignments** (ADR-039 §2a): optional `device_assignments` (device, subject, from, to) for reused or replaced devices, edited in a grid or by CSV template with preview (overlaps, unassigned data, subjects with no device); every analysis attributes samples to the subject assigned at the time through a platform view; imported signals not rewritten; unassigned data left out and counted. | `⚠️ Draft` | `🚩 Todo` |
| ST-14 | **Inclusion and analysis sets** (ADR-039 §2b): roster columns `included` and `exclusion_reason`; named analysis sets (e.g. all enrolled, per protocol) as filters on roster columns; charts, comparison and endpoints show the set used and report exclusions with reasons. | `⚠️ Draft` | `🚩 Todo` |
| ST-15 | **Visits and events from CSV** (ADR-039 §2c): template download (`id`, `event`, `date`, optional `type` and values) pre-filled with roster ids, previewed upload, saved as a dated `events` signal usable as a timeline event or visit source like a REDCap instrument; not replaced by a REDCap sync unless the Admin chooses. | `⚠️ Draft` | `🚩 Todo` |
| ST-16 | **REDCap and local roster columns together** (ADR-039 §2, amends ADR-033 §4): each roster column records its source; a REDCap sync replaces only REDCap columns and keeps local ones matched on subject id; subjects dropped by REDCap are flagged and the sync asks before removing them; name clashes resolved by the Admin before the sync. | `⚠️ Draft` | `🚩 Todo` |
| ST-17 | **Column dictionary** (ADR-039 §2d, amends ADR-033 §2): per column of the roster, device assignments, events and other study tables: label, type, unit, choices (code → label), identifier flag and source, stored in the table mapping; downloaded and uploaded on the manual path as a REDCap-format data dictionary CSV pre-filled for the fixed columns; the REDCap sync keeps REDCap labels, choices and units; labels shown in charts, tables and the subject timeline, uploads checked against types and choices, the agent reads the dictionary not values; every export ships a codebook; optional; audited (`dictionary.save`). | `⚠️ Draft` | `🚩 Todo` |

---

## 11. ML Model Capabilities

The W4H Toolkit supports applying, retraining, and extending pre-built ML models on a team's own data. Built-in models include GeoMTS-based frameworks (BysGNN, NeuroGNN, WaveGNN, Motif analysis).

> **MVP scope (M4):** one worked example, not a model platform. A **resting heart-rate anomaly detector** ([`w4h-hr-anomaly`](https://github.com/USC-InfoLab/w4h-hr-anomaly), notebook + CLI) is applied to a project dataset, writes its scores as a new derived table, and is drawn by the Analytics tab. It is split into an **adapter** (reads the dataset's GeoMTS mapping and the series API, reduces heart rate to a daily resting value) and a **model** (per-subject robust z-score plus an Isolation Forest that sees only a standard daily table), so it applies to any dataset with a mapped `heart_rate` signal. No shipped weights, no labels. Research/demo only, not a diagnostic. Retraining, tracking, extending, sharing models, a model picker and pretrained neural networks are **post-MVP**; GeoMTS graph models (BysGNN and similar) are not part of M4.

| # | Capability | Requirement | Req Status | Impl Status |
|---|-----------|-------------|------------|-------------|
| M-01 | **Apply model** | Run a model against a project's dataset and view predictions/outputs. MVP: the example resting-HR anomaly detector (`w4h-hr-anomaly`); fit per subject on that subject's own days, so there are no pre-trained weights. | `✅ Stable` | `🔁 In review` — verified against a live API on the `w4h-sample` database: the CLI read the Fitbit sample's heart rate through the series API and scored 144 subject-days (74 scored, 3 flagged, all one subject); matches the offline run on the CSV. 6 offline tests pass. Not yet exercised from the app UI; only 2 of the sample's 5 subjects have enough days to score |
| M-02 | **Apply model** | Model outputs stored as a derived dataset (additive; original preserved). | `✅ Stable` | `✅ Done` — checked live: `--write-back` created a new `fitbit_hr_anomaly` table (144 rows, mapped as signal `hr_anomaly`, drawable through the series API) and the source `heart_rate` table was left intact. No lineage record of the derived table (D-05) |
| M-03 | **Retrain model** | Fine-tune an existing model with a team's own labeled data. | `✅ Stable` | `🚩 Todo` — **post-MVP** |
| M-04 | **Retrain model** | Track retraining runs: parameters, dataset version, performance metrics. | `✅ Stable` | `🚩 Todo` — **post-MVP** |
| M-05 | **Extend model** | Define a new model variant based on an existing architecture with custom hyperparameters. | `✅ Stable` | `🚩 Todo` — **post-MVP** |
| M-06 | **Extend model** | Share a trained model with another team (with permission). | `⚠️ Draft` | `🚩 Todo` — **post-MVP** |
| M-07 | **All** | Model execution runs in a notebook environment (Jupyter/VS Code). | `✅ Stable` | `🔁 In review` |
| M-08 | **All** | Model runs logged in the audit trail with user, model version, and dataset reference. MVP: the write-back's existing `dataset.import.csv` row (user, dataset, signal). | `✅ Stable` | `🚧 In progress` — the row exists; it does not record the contribution version, and a preview run (no write-back) is not audited as a model run |
| M-09 | **Example in the catalog and the dashboard** | The example is catalogued (D-14) as `notebook` + `cli`, and its output is drawn in the Analytics tab from the manifest's `display:` block (ADR-029 §4): resting HR per subject against its baseline, plus a table of flagged days. | `✅ Stable` | `🚧 In progress` — catalog row `w4h-hr-anomaly` seeded in `w4h-api/data/schema.sql` and shown as `published` (not `runnable`: it is a notebook/CLI client, not a `run.sh` importer); the app does not yet draw its `display:` block (A-12) |

---

## 12. Documentation System

### 12.1 Platform Documentation (External Repository)

Platform Help docs are global (not project-owned). Managed by Super admin; synced with `w4h-docs`.

**Editing:** Platform Help is edited only in the `w4h-docs` repo and imported into the app; there is no in-app Help editor ([ADR-030](ADR-030-project-report-drafts-rich-text.md)). Project pages get a rich-text editor (§12.2).

| # | Requirement | Req Status | Impl Status |
|---|-------------|------------|-------------|
| Doc-01 | Documentation is maintained as Markdown files in an external git repository (`w4h-docs`). | `✅ Stable` | `✅ Done` |
| Doc-02 | Admin UI provides a path to **pull and update docs** from the external repository / source path. | `✅ Stable` | `✅ Done` |
| Doc-03 | Admin UI provides a path to **export** docs (Markdown zip) for publish / round-trip with the repository. | `✅ Stable` | `✅ Done` |
| Doc-04 | Docs rendered in the app are fetched from the database (previously synced from the repo). | `✅ Stable` | `✅ Done` |
| Doc-05 | **Retired** ([ADR-030](ADR-030-project-report-drafts-rich-text.md)): no in-app editor for platform Help; edit in `w4h-docs`. | `❌ Retired` | `✅ Done` — Help has no Edit / Delete / New; Super admin **Refresh Docs** still imports from the repo. |
| Doc-06 | Documentation supports embedded code examples, GeoMTS schema snippets, and mermaid diagrams. | `✅ Stable` | `✅ Done` |
| Doc-07 | Platform docs support import from path and export to zip for source-controlled management with an external repository. | `✅ Stable` | `✅ Done` |

### 12.2 Project Documentation Pages (Project-Scoped)

Project pages are **not** platform docs. They use a **separate database table** (not `w4h.docs`, and not a join that only links platform slugs). Each page belongs to exactly one project and never appears in the global Help / platform docs tree.

Hierarchy matches platform docs **within the project**: page types/groupings, sort order, sidebar navigation, TOC — scoped so one project’s structure cannot leak into another. Pages are also where a team **drafts research reports**: a rich-text editor, HTML as the stored format, Markdown export ([ADR-030](ADR-030-project-report-drafts-rich-text.md); built). Embedded notebook plots and slides follow the EmbracePlus analytics work.

| # | Requirement | Req Status | Impl Status |
|---|-------------|------------|-------------|
| Doc-08 | Project documentation pages are stored in a dedicated table separate from platform `docs`; each row has a `project_id` and is owned by that project only. | `✅ Stable` | `✅ Done` |
| Doc-09 | Within a project, pages support the same hierarchy functionality as platform docs: **categories** (free-form per project — defaults Report, Guide, Workflow, Reference; create from the picker, rename or merge with `PATCH /projects/:id/page-categories`; filter chips with counts), sort order, sidebar nav, slug/title, TOC. Editing is full width without the page list. (The editor is Doc-19.) | `✅ Stable` | `🚧 In progress` |
| Doc-10 | Project pages may include protocol descriptions, data dictionaries, analysis notes, and similar project materials. | `✅ Stable` | `🚩 Todo` |
| Doc-11 | **Default access from project membership:** any project member can **read, create, edit, reorder, and delete** project documentation pages from the project workspace (no Admin UI required). Super admin can manage pages for any project. | `✅ Stable` | `✅ Done` |
| Doc-12 | **ACL:** Project ACL rules must support `resource_type = doc` with `view` / `edit` (and optional `resource_key` for a specific page). Defaults from Doc-11 apply when no ACL rule matches; explicit allow/deny rules may further restrict or grant access on a locked page. | `✅ Stable` | `🚧 In progress` |
| Doc-13 | Project `owner` (and Super admin) can **export** and **import** that project’s documentation as a Markdown archive (converted from the stored HTML, Doc-20) so teams can version docs outside the platform (analogous to Doc-02/Doc-03, but project-scoped — not the global `w4h-docs` repo). | `✅ Stable` | `🚩 Todo` |
| Doc-14 | Project pages do not appear in platform Help documentation; navigation and APIs are always filtered by `project_id`. | `✅ Stable` | `✅ Done` |
| Doc-15 | Project Docs may link to platform documentation pages. | `⚠️ Draft` | `🚩 Todo` |
| Doc-16 | Retire the current `project_docs` “link platform `docs.slug` to project” model for storing project page content; replace with the dedicated project-pages table (Doc-08). | `✅ Stable` | `🚩 Todo` |
| Doc-17 | **Study metric (platform):** documentation completeness / documentation-assisted task success for **platform Help** (surveys + timed tasks). Distinct from project pages. | `✅ Stable` | `🚩 Todo` |
| Doc-18 | **Study metric (project):** share of pilot projects with ≥1 project doc page; task success locating trial materials (protocol notes, data dictionaries) via **project pages**. | `✅ Stable` | `🚩 Todo` |
| Doc-19 | Project pages use a **rich-text (WYSIWYG) editor** for drafting research reports. **HTML** is the stored format, sanitized on save and render. Existing Markdown pages are converted once; mermaid stays a source-preserving block. ([ADR-030](ADR-030-project-report-drafts-rich-text.md)) | `✅ Stable` | `✅ Done` — `RichDocEditor.vue` (Tiptap, xnn-app toolbar); API sanitizes on save and read (`lib/utils/page-html.js`); `project_pages.body_format`. Verified on `w4h-sample` in a browser: toolbar edits, table, mermaid, unsafe HTML removed, an older Markdown page opens and renders. Images by URL only. |
| Doc-20 | Any project page (and the whole project, Doc-13) **exports to Markdown**. Lossy: embedded figures become an image plus link; anything else Markdown cannot express stays inline HTML. ([ADR-030](ADR-030-project-report-drafts-rich-text.md)) | `✅ Stable` | `✅ Done` — per page: **Download .md** (Turndown copy saved with each page; GFM tables, fenced mermaid). Verified on `w4h-sample`. The whole-project archive is Doc-13. |
| Doc-21 | A report page can embed **notebook plots** from published reports ([ADR-029](ADR-029-visualization-component-and-reports.md) tier 2) and PNG exports of in-app charts (tier 1). Aggregates only, never raw rows. | `✅ Stable` | `🚩 Todo` |
| Doc-22 | **Idea:** generate a slide presentation from a report, one `##` section per slide, through the Markdown export (e.g. Marp, reveal.js) or an HTML deck. Decide when a pilot team asks. | `⚠️ Draft` | `🚩 Todo` |
| Doc-23 | **Later:** round trip for **contributed docs** — export a page written outside the core team as Markdown and open a pull request on `w4h-docs` so it can become Help. Out of scope until there is demand. | `⚠️ Draft` | `🚩 Todo` |

### 12.3 Feedback and community channels

| # | Requirement | Req Status | Impl Status |
|---|-------------|------------|-------------|
| UX-01 | Authenticated **app-shell** users can **Report an issue** from the account dropdown; the form emails `HELP_EMAIL` (fallback: SMTP from). No PHI in reports. Not shown in Platform Admin (Super admin receives these). | `✅ Stable` | `✅ Done` |
| UX-02 | Account dropdown **About** modal: product name, SC CTSI funding, PIs, app version, links to Help docs and public GitHub documentation / Issues. Not a routed page. | `✅ Stable` | `✅ Done` |
| UX-03 | Help / FAQ documents that technical contributors may use **GitHub Issues** on the public docs repository; clinical users should prefer in-app Report an issue. Never post PHI to GitHub. | `✅ Stable` | `✅ Done` |

---

## 13. AI Assistant Features

See [ADR-014](ADR-014-ai-assistant-claude.md) (**Accepted**) for **PHI-safe AI chat**: provider, team vs platform keys, Cursor-like UX, and PHI egress filter. **Post-MVP** agent tools and multi-provider LLM: [ADR-025](ADR-025-phi-safe-agent-tools.md), [ADR-026](ADR-026-multi-provider-llm.md), §13.4 below. The MVP agent proof of concept is the **data readiness check** (AI-21, ADR-025 §8), which needs no tool loop.

### 13.1 Chat AI Helper (substrate) — PHI-safe AI chat

| # | Requirement | Req Status | Impl Status |
|---|-------------|------------|-------------|
| AI-01 | Embedded **PHI-safe AI chat** accessible from any authenticated page (app shell and Platform Admin). Cursor-like docked panel; optional open-in-tab. | `✅ Stable` | `🚧 In progress` |
| AI-01a | Multi-chat per user: create threads, rename, pin, delete, resume history; streaming replies with Stop (a stopped answer is saved and counted toward quota). | `✅ Stable` | `🔁 In review` |
| AI-01b | Chat history stored server-side, scoped to the owning user (no shared threads in MVP). | `✅ Stable` | `✅ Done` |
| AI-02 | Context-aware: shell (admin vs app), route, user role, active team / project / dataset metadata. | `✅ Stable` | `✅ Done` |
| AI-02a | Visible **context pills** for page, project, Help page and contribution (removable before send; shell, role and team always sent); docs-aware when viewing Help or project pages; domain primer (GeoMTS / trials). | `✅ Stable` | `✅ Done` |
| AI-02b | **Claude** via server-side proxy. **Team Claude API key** configured by Team admin (team pays). Optional **platform Claude key** for Super admin Platform Admin use only. | `✅ Stable` | `✅ Done` |
| AI-02c | One assistant for all topics (using W4H · importing · IRB · analysis) with no mode picker; the topic is inferred from the question (AI-05…AI-08 attach here; AI-09…AI-12 later). | `⚠️ Draft` | `🚧 In progress` |
| AI-03 | Answers questions about platform features, schemas, and workflows; cites Help / project doc slugs when grounded. | `✅ Stable` | `🚧 In progress` |
| AI-04 | Can generate notebook code snippets for common data tasks (filtering, plotting, aggregation) without pasting raw PHI rows. | `✅ Stable` | `🚧 In progress` |
| AI-13 | **PHI-safe (always on):** egress filter **strict** — allowlist metadata + docs; block subject IDs, raw timeseries, query cells; no row-fetch tools into prompts. UI label: **PHI-safe AI chat**. Always on; no badge or toggle. | `✅ Stable` | `✅ Done` |
| AI-14 | **No relaxation:** no setting or role turns off the PHI filter, and clear identifiers cannot be sent. Unclear matches are shown to the user to edit or confirm, and the confirmation is audited (permissive mode removed 2026-11-28, ADR-014). | `✅ Stable` | `🔁 In review` |
| AI-15 | Blocked sends recorded as `ai.chat_blocked` in `usage_events`; successful turns as `ai.chat`. | `✅ Stable` | `✅ Done` |
| AI-16 | Rate/token budgets per team (and platform); Super admin may disable AI platform-wide. Empty state when no key for active context. | `✅ Stable` | `✅ Done` |

### 13.2 IRB Grant Assistant

Modes / guided flows on the §13.1 substrate (ADR-014) — not separate chat products.

| # | Requirement | Req Status | Impl Status |
|---|-------------|------------|-------------|
| AI-05 | AI assistant guides researchers through drafting IRB submission documents. | `✅ Stable` | `🚧 In progress` |
| AI-06 | Provides templates and guidance for wearable-specific IRB sections (data privacy, HIPAA considerations, device descriptions). | `✅ Stable` | `🚧 In progress` |
| AI-07 | Pre-populates IRB fields from project metadata (PI name, team, dataset types, IRB protocol ID). | `✅ Stable` | `🚧 In progress` |
| AI-08 | Generates a draft Data Management Plan (DMP) based on the project's dataset configuration. | `✅ Stable` | `🚧 In progress` |

### 13.3 Research AI Tools

| # | Requirement | Req Status | Impl Status |
|---|-------------|------------|-------------|
| AI-09 | **Sample size calculator**: compute required sample sizes for wearable-based clinical studies. | `✅ Stable` | `🚩 Todo` |
| AI-10 | **Study design advisor**: recommends statistical methods and study designs for a given wearable data type and clinical question, including trial/protocol design guidance. | `✅ Stable` | `🚩 Todo` |
| AI-11 | **Literature assistant**: surfaces relevant published research based on clinical domain, device type, and target outcome. | `✅ Stable` | `🚩 Todo` |
| AI-12 | **Endpoint-to-device advisor**: given a target clinical endpoint, recommends candidate wearable devices and data streams needed to capture it. | `✅ Stable` | `🚩 Todo` |
| AI-21 | **Data readiness check (agent proof of concept)**: on a project dataset, a deterministic PHI-safe readiness profile (`GET /datasets/:id/readiness`: signals and GeoMTS roles, subjects, participant-days, date range, cadence, cohort wear compliance, METs, summary freshness, IRB status, provenance gap) with ok/warn/gap/not-assessable checks and fix links; optional Analytics-mode narration for the user's question; save to a project report draft. Cohort-level only (no per-subject rows, counts <5 suppressed). Single-turn — no agent tool loop. See [ADR-025 §8](ADR-025-phi-safe-agent-tools.md). | `⚠️ Draft` | `🚩 Todo` |

### 13.4 Post-MVP AI enhancements

Explicitly **outside MVP §13.1** delivery. Do not block or redefine AI-01…AI-16, D-35, or AI-05…AI-08. See [agentic-ai-roadmap.md](agentic-ai-roadmap.md) for implementation phasing.

| # | Requirement | Req Status | Impl Status |
|---|-------------|------------|-------------|
| AI-17 | **Multi-provider LLM**: provider adapter beyond Claude (OpenAI, OpenAI-compatible / TRE `base_url`); platform and team settings; server-side model allowlist. MVP remains Claude-only ([AI-02b](#131-chat-ai-helper-substrate--phi-safe-ai-chat)). | `⚠️ Draft` | `🚩 Todo` |
| AI-18 | **Agent tool loop (read-only)** ([ADR-034](ADR-034-agentic-ai-sql-agent.md)): server-orchestrated multi-step calls with PHI-safe metadata tools (Help docs, contributions catalog, dataset signals/summary). No row fetch. | `✅ Stable` | `🔁 In review` — `lib/ai/agent.js` + `lib/ai/tools.js` on `luciano/docker-pilot-install`, in `POST /ai/chat` (app shell; off with `W4H_AI_AGENT=0`). API checked against a scratch Postgres with a scripted fake model (17 agent checks: steps, tables to the user only, identifier-like tool output withheld, refused SQL as tool errors, step limit, non-members get no project tools, streaming events). Chat UI (`ChatAgentTurn.vue`) not yet built or exercised |
| AI-19 | **Agent confirmed actions**: deferred mutations (navigation, SQL contribution run, cohort preview, ingest mapping save) require explicit UI confirm + audit. | `✅ Stable` | `🔁 In review` — propose tools for add analysis, run SQL analysis, save page, save signal and links; cards confirm through the normal endpoints, which audit. Checked: nothing runs before confirm. Cohort preview and ingest-mapping actions not yet |
| AI-20 | **Per-conversation model override** from admin allowlist (optional). | `⚠️ Draft` | `🔁 In review` — composer model + effort from `GET /ai/status` (`models` from Anthropic `/v1/models` for the active key, cached 1h; `efforts` from the Messages API). `POST /ai/chat` `model` / `effort` must be in those lists. Effort is sent as `output_config.effort`. Stored in the browser, not on the conversation row |
| AI-22 | **AI-drafted contributions**: the agent drafts any catalog kind privately on the team (SQL, CLI, notebook files, script, dataset, Postgres extension, activPAL importer); **submit** still means zip → GitHub → Super admin. Never auto-catalogued; AI-generated `run.sh` is never executed. See [ADR-025 §6](ADR-025-phi-safe-agent-tools.md) and [ADR-037](ADR-037-team-sql-modules.md). | `✅ Stable` | `🔁 In review` — `start_contribution` + `start_activpal_importer`; team store any kind; SQL preview only; zip. Not auto-catalogued, no GitHub OAuth, no run.sh |
| AI-23 | **SQL agent on a scoped database role** ([ADR-034](ADR-034-agentic-ai-sql-agent.md) §5): user- or AI-written `SELECT` runs as a per-project read-only role that can read only the project's linked datasets, in a read-only transaction with time and row limits; result table to the user, schema and counts to the model; audited. Replaces "no free SQL" with "no SQL with the API's privileges". | `✅ Stable` | `🔁 In review` — `lib/sql-scope.js`, `run_query` and **Ask in SQL** (`POST /projects/:id/queries`, opt-in `builtin:sql` card). 19 checks on a real Postgres: other datasets and `w4h.*` denied by the role, time and row limits, unlink revokes. UI not yet exercised |
| AI-24 | **Save a query result as a derived signal** (ADR-034 §6): re-run as the scoped role, written by W4H into `derived_<name>` with GeoMTS roles and provenance (SQL, sources, author, AI or not); never overwrites imported signals; ingest rights, confirm and audit. | `✅ Stable` | `🔁 In review` — `lib/derived-signals.js`, `POST /projects/:id/queries/:qid/save-signal`. 18 checks: viewers refused, all rows saved past the display limit, GeoMTS roles and provenance stored, imported signals protected, re-save replaces, audited. Dataset view does not badge derived signals yet (API reports `derived`) |
| AI-25 | **Agent evaluations and answer provenance** (ADR-034 §8): golden questions plus ACL/PHI red-team cases in CI; each turn records tools, datasets, contribution versions and queries. | `✅ Stable` | `🚩 Todo` |
| AI-26 | **Time-series tools and charts in chat** ([ADR-034](ADR-034-agentic-ai-sql-agent.md) §5a): resample, align, coverage (wear proxy), rolling statistic and period comparison compiled from the GeoMTS mapping into scoped SQL; `show_chart` through the chart layer; results saveable as derived signals; times kept as recorded. | `✅ Stable` | `🔁 In review` — 27 checks on a scratch Postgres (values match direct SQL, refusals for unknown signals/columns and bad dates or intervals, no subject keys to the model, saved times unchanged with the API in another time zone). Chat chart UI (`ChatChart.vue`) not yet built or exercised |

---

## 14. Deployment

| # | Requirement | Req Status | Impl Status |
|---|-------------|------------|-------------|
| Dep-01 | **Standalone Docker** deployment: single-container or docker-compose without Spark. | `✅ Stable` | `✅ Done` — `w4h-docker` Compose runs `app`, `api` and a convenience Jupyter against an external PostgreSQL ([ADR-015](ADR-015-docker-deployment-packaging.md), [Docker Deployment](../guide/docker-deployment.md)). Builds from sibling repos; contributions cannot yet run inside the `api` container (D-31). |
| Dep-02 | **Spark-enabled Docker** deployment: scalable version with Apache Spark for large dataset processing. | `✅ Stable` | `🚧 In progress` — Spark assets already exist in the W4H dashboard preview (`w4h-dashboard-preview`: container with PySpark and Spark-based METs notebooks); not yet integrated into `w4h-docker` or the current API. |
| Dep-03 | Environment configured via `.env` file (DB credentials, API keys, ports, Google SMTP credentials). | `✅ Stable` | `✅ Done` — `w4h-api/.env.example`, `w4h-docker/.env.example`, and the first-run database wizard that saves credentials. |
| Dep-04 | Docker images published to a public registry (Docker Hub or GitHub Container Registry). | `✅ Stable` | `🚩 Todo` — planned as part of [ADR-031](ADR-031-builtin-database-install-mode.md): public multi-architecture Docker Hub images plus a published Compose artifact, pinned by digest for each release, so testers need no checkout, login or token. |
| Dep-05 | Setup documentation covers both deployment modes. | `✅ Stable` | `🚧 In progress` — the standalone mode is documented ([Docker Deployment](../guide/docker-deployment.md), Quick Start, `w4h-docker/README.md`); the Spark mode (Dep-02) is not. |
| Dep-06 | **Pilot package with built-in database** ([ADR-031](ADR-031-builtin-database-install-mode.md)): a separate Compose package always runs **PostgreSQL 18** with `fft_approximate` as a `db` service (named volume, no published port, fixed project name `w4h`), with secrets generated on the machine before first start and kept in a volume. It bundles every `runnable` contribution. There is no database choice in the wizard; external PostgreSQL stays the separate ADR-015 deployment. | `⚠️ Draft` | `🔁 In review` — `docker-compose.pilot.yml` with `setup`, `db` (PostgreSQL 18 + `fft_approximate`, no published port), `backup` and `api`/`app` on branch `luciano/docker-pilot-install`; kit `.env` carries the mail relay, `TELEMETRY_TO` and `HELP_EMAIL`. Not yet run end to end on a clean Mac and Windows computer |
| Dep-07 | **One-command install and update** for people with no Docker knowledge: the same `docker compose -f oci://…` command does both, optionally behind a double-click wrapper. Updates keep the secrets, back up with `pg_dump`, run a PostgreSQL major upgrade when needed, apply tracked migrations, and stop before the new API starts if any step fails. No in-app Update button. | `⚠️ Draft` | `🚧 In progress` — install and update are the same `docker compose -f docker-compose.pilot.yml up -d --wait`, backup before the API starts and stop on failure are in the Compose file; the `oci://` published artifact (needs Dep-04), the PostgreSQL major-upgrade path and double-click wrappers are not done |
| Dep-08 | **First-person bootstrap** on pilot installs (amends [ADR-028](ADR-028-platform-access-requests.md)): the first screen takes name, email and password and creates the person's account as install owner, their team with them as Admin, and a Super admin with a random per-install password. The install owner can download the **recovery record** (Super admin and database credentials) any time from **Profile → Recovery record** after re-entering their password, or set a new Super admin password. Audited as `platform.bootstrap.single_user`, `install.credentials.reveal` and `install.credentials.reset_super_admin`. | `⚠️ Draft` | `🔁 In review` — built; reveal and reset checked on a scratch DB (12 checks); first-run not yet run on a real install |
| Dep-09 | **Install as an app** (PWA): the app ships a web app manifest (`manifest.webmanifest`: name, standalone window, `#630000` theme, 192/512 and maskable icons, shortcuts to Projects, Contributions and Help), so Chrome and Edge offer **Install** and Safari **Add to Dock**. **No service worker**: nothing, and in particular no API or participant data, is cached offline. Works on the pilot's `127.0.0.1`; shared installs need HTTPS. | `✅ Stable` | `🔁 In review` — manifest and icons in `w4h-app/public/`, linked from `index.html`; Chrome reports no installability errors on the dev server (DevTools `Page.getInstallabilityErrors`). Not yet installed from a pilot Docker build ([install guide](../guide/install-on-your-computer.md#open-w4h-like-an-app)) |
| Dep-10 | **What's New once per release**: the What's New pop-up opens after each new version, even for people who chose **Don't show again** for the previous one. The dismissal is stored per browser (`localStorage` `w4h.whatsNewSeenVersion`, the app version), like VS Code release notes; edits to What's New within a release do not reopen it. | `✅ Stable` | `✅ Done` — `WhatsNewModal.vue` compares the stored version with the app version (`package.json` / `VITE_VERSION`). Exercised in a browser on `w4h-sample`: shown on first visit, hidden after **Don't show again** and reload, shown again for an older stored version and in a second browser |

---

## 15. Admin & Operator UI

**Platform Admin shell (`W4H Toolkit Admin`) is Super admin only** (v0.9). Super admins **always** use this shell after login — there is no “Exit to app” / Admin UI toggle. Team admins manage trials from the **app shell** (`W4H Toolkit`) and never enter Platform Admin.

### 15.1 Home surfaces

| Home | Who | Purpose | Req Status | Impl Status |
|------|-----|---------|------------|-------------|
| `/admin/home` | Super admin | **Platform ops home:** setup checklist (when needed); KPIs (teams, users by status, projects, datasets, active shares); platform health (SMTP, DB, audit-write OK); thin usage snapshot (API calls / active keys); **attention strip** (failed logins, break-glass, **access requests pending**, **datasets without team**, **teams without Team admin**, **last successful backup / backup reminder**); link to **HIPAA compliance checklist** doc; deep links to **Access**, **Contributions**, `/admin/audit-log`, `/admin/usage`, **Settings** — not trial team/user/project/dataset admin. Full log tables live on dedicated pages — not on home. | `✅ Stable` | `🚧 In progress` |
| App `/home` (Team admin) | Team admin | **Team operator home:** team-scoped summary (members, projects, datasets, inbound/outbound shares); **IRB access reports** entry (H-09a); **getting-started cards — pilot core 1. create a project, 2. load data, 3. analyze and document** (create team only when none exists; invite people optional later; dismissible; same order in the Admin guide); deep links to team-scoped management (projects, users, datasets, teams). | `✅ Stable` | `🚧 In progress` |
| Project workspace | Project `owner` | Generate **project-scoped IRB access report** (H-09b). No raw audit browse. | `✅ Stable` | `🚩 Todo` |

### 15.2 Pages

| Page | Req Status | Impl Status | Notes |
|------|------------|-------------|-------|
| `/admin/home` | `✅ Stable` | `✅ Done` | Super admin KPIs + usage/compliance snapshots + attention strip via `GET /config/admin-home` (§15.1, H-12/H-12a) |
| `/admin/teams` | `✅ Stable` | `✅ Done` | List teams — **Team admin** (app shell) only; Super admin uses Platform Admin home KPIs, not team CRUD |
| `/team/new` | `✅ Stable` | `🔁 In review` | App shell. *Create your team* on an approved Admin's first sign-in; *New team* in the account menu afterwards (T-15). There is no Super admin "Add Team" page. |
| `/request-access` (public) | `✅ Stable` | `🔁 In review` | Guest form linked from the login screen (T-16, T-19, T-20); `/request-access/verify` confirms the emailed link. Writes an `access_requests` row via `POST /access-requests`. |
| `/admin/access-requests` | `✅ Stable` | `🔁 In review` | Super admin queue with badge in the menu; **Approve** (Admin invitation sent to the verified address), **Decline**, **Mark spam**; home attention strip shows the pending count (T-17, T-18). |
| `/admin/teams/:id/edit` | `✅ Stable` | `🔁 In review` | Edit team + members — **Team admin** only; Super admin does not staff teams |
| `/admin/datasets` | `✅ Stable` | `🚧 In progress` | Mine / Others / Shared filters; Discoverable; shares entry |
| `/admin/datasets/shares` | `✅ Stable` | `🚧 In progress` | Inbound/outbound share agreements; revoke |
| `/admin/datasets/:id/ingest` | `✅ Stable` | `🚩 Todo` | Ingestion UI (CSV, JSON, REDCap); ingest assistant [ADR-024](ADR-024-ingest-assistant.md) |
| `/admin/projects` | `✅ Stable` | `✅ Done` | Owning team column |
| `/admin/projects/:id/edit` | `✅ Stable` | `✅ Done` | Catalog/metadata; project pages on workspace (§12.2) |
| `/admin/users` | `✅ Stable` | `✅ Done` | Team column + filter; status badge for invited/discontinued |
| `/admin/users/add` | `✅ Stable` | `✅ Done` | Invite by email; activation link (no password in email); resend/revoke on edit |
| `/admin/users/:id` | `✅ Stable` | `🔁 In review` | Discontinue/resume done; API key list / status history still thin |
| `/admin/usage` | `✅ Stable` | `🚧 In progress` | Menu **Usage**. Adoption includes UI (logins, sessions, page views) vs API unique users (D-19e). Latency/error for `api.request`. Still open: Team admin scoped view, CSV export, richer workflow/usability (D-19b–d). Admin home stays thin — does not duplicate this breakdown. |
| `/admin/audit-log` | `✅ Stable` | `✅ Done` | Super admin filterable viewer + CSV export (`GET /config/audit-log`); view/export audited; Team admin scoped view still open (H-11) |
| Team IRB reports UI | `✅ Stable` | `🚩 Todo` | Team admin home / team page — generate H-09 reports (not Platform Admin) |
| Project IRB report UI | `✅ Stable` | `🚩 Todo` | Project workspace — owner-only project-scoped report (H-09b) |

---

## 16. Out of Scope for MVP

| Feature | Rationale |
|---------|-----------|
| Row-Level Security (RLS) in PostgreSQL | Application-layer scoping sufficient for MVP; RLS is a post-MVP hardening step. |
| Derived-data lineage when a dataset is unlinked | Collaboration is the project; unlink revokes the link only ([ADR-027](ADR-027-cross-org-project-collaboration.md)); lineage waits on D-05 / M-02. |
| De-identification pipelines | Planned for post-MVP; raw data sharing relies on IRB-approved agreements. |
| FHIR API endpoints | Interoperability with FHIR is planned post-MVP. |
| Mobile application | Web platform only for MVP. |
| Multi-provider / branded email invitations | MVP ships a basic Google-SMTP-only invite flow (see U-13–U-16); custom templating and alternate providers are post-MVP. |
| White-label / multi-brand UI themes | MVP ships one USC Cardinal+Gold brand via CSS tokens + Super admin UI kit (`/admin/style-guide`). Bootswatch-style theme packs deferred — see [ADR-013](ADR-013-brand-theming-white-label.md). |
| Hard user deletion / GDPR-style erasure | MVP only supports discontinue/resume; permanent erasure workflows are post-MVP. |
| Community / outreach metrics on Usage page | GitHub stars/forks, workshop attendance stay external (M9); do not clutter `/admin/usage`. |
| Wearable-augmented vs standard-of-care outcome deltas on Usage page | Protocol Wearable Value Quantification belongs in pilot analysis notebooks / reports, not admin KPIs. |
| Device wear compliance and MET cohort stats on Usage page | Wear/MET **cohort summaries** belong on the project **Analytics** tab (A-01a, A-04a–c); detailed protocol reports in Contributions (A-04). Not admin Usage KPIs. |
| **Agentic AI tool loop** (multi-step LLM tools, autonomous actions) | MVP ships **single-turn** PHI-safe chat ([ADR-014](ADR-014-ai-assistant-claude.md), AI-01…AI-04). Bounded agent orchestration is post-MVP ([ADR-025](ADR-025-phi-safe-agent-tools.md), AI-18…AI-19). Ingest assistant (D-35) is app-orchestrated, not an LLM filesystem tool. |
| **Multi-provider LLM** (OpenAI, Azure, on-prem gateways) | MVP ships **Claude** via server proxy (AI-02b ✅ Done). Other providers post-MVP ([ADR-026](ADR-026-multi-provider-llm.md), AI-17). |

---

## 17. Delivery Timeline

| # | Milestone | Deliverable | Proposal target | Target | Status | Progress |
|---|-----------|-------------|-----------------|--------|--------|----------|
| M1 | Core Platform Foundation | Requirements, system architecture, authentication, user management, team management (multi-tenancy), project management, dataset management, RBAC, and core database schema | May 2026 | July 2026 | `🚧 In progress` | 92% |
| M2 | Documentation system and data acquisition modules | Platform Help in git; project pages with a rich-text editor (WYSIWYG, as proposed) and Markdown export; CSV/JSON/database ingestion | July 2026 | July 2026 | `🚧 In progress` | 83% |
| M3 | Analysis and visualization components | **Basic cohort dashboards** (A-01a, A-04a–c, A-07), **dataset overview stats** (A-08) and the **approximate-queries** analysis (A-09), a **generic visualization component** for any wearable or clinical data (A-10, A-11) with published notebook **reports** for edge cases (A-12), + wear/MET **Contributions** (A-04); extend Fitbit sample; full chart library (A-02–A-03, A-05–A-06) later in M3; proposal: reusable analytics and plotting library — [analytics-contributions.md](analytics-contributions.md) | August 2026 | September 2026 | `🚧 In progress` | 76% |
| M4 | Modeling components and dashboard integration | **One example model contribution** — a per-subject resting heart-rate anomaly detector applied to a project dataset and shown in the dashboard (M-01, M-02, M-07–M-09); retrain/extend/share are post-MVP (proposal: plug-and-play dashboard with model interface) | September 2026 | September 2026 | `🚧 In progress` | 76% |
| M5 | Docker deployment, standalone version | Containerized release without Spark support, with a **built-in database** option for single-computer pilots (ADR-031) | October 2026 | October 2026 | `🚧 In progress` | 74% |
| M6 | Docker deployment, Spark-enabled version | Scalable deployment with Spark support | November 2026 | November 2026 | `🚧 In progress` | 50% |
| M7 | Interoperability and compliance testing | REDCap integration; HIPAA/FHIR checks | December 2026 | December 2026 | `🚧 In progress` | 40% |
| M8 | Pilot evaluation with trial researchers ([plan](sc-ctsi-pilot-plan.md), [facilitator guide](sc-ctsi-pilot-facilitator-guide.md)) | Usability and workflow feedback; descriptive metrics exported from `/admin/usage` (adoption, latency/reliability, task-completion / knowledge-transfer) aligned with protocol Study Assessments | January 2027 | January 2027 | `🚧 In progress` | 10% |
| M9 | Community launch and dissemination | Open-source governance, documentation, tutorials, and public release | March 2027 | March 2027 | `🚧 In progress` | 10% |

> **Proposal target** is the originally planned completion month; **Target** is the current plan. As of **October 4, 2026**, M1 (July), M2 (July), M3 and M4 (September) are **past their target** and still open — their remaining gaps are listed below.
>
> **How Progress is computed (v0.36):** from the requirement tables, not by hand. Each milestone takes the rows that make up its deliverable; `✅ Done` counts 100%, `🔁 In review` 90%, `🚧 In progress` 50%, `🚩 Todo` 0%, and the result is rounded. M8 and M9 are a judgement (no pilot has started; only supporting groundwork exists). A row's status is only as current as the last audit — v0.36 re-audited §2, §3, §4, §5, §6.1, §7 and §14 against the code.

**Basis and remaining gaps**

| # | Rows counted | What is done | What is left |
|---|---|---|---|
| M1 | §2, §3, §4, §5, §6.1, §7 (97 rows: 69 done, 21 in review, 3 in progress, 4 todo) | Roles and per-team RBAC, labs + teams (self-service), users and invites, projects, dataset access via project membership (ADR-027), dataset catalog, sharing, access requests | Dataset provenance and versioning (D-04, D-05), richer metadata and GeoMTS mapping (D-02, D-03), profile page showing teams and projects (U-07), teammates view (T-11), optional share-request path (S-09) |
| M2 | Doc-01–04, 06–09, 11, 12, 14, 19, 20; D-09, D-10, D-12, D-13, D-15 (18 rows: 12 done, 6 in progress) | **Platform Help system is complete**: Markdown docs in git, import into the app, export zip, mermaid, project-private pages, ACL. CSV ingest works through `csv-batch`, importers and the in-app **Run import…** | In-app file chooser (ingest assistant, D-35); in-app JSON import (D-10); per-run ingestion log and failures (D-15); project-page hierarchy and ACL polish (Doc-09, Doc-12); non-Admin ingest delegation (D-13, D-22) |
| M3 | §10 except A-16–A-18, which are agentic AI, and §10.1 (ST rows, post-MVP) (19 rows) | Cohort comparison (A-03), member access (A-07), the generic visualization component and series API (A-10, A-11), published reports (A-12), dataset overview stats (A-08), the **wear-compliance and METs cohort cards with refresh (A-01a, A-04a–c)**, the wear-compliance and approximate-queries repos catalogued (A-04, A-09), SQL analytics contributions (ADR-023) | Outlier detection (A-05); whole-dashboard PDF (A-06); the Analytics-tab stats card (A-01); the wear logic as a `kind: sql` manifest; the wear-compliance, approximate-queries and anomaly repos are **private and unreleased** (no tag, README not fetchable); most rows are built but still `🔁 In review` — not yet used on real study data |
| M4 | M-01, M-02, M-07, M-08, M-09 (5 rows; M-03–M-06 are post-MVP) | The example detector `w4h-hr-anomaly` is built and **verified against a live API**: adapter on the mapping and series API, per-subject z-score + Isolation Forest, CLI and notebook, write-back of a new table, catalog row seeded; notebook execution (M-07) in review | Exercise it from the app UI (M-01); record the contribution version in the audit row (M-08); draw its `display:` block in the Analytics tab (M-09) |
| M5 | Dep-01, Dep-03–Dep-10 (9 rows: 3 done, 3 in review, 2 in progress, 1 todo) | **Standalone Docker works**: `w4h-docker` Compose (app, api, convenience Jupyter) against an external PostgreSQL, `.env` configuration, first-run database wizard, deployment guide; What's New reopens once per release (Dep-10) | Published images (Dep-04); the **built-in database** pilot package, one-command install and update, and first-person bootstrap ([ADR-031](ADR-031-builtin-database-install-mode.md), Dep-06–Dep-08, [plan](builtin-install-implementation-plan.md)); install as an app checked only on the dev server (Dep-09); contributions cannot yet run inside the `api` container (D-31) |
| M6 | Dep-02 | PySpark container and Spark METs notebooks exist in the W4H dashboard preview | Integrate them with `w4h-docker` and the current API; Spark deployment docs |
| M7 | §8 + §9 (26 rows: 2 done, 7 in review, 4 in progress, 13 todo) | Audit log, role-scoped access, Super admin compliance snapshot and attention strip | REDCap on a real instance, scheduled syncs (R-04) and write-back (RW-01); retention, encryption and TLS statements (H-03, H-05, H-06); audit coverage of every PHI-changing endpoint (H-04); IRB access reports (H-09); CI compliance checks (H-08); de-identification for sharing (H-10) |
| M8 | Judgement | Instrumentation: Usage dashboard (D-19), report-an-issue, About, FAQ | The pilot itself; study metrics (D-19b–d, usage export D-19f, Doc-17, Doc-18); key TTL (D-20) |
| M9 | Judgement | Contributions catalog and publishing guide, version pinning, first-party packages | Open-source governance, tutorials, community self-publish, public release |

```mermaid
gantt
    title W4H Toolkit Delivery Timeline
    dateFormat YYYY-MM-DD
    axisFormat %b

    section 2026
    Core Platform Foundation         :active, m1, 2026-05-01, 2026-07-31
    Docs & Data Acquisition          :active, m2, 2026-07-01, 2026-07-31
    Analytics & Visualization        :active, m3, 2026-09-01, 2026-09-30
    Modeling & Dashboard             :active, m4, 2026-09-01, 2026-09-30
    Docker Standalone                :active, m5, 2026-10-01, 2026-10-31
    Docker + Spark                   :active, m6,     2026-11-01, 2026-11-30
    Interoperability                 :m7,     2026-12-01, 2026-12-31

    section 2027
    Pilot Evaluation                 :m8,     2027-01-01, 2027-02-28
    Community Launch                 :m9,     2027-03-01, 2027-03-31
```

```mermaid
xychart-beta
    title "Milestone Progress"
    x-axis [M1, M2, M3, M4, M5, M6, M7, M8, M9]
    y-axis "Completion (%)" 0 --> 100
    bar [93, 83, 81, 76, 60, 50, 20, 10, 10]
```

### 17.1 Demo checkpoint — Friday, August 21, 2026

An internal demo, not an `M#` delivery milestone — it walks the pre-M3 notebook path already smoke-tested during 0.3.0 Peña Roja (see [august-2026-release-plan.md](august-2026-release-plan.md) for the full script and talking points).

**What's real today vs. planned** — stated honestly so the demo doesn't overstate current status:

| Capability | Today | Planned |
|---|---|---|
| Multitenancy | Schema-per-trial isolation, core platform (M1) | — |
| Data ingestion | Fitbit CSV via personal API key + importer notebook/CLI (D-14), now also a one-command `run.sh` entrypoint on the importer repo, and an in-app **"Run import…" dialog** (ADR-022, D-31) working end-to-end on any Team admin/project owner's own dataset — pick the contribution and the dataset (linked or from team catalog), watch it run, stats update live — dev/local only (no Docker yet) | Docker-distribution execution (delegating to the `notebooks` container) — not built, not attempted for this demo. Ingestion UI (D-09–D-11) still `🚩 Todo` |
| API key provisioning | Auto-issued at account creation ([D-16a](#63-api-key-data-access), `✅ Done`) — bootstrap and invite acceptance | — |
| Cohort analytics | Wear-compliance + METs **notebooks**, smoke-tested manually (ADR-019); **filter-based cohort comparison** on the Analytics tab (ADR-021 v1) | Dashboard cards A-04a–c (Sept/M3); basic-stats card ADR-020; attribute filters / maps still out |
| Control-group comparison | **v1 on Analytics tab** — subject IDs vs control (entire dataset / everyone else / IDs), KPI deltas + series. Not matched cohorts. | Attribute filters once demographics exist; notebook `w4h-cohort-compare` still planned |
| Outlier detection / real-time / trajectory maps | Not built, not scoped | Candidate future ADRs — only if pilot/community demand justifies them |
| PHI-safe AI chat | Context-aware, egress-filtered, audited (ADR-014) | Modes AI-05–AI-12 (IRB drafting, sample-size calc, etc.) still in progress/Todo |
| Project documentation (translation layer) | Any project member can author/edit protocol notes, data dictionaries, analysis write-ups in-workspace (Doc-08, Doc-11, Doc-14 all `✅ Done`) | Export/import (Doc-13), cross-links to platform Help (Doc-15) still `🚩 Todo` |

**~10-minute agenda:**

| Segment | Min | Shows |
|---|---|---|
| Local deploy, multitenancy & platform setup | 2 | Setup wizard — DB bootstrap + SMTP config/test (~5 min estimate, Postgres/SMTP creds on hand); schema-per-trial isolation (ADR-001); log in as Super admin and open **What's New** — itself a feature: any team can showcase locally added capabilities (new Contributions notebooks, datasets, other community contributions), not just track W4H's own releases |
| Data ingestion | 1.5 | Fitbit CSV import via personal API key (already exists — auto-issued at account creation, D-16a), no direct DB access (D-13). Click **"Run import…"**, pick the dataset, watch it run instead of the notebook/CLI (ADR-022, D-31, verified end-to-end this session, dev/local only) — same API key, same ACL, no code shown |
| Cohort analytics (wear-compliance + METs) | 3 | Lead with the cohort-level output (subject counts, % meeting wear threshold, median wear %, mean METs) framed as "becomes a no-code dashboard card once these definitions are validated" — then show the two notebooks that compute it today (`w4h-fitbit-wear-compliance`, `w4h-compute-mets`). Reach goal: compute these stats via the `fft_approximate` extension |
| Platform value — beyond the chat | 2 | PHI-safe chat (context-aware, audited) is one example among several: reusable Contributions components, project docs as an RA↔PI translation layer, schema-per-trial isolation, What's New as a showcase mechanism |
| Access for non-AI/ML experts | 1.5 | RA-in-the-loop: builds the Contributions component and writes the project-docs translation for the PI/physician to read and rely on directly, no code required |

**Platform value-add, stated honestly and broadened beyond the AI chat:** the platform's throughline is turning ad hoc, one-off work into audited, reusable, **accessible** capability — not claiming Claude alone couldn't produce the same analytical result.

- **Platform-aware AI chat** — carries live team/project/dataset context, is scoped by role, every turn audited (ADR-014); a standalone Claude session has none of that.
- **Community-developed tooling** — wear-compliance/METs analysis, first built by one team's RA, becomes a vetted Contributions notebook+CLI any team can run; CLI entry points add recurring/incremental ingestion on a cron path (D-26), not just one-off runs.
- **Community-curated sample datasets** — the paired sample+importer repo pattern behind `w4h-sample-fitbit-csv` ([ADR-016](ADR-016-paired-sample-importer-repos.md)) is designed for any contributor to publish a new vendor/format pair, discoverable in Contributions the same way as the first-party one.
- **Project documentation as a translation layer** — the RA's plain-language write-up is read directly by the PI/physician in-workspace (Doc-08/Doc-11/Doc-14), no separate wiki or Slack thread.
- **IRB-curated support** — project IRB protocol metadata (P-10, `✅ Done`) feeds an **IRB Grant Assistant** chat mode drafting wearable-specific IRB sections and a Data Management Plan (AI-05–AI-08, `🚧 In progress`); IRB access reports for compliance review (H-09) are still `🚩 Todo`.
- **Multitenancy as a hard boundary** — schema-per-trial isolation (ADR-001) is enforced by the database, not application-layer trust.
- **What's New / Docs as a showcase mechanism** — the same documentation system that ships platform release notes lets any team announce what they've added locally.
- **Self-host for free** — bring your own already-provisioned Postgres, no W4H-managed service and no vendor lock-in.

To be candid: a skilled researcher *could* ask Claude to derive the same METs formula alone. The platform's edge is governance and reuse, not an analytical result Claude alone couldn't produce.

**Not covered live:** real-time streaming ingestion, geospatial trajectory maps, and outlier-detection charts are inherited vision from an earlier prototype — not built, and scoped further only if pilot/community demand justifies it. Control-group comparison is the one exception, now tracked in [ADR-021](ADR-021-cohort-control-group-comparison.md).
