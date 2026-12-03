---
title: Frequently Asked Questions
description: Common questions and answers
updated_by: nocera@usc.edu
updated_at: 2026-12-01T00:00:00.000Z
---

## How do I get an account?

W4H is open to **USC researchers** for now. The sign-in page explains the platform and how to join. Click **Request access**, give your USC email, and confirm the link we email you. A person reviews your request; if approved you receive an invitation, and on first sign-in you create your own team — nobody else creates or approves it. See the [Quick Start](../quick-start.md#request-access-new-pi). In-app Help is available after you sign in; until then the [USC InfoLab project page](https://infolab.usc.edu/projects/W4H/) is the public overview.

## How do I chart my data?

Open your project → **Project analytics** → *Explore signals*. It works for any loaded dataset — wearables or clinical tables, any vendor. For views it cannot show, an Admin can publish an interactive notebook as a **report**. See [Charts and Reports](../guide/charts-and-reports.md).

## Does the EmbracePlus importer load the raw sensor data?

Partly. The **Empatica EmbracePlus** importer loads Empatica's **per-minute digital biomarkers** and **reports**, and, if you tick **Also load Raw sensor recordings (Avro)** when you drop the files, the **slow raw streams**. It does not load the fast raw signals (pulse wave, accelerometer, gyroscope). An Empatica Cloud export is described in Empatica's [Data Access documentation](https://manuals.empatica.com/ehmp/careportal/data_access/v2.7/en.pdf){target="_blank"} (PRS-0000205 REV19.0, July 2024):

| | Per-minute biomarkers | Reports | Raw recordings (Avro) |
|---|---|---|---|
| Folder | `digital_biomarkers/aggregated_per_minute/` in each participant's day folder | `reports/<type>/weekly/` (6-minute walk test: `daily/`) for the site | `raw_data/v6/` in each participant's day folder |
| Format | One CSV per biomarker, one row per minute | One CSV per report and week, one row per participant per day (or per event) | Avro (a compressed data format), a new file about every 30 minutes or after a gap such as charging |
| Content | Pulse rate, PRV, respiratory rate, SpO2, EDA, temperature, steps, activity, METs, sleep, wearing detection, gait | Wear time and monitoring status, sleep, daily activity, daily ranges of pulse rate, PRV, EDA, temperature and SpO2, gait, detected seizures and autonomic arousal, 6-minute walk test | Accelerometer, gyroscope, blood volume pulse, EDA, temperature, steps, systolic peaks (heartbeat times), tags (button presses) |
| Loaded by W4H | All | All | EDA, temperature, steps, heartbeat times (with the interval between beats) and tags. **Not** blood volume pulse, accelerometer or gyroscope |

A minute with no valid value keeps its row, and `missing_value_reason` says why, for example `device_not_recording` or `device_not_worn_correctly`.

**Why the fast raw signals are not loaded.** The rate is stored in each Avro file. Typical rates are 64 Hz for the accelerometer and blood volume pulse, so each of those is about 5.5 million values per participant per day, roughly half a gigabyte in the database. A 20-person, 4-week study would need hundreds of gigabytes and days of loading. The importer counts these samples and says how many it left out. Running your own peak detection on blood volume pulse, or your own gait algorithm on the accelerometer, still needs the Avro files themselves.

**Size of a load.** In the app one load is at most 1 GB (200 MB per file). If the raw files would push a drop over that, the dialog leaves them out and says so: drop fewer participants or days at a time, or use the importer's command line.

Which biomarkers, reports and raw sensors your export contains depends on your Empatica study configuration.

## What is W4H?

W4H is a toolkit for managing wearable health data workflows for clinical research — projects, datasets, contributions, and documentation.

## How do I get started?

See the [Quick Start](../quick-start.md) guide for step-by-step instructions.

## Where can I find more documentation?

This documentation is available in the app Help browser and in the [w4h-docs](https://github.com/USC-InfoLab/w4h-docs){target="_blank"} repository.

## How do I report a problem or give feedback?

Use **Report an issue** in your account menu (avatar). That sends an email to the platform administrators (`HELP_EMAIL`). Do **not** include PHI or identifiable patient data.

For technical contributors who prefer a public tracker, open an issue on the relevant repository (never post PHI or study identifiers to GitHub):

- [w4h-docs Issues](https://github.com/USC-InfoLab/w4h-docs/issues){target="_blank"} — documentation
- [w4h-app Issues](https://github.com/USC-InfoLab/w4h-app/issues){target="_blank"} — frontend
- [w4h-api Issues](https://github.com/USC-InfoLab/w4h-api/issues){target="_blank"} — API / backend

Prompted usability surveys (e.g. SUS) are separate and may be offered during pilot evaluation.

## How can I contribute?

See contribution guidance in the documentation repository and open-source materials when the community launch (M9) is published.
