---
title: Connect your REDCap project
description: Bring subjects, enrollment dates, study arms and dated questionnaires from your REDCap project into a W4H dataset, next to the wearable data. Works with any REDCap instance.
card_title: Connect REDCap
is_feature_card: false
sort_order: 4
updated_by: nocera@usc.edu
updated_at: 2026-11-29T00:00:00.000Z
---

<p class="lead">
  Connect your study's REDCap project once, choose what to bring in, and press <strong>Sync now</strong>. W4H copies those fields into a dataset so you can chart, filter and compare them with the wearable data. REDCap stays the source of truth.
</p>

Design: [ADR-033](../dev/ADR-033-redcap-connection.md).

---

## Before you start

- **You're a project Admin** in W4H. Everyone on the project can see the connection's status.
- **You have a REDCap API token for the REDCap project.** In REDCap, open the project → **API** → **Request API token**. Your REDCap user needs **API export** rights on the project, and a REDCap administrator usually approves the request. Each person gets their own token per project; don't share yours.
- **REDCap marks identifiers.** In REDCap's **Online Designer**, fields such as name, medical record number, contact details and date of birth should be marked **Identifier**. W4H never imports fields marked that way.
- **Your IRB covers it.** W4H imports dates as recorded so they line up with the wearable data. Check that your protocol allows that data on the computer W4H runs on.

## Connect

1. Open your project → **Project datasets** → **REDCap** → **Connect REDCap…**
2. Enter the **REDCap API address**, shown on REDCap's **API** page (it ends in `/api/`), and your **API token**. Any REDCap instance works.
3. W4H checks them with REDCap and shows the project's name. The token is stored encrypted and never shown again.

## Choose what to import

**Map fields…** lists your REDCap fields. W4H reads only their names and types here, not the data.

- **Import into dataset:** the W4H dataset that receives the data, usually the one with the study's wearable data.
- **Wearable subject id:** the REDCap field holding the id your device files use, such as a Fitbit user id. This links REDCap records to the wearable data. Leave it on *Same as REDCap record_id* if your device files already use the REDCap record id.
- **Enrollment start and end:** date fields for each subject's study period. Wear compliance then counts only those days.
- **Arm or group,** and **other subject fields** such as age, sex or BMI. These become columns in the dataset's `subjects` table.
- **Dated instruments:** for questionnaires or visits, tick the instrument, choose the field that dates each entry, and choose the values to keep (for example a PHQ-9 total). Each becomes a signal on the subjects' timeline.

Fields REDCap marks as identifiers are listed at the bottom and can't be chosen.

## Sync

**Save and sync now**, or **Sync now** later, copies the chosen fields into the dataset. Each sync **replaces** what the previous one brought in, so corrections and deletions in REDCap carry over. The card shows when it last ran, how many rows each table received, or what went wrong.

- **"N records have no wearable id"** means those REDCap records have the wearable id field empty, so they were left out. Fill it in REDCap and sync again.
- **A field is now an identifier:** if someone marks a mapped field as an identifier in REDCap, the next sync stops and says which field. Remove it in **Map fields…**
- **REDCap says the token has no permission:** the token was revoked or lost API export rights. Get a new one and connect again.

**Disconnect** makes W4H forget the token. Data already imported stays in the dataset.

## Coming later

- **Automatic syncs on a schedule.**
- **Writing W4H results back to REDCap,** such as wear compliance and MET-hours per subject, into fields you create for them, after a preview and your confirmation.
