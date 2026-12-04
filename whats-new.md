---
title: "🆕 What's New!"
description: "Highlights from W4H Toolkit 0.4.0 — 🌲 Pinet (December 2026: pilot install, REDCap, project analyses, agent chat, signal provenance)."
updated_by: nocera@usc.edu
updated_at: 2026-12-04T17:20:00.000Z
---

<p class="lead">
  Welcome to <strong>🌲 Pinet</strong> — W4H Toolkit <strong>0.4.0</strong> (December 2026).
  App and API share this version (pilot <code>test</code> images). Below are the changes you will notice most this month.
</p>

**Highlights**

- [Install on your computer](#install-on-your-computer) — one Compose command, built-in Postgres, W4H mail, recovery record
- [Import into a dataset](#import-into-a-dataset) — drop your export; W4H picks the file importer
- [Project analyses](#project-analyses) — Analytics shows what this project added; Add analysis when you need more
- [Connect REDCap](#connect-redcap) — subjects, arms and dated instruments next to wearable data
- [Agent chat and Ask in SQL](#agent-chat-and-ask-in-sql) — tools, scoped queries, Save as signal
- [Signal provenance](#signal-provenance) — where each signal came from; validate and share derived results

> Tip: click any image to enlarge it in the docs browser.
>
> **Cursor preview:** use the built-in command **Markdown: Open Preview to the Side** (`Cmd+K` then `V`) — not “Markdown Editor”. Image files are in `media/whats-new/`.

---

## Install on your computer

Pilot installs no longer need an external database or a mail-server form before you can invite people.

1. Install **Docker Desktop**, open the **kit folder** from the private Drive/Box link the W4H team emailed you, and run:

   ```bash
   docker compose -f docker-compose.pilot.yml up -d --wait
   ```

2. Open **http://127.0.0.1:5180**. The first person creates an account and becomes **Admin** of their own team (and install owner).
3. **Download recovery record** (Super admin password and database credentials). You can download it again any time from **Profile → Recovery record** after re-entering your password.
4. Email already works through the **W4H mail** service in the kit. Invites, sign-in codes and **Send to W4H team** usage exports need no SMTP setup. Labs can still **Use your own mail server** and **Switch back to W4H mail**.

The same Compose command **updates** the install: data and accounts stay; W4H backs up before each update. Access requests stay on shared / external installs only — pilot installs hide that form.

More: [Install W4H on your computer](guide/install-on-your-computer.md).

---

## Import into a dataset

On an empty dataset the button is **Import…**. The dialog title is **Import into dataset**.

- Drop your Fitbit, glucose-monitor, Empatica EmbracePlus or E4 export (files or a folder). W4H matches file names and headers and selects the importer.
- File importers only — shared Fitbit / ICDE **sample data** packages stay under **Contributions** for demos and broader reuse, not in this dialog.
- You can still choose the importer yourself, load the small bundled example, or open the command-line disclosure.
- A dataset that already has tables uses **Re-run import…** (**Update** or **Full**).

![Flow: select a dataset → Run import…](media/whats-new/run-import.gif)

*Animation: opening the importer dialog on a project dataset (empty datasets now say **Import…**).*

More: [Welcome — Admin](guide/welcome-admin.md).

---

## Project analyses

**Project analytics** no longer stacks the whole catalog. It lists the analyses **this project** has added (Explore signals, Cohort comparison and Cohort summary start on by default).

- **+ Add analysis** (project Admins) offers catalog analyses that fit the selected dataset first; others sit behind **Show unavailable** with the reason.
- **Producers** (for example Compute METs) show whether their output signal is present, last run, and **Run** / **Re-run**. An out-of-date flag appears when a newer import finished after the last successful run.
- **Open as notebook** downloads a Python notebook that calls the same API endpoints with your own `W4H_API_KEY`.

![Flow: Analytics tab → Explore signals](media/whats-new/analytics-explorer.gif)

*Animation: opening Analytics and exploring signals on a project dataset.*

---

## Connect REDCap

On **Project datasets → REDCap**, a project Admin connects **any** REDCap instance with their own API token, maps fields from the data dictionary, and **Sync now**.

- Wearable subject id, enrollment dates, arm and other subject fields become the dataset’s `subjects` table.
- Dated instruments become `redcap_<instrument>` signals on the same timeline as device data.
- Fields REDCap marks as identifiers are never imported. Each sync **replaces** the previous copy; REDCap stays the source of truth.
- Writing W4H results back to REDCap is later work.

More: [Connect your REDCap project](guide/connect-redcap.md).

---

## Agent chat and Ask in SQL

Inside a project, the docked assistant (**⌘J**) can look up signals, run analyses you confirm, and write **read-only SQL** that runs as a **per-project database role** (only linked datasets; time and row limits). Claude does not see the result rows — you do.

- **Time-series tools** resample, align, measure coverage, roll windows and compare periods without hand-written SQL; charts can appear in the chat.
- **Save as signal** keeps a query result as `derived_<name>` (needs ingest rights). Nothing writes until you **Confirm**.
- **Ask in SQL** is an opt-in analysis on Analytics for the same scoped queries without the model.

More: [PHI-safe AI chat](guide/ai-chat.md).

---

## Signal provenance

Every signal has a registry row: import, REDCap, catalog method, or saved query — plus measure, review status and visibility.

- Saved query results start **project-only** and *Unreviewed*.
- A project owner or editor **Validate…** with a note; someone with ingest rights can then **Share with the dataset** (or make it project-only again).
- **Where these signals come from** on Project datasets shows the list. Catalog methods that compute the same **measure** (METs, wear compliance, …) are preferred over a quick AI query.

---

## Also in this release

- Project pages stay rich-text report drafts with Markdown export.
- Usage export **Send to W4H team** always sends the full history (preview first). The Start/End test control is gone; the W4H team coordinates scripted test times.
- Collaboration remains People + linked datasets — no collaborating-team invite.

### Docs & Help
- [Install W4H on your computer](guide/install-on-your-computer.md)
- [Connect your REDCap project](guide/connect-redcap.md)
- [PHI-safe AI chat](guide/ai-chat.md) (agent tools, Ask in SQL, Save as signal)
- [SC-CTSI pilot tasks](guide/sc-ctsi-pilot-tasks.md)
- [Contributions](guide/sample-packages.md)
- Monthly archive: [October 2026](releases/2026-10.md) · [September 2026](releases/2026-09.md)

### For developers
Architecture and requirements: [MVP](dev/mvp.md) (v0.42) and the [ADR index](dev/ADR-README.md). This release: [ADR-031](dev/ADR-031-builtin-database-install-mode.md) (pilot install), [ADR-022](dev/ADR-022-in-app-contribution-run-trigger.md) (Import…), [ADR-032](dev/ADR-032-project-analyses-add-extend-export.md), [ADR-033](dev/ADR-033-redcap-connection.md), [ADR-034](dev/ADR-034-agentic-ai-sql-agent.md), [ADR-035](dev/ADR-035-signal-provenance-registry.md), [ADR-030](dev/ADR-030-project-report-drafts-rich-text.md), [ADR-027](dev/ADR-027-cross-org-project-collaboration.md). **Pilot:** rebuild/publish the `api` image with this `w4h-docs` checkout; testers’ next Compose update imports Help automatically (no Refresh Help). **Local / external deploy:** refresh Help from Platform Admin after importing this repo.

---

## Previous releases

Older months are archived (same idea as VS Code’s versioned Updates pages) so this page stays focused on the **current** month:

| Release | Notes |
|---|---|
| **December 2026 — 🌲 Pinet 0.4.0** | This page (pilot install, Import…, analyses, REDCap, agent chat, provenance) |
| [October 2026](releases/2026-10.md) | Access requests, project people, charts, new contributions |
| [September 2026](releases/2026-09.md) | Run import, SQL METS jobs, version pins, cohort Analytics |
| [August 2026 — 🧗 Peña Roja 0.3.0](releases/2026-08.md) | PHI-safe chat, Contributions catalog, sample CSV pairs, Docker wizard |
| [July 2026](releases/2026-07.md) | Email code login, Platform Admin setup, discoverable datasets, Usage, audit log |
| [June 2026](releases/2026-06.md) | Projects rename, ACL, notebook keys, email login codes |
| [Earlier 2026](releases/earlier-2026.md) | May Projects hub, March–April auth, initial platform |

Full index: [Release notes archive](releases/archive.md) (under **releases** in the sidebar).
