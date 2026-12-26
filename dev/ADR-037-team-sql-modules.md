---
title: "ADR-037 — Team contribution drafts (any catalog kind)"
description: Teams keep private contribution packages of any catalog kind in Postgres. Chat drafts them; a team Admin saves, iterates, and zips them. They are not the public catalog. Super admin still catalogs a GitHub repo. Never execute run.sh.
updated_by: nocera@usc.edu
updated_at: 2026-12-05T00:00:00.000Z
---

**Status:** Draft  
**Date:** 2026-12-05  
**Amended by:** [ADR-040](ADR-040-agent-skills.md) (team drafts may be of kind `skill`); [ADR-041](ADR-041-team-importers-spec-fixtures-dry-run.md) (kind `import_spec`; code drafts carry fixtures and tests); [ADR-042](ADR-042-importer-versions-git-and-editors.md) (saves make versions; Publish to GitHub; Import version); Amendment A1 below (in-app Submit to W4H).  
**Relates to:** ADR-018 (catalog), ADR-023 (SQL jobs), ADR-025 §6 / ADR-034 (AI-drafted contributions), ADR-004 (team tenancy)  
**References:** MVP AI-22

---

## Context

Researchers want to prototype a contribution with AI — including a **custom activPAL Events importer** for their PALAnalysis / PALbatch export (Excel-serial Time, ActivityCode 0/1/2 plus later custom codes) — keep messing with it as a **team**, then publish when ready. Conversation-only `draft_files` vanish from everyone except the chat owner. The public **Contributions** catalog (`w4h.contributions`) is Super-admin-curated git pointers (ADR-018) and must not auto-publish AI output. Notebooks are out of scope for this path (ADR-018: W4H is not a notebook host).

## Decision

### 1. Team store, not catalog

`w4h.team_modules` holds **any catalog kind** per team (`notebook`, `cli`, `script`, `sql`, `postgres_extension`, `dataset`, plus `ingest` as a file-importer alias):

- Chat seeds with `start_contribution` (any kind) or `start_activpal_importer` (Events CSV header line only).
- SQL jobs still use `manifest.yaml` + parameterized SQL (ADR-023). Only SQL may preview/write-back in the app.
- Other kinds are files to zip and run locally. **Notebooks are files in the zip**, not a hosted notebook runtime (ADR-018).
- **Never** execute `run.sh`.

Tenancy is the **team**. Project membership of another team does not see these files. Super admin does not get a back door into team modules from the Platform Admin catalog.

### 2. Workflow

1. **Draft** in PHI-safe chat (`start_contribution` / `write_module_file`, or `start_activpal_importer` for Events CSVs).
2. **Save to team** — team Admin confirms; files copy onto `team_modules` (upsert by slug).
3. **Iterate** — same chat can overwrite files by saving again; Admins can mark `draft` / `ready` / `submitted`.
4. **Try** — SQL only: bind/execute through the SQL engine (preview SELECT; write-back for team Admin with ingest rights). Ingest modules are **not** run in-app.
5. **Export** — zip download. Person puts it on GitHub (and runs the activPAL CLI locally until catalogued).
6. **Catalog** — Super admin still creates the public row from a repo URL (ADR-016/018). `submitted` is a team flag only; it does **not** insert `w4h.contributions`.

### 3. Not chosen

- Saving modules on a **project** — rejected; Team is the tenancy boundary.
- Writing rows into `w4h.contributions` with `status: draft` — rejected; that table is the public catalog.
- GitHub OAuth from W4H — rejected.
- Executing AI-generated `run.sh` — rejected (ADR-025 §6).

## Amendment A1 — Share with the W4H community (2026-12-19)

Replaces §2 steps 5 and 6 and the team flags `ready` / `submitted` as they were used. Researchers did not understand "zip → GitHub → send the URL to Super admin", and the team flag `submitted` reached no one.

1. **The team page guides the share.** A team contribution's page has a **Share with the W4H community** box for team Admins, in three steps:
   1. **Put the files in a public GitHub repository**: download the zip, check it holds no participant files, and run the git commands the page shows (with `gh`, or by hand into an empty public repository).
   2. **Link the repository**: the Admin pastes the https address and a `vMAJOR.MINOR.PATCH` tag. Stored as `team_modules.repo_url` and `repo_tag`; the address is normalised to `https://host/owner/repo`, with no credentials.
   3. **Submit to W4H**: `POST /teams/:teamId/modules/:slug/submit` (team Admin) sets `status = 'submitted'`, `submitted_at`, `submitted_by` and an optional note. For a github.com address, W4H asks the GitHub API whether the repository is public and refuses a private or missing one; it sends only the address. Audited as `team.module.submit`.
2. **The Super admin sees submissions.** `GET /contributions/submissions` (Super admin) lists every team's submitted contributions: title, team, submitter email, repository, tag and note, never files or data. Platform Admin → Contributions shows them under **Submitted by teams**; **Add to catalog** opens Add listing with the address and tag filled in. A submission whose address matches a catalog row shows **In the catalog**.
3. **New files or a new repository withdraw the submission** (back to `draft`), so the next version is submitted again. The Admin can also **Withdraw**.
4. **Unchanged:** cataloguing is still the Super admin's decision on a public repository (ADR-018); nothing inserts into `w4h.contributions` automatically; W4H never runs `run.sh`. `ready` stays an accepted status but the UI no longer sets it.
5. **Plain names in the UI:** the team list is **Contributions → Your team**; kinds show as Importer, SQL analysis, Notebook…; status shows as **Team only** or **Submitted to W4H**. The assistant titles contributions *vendor, device · what the files hold*.

ADR-042 Publish (a GitHub App pushing versions) would fill step 1 automatically when built; steps 2 and 3 stay.

## Consequences

**Positive:** A team can keep a SQL method while they iterate, without notebooks or a public listing.

**Negative:** Unreviewed team SQL can materialize a derived signal for that team’s datasets (Admin + ingest). Trust is team-scoped, not platform-scoped. Public catalog trust is unchanged.

## Changelog

| Date | Change |
|------|--------|
| 2026-12-05 | Draft — team SQL modules, chat save, zip, preview/write-back via SQL engine, no catalog auto-publish |
| 2026-12-06 | Ingest modules: AI-drafted custom activPAL Events importer (`start_activpal_importer`); never execute `run.sh` |
| 2026-12-06 | Any catalog kind on the team (`start_contribution`); notebooks are zip files, not hosted |
| 2026-12-19 | Amendment A1: Share with the W4H community on the team page (repository link, Submit to W4H), Super admin **Submitted by teams** list; replaces "send the URL to Super admin" |
