---
title: Submit a contribution
description: How an Admin takes a team draft (chat or zip) to GitHub, then asks Super admin to list it in Contributions.
card_title: Submit a contribution
sort_order: 7
---

<p class="lead">
  Team drafts stay on <strong>your team</strong>. The public <strong>Contributions</strong> catalog is a git listing that only Super admin publishes.
  There is no in-app Submit button.
</p>

This page is for **Admins**. Users can help draft in chat; only a team Admin can save the files on the team and send them on. Super admin’s job is the catalog row, not your trial data.

## Path

| Step | Who | Where |
|------|-----|--------|
| **1. Draft** | Anyone on the team | PHI-safe **chat**: ask for a contribution of any kind (SQL, CLI, notebook files, script, sample dataset, Postgres extension), or an activPAL Events importer. For activPAL, paste the **header line only** — not data rows or wearer ids. |
| **2. Save on the team** | **Admin** | Confirm the card in chat. Files copy onto the team. |
| **3. Keep working** | Team | [Contributions](/contributions) → **Team modules** → open the draft. Download the **zip**. Run a CLI **locally** with your personal API key. Only **SQL** drafts can preview in the app. W4H does not run `run.sh` from a team module and does not host notebooks. |
| **4. Ready on the team** | **Admin** | On the module page: **Mark ready**, then **Ready for catalog**. That flag is **only on your team**. It does not list the tool for other labs. |
| **5. Put it on GitHub** | **Admin** | Unzip, finish README and tests, **no participant files**. Create a **public** git repo (one job per repo). Cut a **`vMAJOR.MINOR.PATCH`** tag when you want Super admin to pin a version. |
| **6. Ask Super admin** | **Admin** | Send the **git URL** (and the tag if you cut one) by email or issue. Do not send API keys or trial CSVs. |
| **7. Catalog** | **Super admin** | [Platform Admin → Contributions](/admin/contributions): paste the URL → **Fetch repo info** → save as **published**. They pin the `v*` tag when one exists. After that, everyone can browse [Contributions](/contributions). |

Until step 7, only your team sees the draft.

## What to send Super admin

- Public GitHub URL  
- Kind (importer, SQL job, notebook, …)  
- Tag, if you cut one (`v0.1.0`)  
- One-line what it does  

Do **not** send: `.env`, API keys, Events/CSV rows, wearer folders.

## What Super admin does not do

- They do not create the GitHub repo.  
- They do not approve your team.  
- They do not ingest into your project.  
- They do not click **Run import…** for you.

After it is published, **you** (Admin) run it on **your** dataset with your API key, the same as any other catalog tool.

## Tests and README

Before you send the URL, the repo should match [Contribute a module](contribute-a-module.md): `contribution.yaml` or `manifest.yaml`, tests that pass without the API, and a **README** people will read on the catalog detail page.

**Design:** [ADR-018](../dev/ADR-018-contributions-catalog.md), [ADR-037](../dev/ADR-037-team-sql-modules.md).
