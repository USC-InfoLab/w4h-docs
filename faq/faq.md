---
title: Frequently Asked Questions
description: Common questions and answers
updated_by: nocera@usc.edu
updated_at: 2026-07-22T00:00:00.000Z
---

## How do I get an account?

W4H is open to **USC researchers** for now. The sign-in page explains the platform and how to join. Click **Request access**, give your USC email, and confirm the link we email you. A person reviews your request; if approved you receive an invitation, and on first sign-in you create your own team — nobody else creates or approves it. See the [Quick Start](../quick-start.md#request-access-new-pi). In-app Help is available after you sign in; until then the [USC InfoLab project page](https://infolab.usc.edu/projects/W4H/) is the public overview.

## How do I chart my data?

Open your project → **Project analytics** → *Explore signals*. It works for any loaded dataset — wearables or clinical tables, any vendor. For views it cannot show, an Admin can publish an interactive notebook as a **report**. See [Charts and Reports](../guide/charts-and-reports.md).

## Does the EmbracePlus importer load the raw sensor data?

Partly, and only if you ask. An Empatica Cloud export holds two kinds of data, described in Empatica's [Data Access documentation](https://manuals.empatica.com/ehmp/careportal/data_access/v2.7/en.pdf){target="_blank"} (PRS-0000205 REV19.0, July 2024):

| | Per-minute biomarkers | Raw data |
|---|---|---|
| Folder | `digital_biomarkers/aggregated_per_minute/` | `raw_data/` |
| Format | One CSV per biomarker, one row per minute | Avro, a new file about every 30 minutes or after a gap such as charging |
| Content | Values computed by Empatica's algorithms, e.g. pulse rate, pulse rate variability, respiratory rate, SpO2, EDA, temperature, steps, activity, METs, sleep, wearing detection, gait | Sensor streams: accelerometer, gyroscope, EDA, temperature, blood volume pulse, steps, systolic peaks, tags |
| Rate | 1 minute | Each sensor's sampling rate is stored inside the Avro file |
| Loaded | Always | Only if you tick **Include** next to the raw recordings |

A minute with no valid value keeps its row, and `missing_value_reason` says why, for example `device_not_recording` or `device_not_worn_correctly`.

When you include the raw recordings, the **EmbracePlus CSV file importer** loads every heartbeat (with the time between beats), skin conductance (4 values a second), skin temperature, steps and button presses, each in its own table. The accelerometer, gyroscope and pulse wave (BVP) run at 64 Hz, about 115,000 rows per sensor for every 30-minute file, so each is a separate choice in the import dialog, off by default. The dialog shows how many rows each choice adds.

The watch stores motion as raw sensor counts. W4H loads the accelerometer in **g** and the gyroscope in **degrees per second**, converted with the conversion parameters (`imuParams`) stored in each file, and records those parameters in the table's description. Open an Avro file in the import dialog to check the values and the parameters before you load.

Need another rate, a resampled table or only some participants? Resample after loading, or ask the agent chat to draft an adapted importer for your team.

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

Found a security problem? Don't open a public issue: see [Report a bug or a vulnerability](../guide/report-a-bug.md).

Prompted usability surveys (e.g. SUS) are separate and may be offered during pilot evaluation.

## How can I contribute?

See contribution guidance in the documentation repository and open-source materials when the community launch (M9) is published.
