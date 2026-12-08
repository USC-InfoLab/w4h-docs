---
title: "🆕 What's New!"
description: "Highlights from W4H Toolkit 0.4.2 — 🌲 Pinet (December 2026: Manage project, raw Avro preview and full-resolution import, chat Auto model, labs, Import… file peek, Libre TXT, Start over, glucose and Empatica importers, pilot install, REDCap, analyses, agent chat)."
updated_by: nocera@usc.edu
updated_at: 2026-12-08T12:00:00.000Z
---

<p class="lead">
  Welcome to <strong>🌲 Pinet</strong> — W4H Toolkit <strong>0.4.2</strong> (December 2026).
  App and API share this version (pilot <code>test</code> images). Below are the changes you will notice most this month.
</p>

**Highlights**

- [New in 0.4.2](#new-in-042) — Manage project, raw Avro preview and full-resolution import, chat Auto model
- [Labs and People](#labs-and-people) — New lab, Lab settings (logo and header text), Invite Admin or User
- [Glucose and Empatica importers](#glucose-and-empatica-importers) — Dexcom / Libre CSV and Libre `.txt`
- [Import into a dataset](#import-into-a-dataset) — drop an export, peek files, **Start over** if a load went wrong
- [Install on your computer](#install-on-your-computer) — one Compose command, built-in Postgres, W4H mail, recovery record
- [Open W4H like an app](#open-w4h-like-an-app) — its own window and Dock or taskbar icon
- [Project analyses](#project-analyses) — Analytics shows what this project added; Add analysis when you need more
- [Connect REDCap](#connect-redcap) — subjects, arms and dated instruments next to wearable data
- [Agent chat and Ask in SQL](#agent-chat-and-ask-in-sql) — tools, scoped queries, Save as signal
- [Signal provenance](#signal-provenance) — where each signal came from; validate and share derived results

> Tip: click any image to enlarge it in the docs browser.
>
> **Cursor preview:** use the built-in command **Markdown: Open Preview to the Side** (`Cmd+K` then `V`) — not “Markdown Editor”. Image files are in `media/whats-new/`.

---

## New in 0.4.2

- **Manage project.** Admin → Projects lists every project with its datasets (sortable columns). **Manage** opens one page for the project's details, team, linked datasets and archive; the project workspace no longer has a Settings tab. The dataset page puts details and shares on top and the data underneath, full width.
- **Peek at every row.** Opening a file in **Import…** shows a scrollable table over the whole file (row numbers, **‹ ›** to step between files) with statistics over the whole file. Empatica raw **Avro** files open per sensor, with rate, gaps and missing values; motion is shown in g and °/s.
- **Full-resolution raw data, if you need it.** With the EmbracePlus raw recordings included, you can also load the accelerometer, gyroscope and pulse wave at 64 Hz, each with an estimate of the rows it adds. Off by default.
- **Chat.** The model menu starts on **Auto**, which picks a model for each question and says which one answered; each model has a one-line description. A welcome card explains what the assistant sees. Double-click a chat tab to rename it; the microphone is in the box's top-right corner.

---

## Labs and People

A **lab** is your research group. **Teams** sit inside it; **projects** are the studies. The project menu lists this lab’s projects.

- First sign-in **names the lab**. Account menu → **New team** adds a team in this lab; **New lab** starts another group (you are its only Admin). The Super admin does not create labs or teams.
- The header shows your lab **logo** next to W4H (or short **header text** if you have not uploaded a logo), then **Admin home** or the current project name.
- **Lab settings** (building icon in the rail): rename the lab; drop a PNG/JPEG/WebP (up to 256 KB) or choose a file; optional header text (used only when there is no logo). **Save** writes name, text and logo together. The Anthropic key for chat is on the same page.
- **People → Invite**: pick **Admin** (full access to this lab) or **User** (tick projects). Send invite. An email that already has an account is updated instead of creating a second invite.

**No logo yet? Use header text.** Type a short name in **Header text** (up to 24 characters, for example your lab’s name, `InfoLab`) and **Save**. It appears in the header next to W4H. Once you upload a logo, the logo replaces the text.

![Lab settings → Name and mark, with Header text set to InfoLab](media/whats-new/lab-settings-wordmark.png)

![Header: W4H, then InfoLab, then Admin home](media/whats-new/lab-header-wordmark.png)

More: [Welcome — Admin](guide/welcome-admin.md).

---

## Glucose and Empatica importers

**Import…** offers file importers for your own exports. They are listed under **Contributions** as well. Shared Fitbit / ICDE **sample data** packages stay in Contributions for demos — they are not in this dialog.

| Importer | What you drop |
|---|---|
| **Glucose monitor** | Dexcom Clarity CSV, FreeStyle LibreLink CSV, or Libre reader `.txt` (same historic-glucose table; duplicate rows are skipped) |
| **Empatica EmbracePlus** | Empatica Cloud dump: one zip for the site, zips per participant, or the unzipped `participant_data` folder (per-minute biomarkers; reports when present) |
| **Empatica E4** | E4 Connect ZIP or headered research CSVs (device discontinued). Not EmbracePlus Cloud. |
| **Fitbit CSV export** | User-supplied Fitbit CSV (unchanged) |

Each importer writes its own table prefix (`glucose_*`, `embrace_*`, `recorder_*`, `fitbit_*`) so they can share a dataset schema. **Load example** still runs the tiny bundled fixtures.

More: [Contributions](guide/sample-packages.md).

---

## Install on your computer

Pilot installs no longer need an external database or a mail-server form before you can invite people.

1. Install **Docker Desktop**, open the **kit folder** from the private Drive/Box link the W4H team emailed you, and run:

   ```bash
   docker compose -f docker-compose.pilot.yml up -d --wait
   ```

2. Open **http://127.0.0.1:5180**. The first person creates an account and becomes **Admin** of their own lab (and install owner).
3. **Download recovery record** (Super admin password and database credentials) on the next screen — keep it somewhere safe. You can get another copy later from **Profile → Recovery record**.
4. Email already works through the **W4H mail** service in the kit. Invites, sign-in codes and **Send to W4H team** usage exports need no SMTP setup. Labs can still **Use your own mail server** and **Switch back to W4H mail**.

The same Compose command **updates** the install: data and accounts stay; W4H backs up before each update. Access requests stay on shared / external installs only — pilot installs hide that form.

More: [Install W4H on your computer](guide/install-on-your-computer.md).

---

## Open W4H like an app

W4H can now be installed from the browser, so it opens in its own window with a Dock or taskbar icon.

- **Chrome or Edge:** the install icon at the right end of the address bar, or **⋮ → Cast, save and share → Install page as app…**.
- **Safari (macOS):** **File → Add to Dock**.

It is the same W4H: it updates with your install and keeps nothing offline. Right-click the icon for **Projects**, **Contributions** and **Help**.

**What's New** now appears once per new version in each browser. **Don't show again** hides it until the next version.

More: [Install W4H on your computer](guide/install-on-your-computer.md#open-w4h-like-an-app).

---

## Import into a dataset

On **Project datasets**, **Add a dataset** links a catalog row or creates an empty one for this project.

On an empty dataset the button is **Import…**. The dialog title is **Import into dataset**.

- Drop your export (files or a folder). W4H matches file names and headers and selects the importer ([Glucose and Empatica](#glucose-and-empatica-importers)). A mixed folder (CGM next to ActivPAL, ActiGraph, …) opens one wizard step per device.
- Open a file to **peek** before you load: scroll through every row (the row number is on the left; **‹ ›** steps between files), with column types, a quality bar and a histogram computed over the **whole file**. Hover a bar (or the space above it) to see that bin’s range and count; the bar highlights.
- Empatica raw **Avro** files open too: pick a sensor to see its rate, gaps and values. Accelerometer and gyroscope show in g and °/s, with the conversion parameters (`imuParams`) from the file.
- Including the EmbracePlus raw recordings offers three more choices, off by default: accelerometer, gyroscope and pulse wave at full resolution (64 Hz). Each shows how many rows it adds.
- You can still choose the importer yourself, load the small bundled example, or open the command-line disclosure.
- A dataset that already has tables uses **Re-run import…** (**Update** or **Full**). **Update** adds new rows and leaves ones already present unchanged (the run log shows how many). **Full** empties that importer’s tables and reloads.
- **Start over** on the project dataset card drops the imported tables so you can **Import…** again. The catalog name, shares and project links stay. It is not on catalog **Edit dataset**.

![Flow: select a dataset → Import…](media/whats-new/run-import.gif)

*Animation: project Home → Project datasets → **Import…** (drop zone; W4H picks the importer).*

More: [Welcome — Admin](guide/welcome-admin.md).

---

## Project analyses

**Project analytics** no longer stacks the whole catalog. It lists the analyses **this project** has added (Explore signals, Cohort comparison and Cohort summary start on by default).

- **+ Add analysis** (project Admins) offers catalog analyses that fit the selected dataset first; others sit behind **Show unavailable** with the reason.
- **Producers** (for example Compute METs) show whether their output signal is present, last run, and **Run** / **Re-run**. An out-of-date flag appears when a newer import finished after the last successful run.
- **Open as notebook** downloads a notebook that calls the same API endpoints with your own `W4H_API_KEY`.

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

- An imported signal records the **importer**, **version**, whether it came from **your files**, a **sample package**, or **fixtures**, and **when** it last loaded. The **Imported** badge means csv-batch wrote the table (not a review step).
- Saved query results start **project-only** and *Unreviewed*.
- A project owner or editor **Validate…** with a note; someone with ingest rights can then **Share with the dataset** (or make it project-only again).
- **Where these signals come from** on Project datasets shows the list. Catalog methods that compute the same **measure** (METs, wear compliance, …) are preferred over a quick AI query.

---

## Also in this release

- Project pages stay rich-text report drafts with Markdown export.
- Usage export **Send to W4H team** always sends the full history (preview first). The Start/End test control is gone; the W4H team coordinates scripted test times.
- Collaboration remains People + linked datasets — no collaborating-team invite.
- Invite **Admin** is lab-wide; invite **User** is a set of projects. Existing accounts are updated.

### Docs & Help
- [Install W4H on your computer](guide/install-on-your-computer.md)
- [Connect your REDCap project](guide/connect-redcap.md)
- [PHI-safe AI chat](guide/ai-chat.md) (agent tools, Ask in SQL, Save as signal)
- [SC-CTSI pilot tasks](guide/sc-ctsi-pilot-tasks.md)
- [Contributions](guide/sample-packages.md)
- Monthly archive: [October 2026](releases/2026-10.md) · [September 2026](releases/2026-09.md)

### For developers
Architecture and requirements: [MVP](dev/mvp.md) (v0.42) and the [ADR index](dev/ADR-README.md). This release: [ADR-036](dev/ADR-036-labs.md) (labs), [ADR-031](dev/ADR-031-builtin-database-install-mode.md) (pilot install), [ADR-022](dev/ADR-022-in-app-contribution-run-trigger.md) (Import…), [ADR-032](dev/ADR-032-project-analyses-add-extend-export.md), [ADR-033](dev/ADR-033-redcap-connection.md), [ADR-034](dev/ADR-034-agentic-ai-sql-agent.md), [ADR-035](dev/ADR-035-signal-provenance-registry.md), [ADR-030](dev/ADR-030-project-report-drafts-rich-text.md), [ADR-027](dev/ADR-027-cross-org-project-collaboration.md). **Pilot:** rebuild/publish the `api` image with this `w4h-docs` checkout; testers’ next Compose update imports Help automatically (no Refresh Help). **Local / external deploy:** refresh Help from Platform Admin after importing this repo.

---

## Previous releases

Older months are archived (same idea as VS Code’s versioned Updates pages) so this page stays focused on the **current** month. A **new name and version** is when app and API bump; other months are notes on that line.

| Month | Version | Notes |
|---|---|---|
| **December 2026** | **🌲 Pinet 0.4.2** | This page (Manage project, Avro preview and full-resolution import, chat Auto; 0.4.1: labs, Import peek, Libre TXT, Start over, glucose/Empatica, pilot install, analyses, REDCap, agent chat) |
| November 2026 | 🌲 Pinet 0.4.0 | No separate notes — shipped on this page |
| [October 2026](releases/2026-10.md) | 🧗 Peña Roja 0.3.0 | Access requests, project people, charts, new contributions |
| [September 2026](releases/2026-09.md) | 🧗 Peña Roja 0.3.0 | Run import, SQL METS jobs, version pins, cohort Analytics |
| [August 2026](releases/2026-08.md) | **🧗 Peña Roja 0.3.0** | Named 0.3.0: PHI-safe chat, Contributions catalog, sample CSV pairs, Docker wizard |
| [July 2026](releases/2026-07.md) | Venga! 0.2.x | Email code login, Platform Admin setup, discoverable datasets, Usage, audit log |
| [June 2026](releases/2026-06.md) | — | Projects rename, ACL, notebook keys, email login codes |
| [Earlier 2026](releases/earlier-2026.md) | — | May Projects hub, March–April auth, initial platform |

Full index: [Release notes archive](releases/archive.md) (under **releases** in the sidebar).
