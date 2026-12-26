---
title: Build an importer for your files
description: Have the AI chat set up an importer for device files W4H does not know yet, test it, load your files, change it, and share it.
card_title: Build an importer
sort_order: 6
---

<p class="lead">
  When <strong>Import…</strong> does not recognise your device files, the AI chat can set up an importer for them.
  It sees only the column names and types, never your values. You test it on made-up files first, then on your own.
</p>

## 1. Ask the chat to set it up

1. In a project, open **Import…** and add your files.
2. On the row for your files, press **Draft an importer with AI**. The chat opens with a profile of each file type (column names, types, file-name pattern) and a question ready to send.
3. Click a profile chip to see exactly what is sent. Press **Send**.

The chat writes:

- the **rules**: which columns to read, how to read the times, which table each file type fills;
- **test files** with a few dozen made-up rows in your device's exact layout.

It shows each file as it writes it. If you ask again for the same files, the same chat reopens.

The importer is titled *vendor, device · what the files hold*, for example **PAL Technologies activPAL · CREA accelerometer**.

## 2. Save it to your team

A team Admin presses **Confirm** on the **Save to your team** card. Only your team sees the importer. It is listed under **Contributions → Your team**.

## 3. Test it on its test files

1. Back in **Import…**, your files now show **Load with** *the importer's title*.
2. Press it. The importer first runs a **self-check** on its own test files. Look at the rows, subjects and first and last times. If they are right, press **These results are right: keep them**.
3. The self-check also tries edited copies of the test files (dates in another style, renamed or reordered columns, files re-saved from a spreadsheet). The importer must refuse every one.

**Load** stays off until the self-check passes.

## 4. Check it on your own files

Press **Check files**. For each file you see what would load: rows, subjects, first and last time, and skipped rows. Files that were edited after export are marked **Edited after export** with the reason, and are not loaded. Nothing is saved yet.

Only files exactly as the device software exported them load. If a file was opened and re-saved in a spreadsheet, export it again from the vendor software.

### Check the date format

A date written as `03/07/2026` is ambiguous: month/day/year (US) reads it as 7 March, day/month/year (most other countries) as 3 July. The chat says in its reply which it assumed. If your dates look wrong after loading, or the importer refuses a file over a date (a "13th month" is the giveaway a US/day-first mismatch was caught), tell the chat your files use the other order; it updates the rule and raises the version.

### Why some columns are not loaded

Not every column in the vendor file becomes a column in the loaded table. A vendor export often repeats the participant code, device serial number, or export folder name in more than one place — those duplicates of the **subject** are not loaded again as their own column, only read once to identify the subject. Export housekeeping (a download id, a software version number) is left out too: it describes the export, not the participant. The chat names the specific columns it left out and why in its reply.

### Check the time zone

Most devices record times on their own clock, with no time zone. Next to **Check files**, **Device clocks were set in** says which zone the times are read in: the project's setting, or the importer's default (for example America/Los_Angeles). A wrong zone shifts every time by whole hours. To check:

1. **Ask who set up the devices, and where.** The vendor software usually sets the device clock from the computer used to start the device. That computer's time zone is the one to use, even if the participant lives or travels elsewhere.
2. **Compare with a time you know.** Your visit log or diary says when a device was put on, for example 10:30 at the clinic. The first times in **Check files** should start then. If they start at 17:30 or 18:30, the clock was set to UTC.
3. **Look at the nights.** After loading, plot a few days for one participant: sleep or lying should fall at night. A shift of whole hours means the wrong zone.
4. **Daylight saving.** If a recording crosses a clock change (in the US, the second Sunday of March and the first Sunday of November), look at that night: times should skip or repeat an hour. If they do not, the device clock ignores daylight saving. Tell the chat; it will use a fixed offset (for example UTC−8 all year).

If the zone is wrong, pick the right one in **Device clocks were set in**, press **Use for this project** so every later load uses it, and press **Check files** again. You do not need to change the importer. If those files were already loaded with the wrong zone, load them with **Full**: **Update** would keep the old rows and add the shifted ones.

**Several time zones in one study.** After **Check files**, open **Some participants' devices were set up in another time zone** and give those participants their zone, then **Save for this project**. Each participant's times are read in their own zone. Each table records the zones it was loaded with.

This is the zone of the device clock, not where the participant lives. They usually match, but devices set up in Los Angeles and mailed to Boston record Los Angeles time.

## 5. Load

Press **Load**. Each table records which importer and which version loaded it.

## Start over

- **Different files:** in **Import…**, press **Clear all files**, then add the files again.
- **A fresh chat:** pressing **Draft an importer with AI** again reopens the chat for these files. To start from scratch, press **Start a new chat instead** in the note above the message box.
- **Remove the importer:** open it under **Contributions → Your team** and press **Delete** (team Admin).
- **Remove loaded tables:** load again with **Full** to replace them, or delete the tables from the dataset.

## 6. Change it

Tell the chat what is wrong, for example "the times are an hour off" or "add the step count column". It updates the rules and test files and raises the version (0.1.0 → 0.2.0). Save it to the team again and repeat steps 3 and 4.

## 7. Share it with other labs

Open it under **Contributions → Your team** and follow **Share with the W4H community** on its page. See [Share with the W4H community](submit-a-contribution.md).

## When the chat cannot do it with rules

Some files need more than rules, for example times kept in a binary file or rows that need values from two files. The chat says what the problem is in plain words, and suggests either other export settings in the vendor software or a code importer written by a developer on your team.

**Design:** [ADR-041](../dev/ADR-041-team-importers-spec-fixtures-dry-run.md), [ADR-024](../dev/ADR-024-ingest-assistant.md).
