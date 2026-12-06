---
title: "ADR-037 — Team contribution drafts (any catalog kind)"
description: Teams keep private contribution packages of any catalog kind in Postgres. Chat drafts them; a team Admin saves, iterates, and zips them. They are not the public catalog. Super admin still catalogs a GitHub repo. Never execute run.sh.
updated_by: nocera@usc.edu
updated_at: 2026-12-05T00:00:00.000Z
---

**Status:** Draft  
**Date:** 2026-12-05  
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

## Consequences

**Positive:** A team can keep a SQL method while they iterate, without notebooks or a public listing.

**Negative:** Unreviewed team SQL can materialize a derived signal for that team’s datasets (Admin + ingest). Trust is team-scoped, not platform-scoped. Public catalog trust is unchanged.

## Changelog

| Date | Change |
|------|--------|
| 2026-12-05 | Draft — team SQL modules, chat save, zip, preview/write-back via SQL engine, no catalog auto-publish |
| 2026-12-06 | Ingest modules: AI-drafted custom activPAL Events importer (`start_activpal_importer`); never execute `run.sh` |
| 2026-12-06 | Any catalog kind on the team (`start_contribution`); notebooks are zip files, not hosted |
