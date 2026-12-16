---
title: "ADR-033 — REDCap connection: any instance, mapped fields, sync into a dataset; write-back later"
description: A project Admin connects their own REDCap project (any instance) with their own API token, chooses which fields to bring in, and syncs them into a dataset as subjects and dated instrument signals next to the wearable data. Identifiers are never imported, dates stay real, REDCap stays the source of truth. Writing W4H results back to REDCap is phase 2.
updated_by: nocera@usc.edu
updated_at: 2026-11-29T00:00:00.000Z
---

**Status:** Draft  
**Amended by:** [ADR-039](ADR-039-study-timeline-and-endpoints.md) (Draft, 2026-12-16): also reads REDCap arms, events and form–event mapping; maps a day-0 field, event instruments and visit fields; the first sync asks before replacing a `subjects` roster built in the app, and later syncs keep local roster columns (ADR-039 §2); labels, choices and units are kept in a column dictionary (ADR-039 §2d).  
**Amended by:** [Amendment A1](#amendment-a1--free-text-fields-and-record-ids-2026-12-16) (Draft, 2026-12-16): free-text fields refused unless allowed per field; `record_id` not copied when a wearable id is mapped.  
**Date:** 2026-11-29  
**Amends:** [ADR-009](ADR-009-redcap-integration.md), which chose REDCap and listed R-01–R-07. This ADR decides how.  
**Relates to:** ADR-003 (`w4h.tables`), ADR-008 (GeoMTS), ADR-011 (audit), ADR-019 (wear compliance reads `subjects`), ADR-021 (cohort comparison; attribute filters later), ADR-024 (ingest assistant), ADR-027 (project membership), ADR-031 (pilot installs), MVP §9 (R-01–R-07, RW-01)  
**Built (phase 1, 2026-11-29):** §1–§5 in `w4h-api` (`lib/redcap.js`, `/projects/:id/redcap/*`) and `w4h-app` (`ProjectRedcapCard.vue` on **Project datasets**). §6 is design only.

---

## Context

Wearable studies keep their clinical side in REDCap: who is enrolled and when, study arm, demographics, and dated questionnaires and visits. W4H holds the device data. Researchers need the two side by side:

- **Link wearable data to subjects and enrollment windows.** Wear compliance already reads a `subjects` table (ADR-019), which only the sample data fills today.
- **Compare by arm or attributes.** Cohort comparison has no demographics to filter on (ADR-021).
- **Put questionnaires and visits on the same timeline** as heart rate and activity.
- **Reconcile:** find who is enrolled but has no device data, and the reverse.
- **Return W4H results to REDCap**, where studies run their main analysis (phase 2).

W4H is open source and runs at many institutions, so nothing may assume one REDCap instance (SC-CTSI's or Keck's at USC). REDCap issues API tokens **per user, per project**, usually after an administrator approves them, and many institutions forbid shared service accounts.

## Decision

### 1. One connection per REDCap project, owned by a W4H project, with the Admin's own token

- A project Admin enters the **REDCap API address** (any instance) and **their own API token** for that REDCap project. W4H checks both against REDCap before saving them.
- The token is stored **encrypted under `TOKEN_SECRET`** (AES-256-GCM, the same helper as API keys) in `w4h.redcap_connections`. It is never returned to the browser, logged or audited.
- **Export rights are enough** for phase 1. If a token is revoked in REDCap, syncs fail with REDCap's message.
- **Addresses:** only `https://` addresses ending in `/api/` are accepted. Because the API server calls this address on an Admin's behalf, private network addresses are refused, which protects the database and cloud metadata services. An institution whose REDCap sits on a private network sets `W4H_REDCAP_ALLOW_PRIVATE=1`. `W4H_REDCAP_ALLOW_HTTP=1` exists for local testing only.
- **Access:** everyone on the project sees each connection's status. Only project Admins connect, map, sync and disconnect, and syncing also needs ingest rights on the target dataset (ADR-022 §3).

### 2. The Admin maps fields from the data dictionary; identifiers are never imported

W4H reads REDCap's **data dictionary**: field names, labels, instruments, types and REDCap's *identifier* flag. It never reads values for this step, so the dictionary is safe to show, and later to give the AI to propose a mapping (ADR-024 pattern). The Admin chooses:

| Choice | Becomes |
|---|---|
| **Wearable subject id** (optional): the REDCap field holding the id the device files use, such as a Fitbit user id | `subjects.id`, the join key to the wearable data. Without it, the REDCap record id is used. |
| **Enrollment start and end** (date fields) | `subjects.start_date`, `subjects.end_date`, which wear compliance already uses |
| **Arm or group** | `subjects.arm` |
| **Other subject fields** (age, sex, BMI…) | Extra columns on `subjects` |
| **Dated instruments**: an instrument, the field that dates each entry, and the values to keep | A `redcap_<instrument>` signal with `id`, `record_id`, `ts`, the event and repeat instance, and the values |

- **Identifiers:** fields REDCap marks as identifiers are refused, and refused again at every sync, so flagging a field in REDCap later stops its import. Marking direct identifiers (name, MRN, contact, address, birth date) in REDCap is the study's responsibility; the guide says so.
- **Column names:** a REDCap field whose name clashes with a column W4H adds itself (`id`, `arm`, `ts`…) is stored as `redcap_<name>`.
- **Types:** numbers stay numeric, dates stay dates, everything else is text. Exports use raw coded values, so arm `1` stays `1`.

> Amended by [ADR-039](ADR-039-study-timeline-and-endpoints.md) §2d: data stays as raw codes, but the sync also keeps each mapped field's label, choices (code → label), validation and unit in the table's column dictionary, so W4H shows arm `1` as "Control".

### 3. Dates are imported as recorded

Dates are not shifted, so a REDCap visit lines up with that day's device data, whose timestamps are already real. Holding identifiable dates is a matter for the study's IRB and protocol, as it already is for the wearable data (ADR-031 makes each pilot tester responsible for data on their install).

### 4. Sync copies the mapped fields into the dataset; REDCap stays the source of truth

- **Sync now** exports only the mapped fields (never identifiers or unmapped fields). It builds the tables, then **replaces** them in the target dataset through the existing ingest path. That registers them in `w4h.tables` as GeoMTS signals, records provenance (REDCap host, project id, sync time), and applies the ingest ACL.
- **Replace, not incremental**, for phase 1. It's simple, it picks up deletions and corrections, and pilot-sized projects are small. An instrument with no rows left in REDCap is emptied in W4H.
- **The W4H copy is read-only.** Edits happen in REDCap and arrive at the next sync.
- **Collision with an existing `subjects` signal:** a REDCap `subjects` takes over the dataset's signal of that name (for example the one a Fitbit export brought). REDCap is the better roster.
- **Records without a wearable id** are left out of the tables and counted ("unlinked") in the sync result, which helps reconciliation.
- **Run in the API, not as a contribution.** The token stays inside the API process, it works in the Docker image without Python, and scheduled syncs later need the server anyway. This is a platform integration (R-01–R-07), not a catalog contribution.

### 5. Audit and usage

`redcap.connect`, `redcap.mapping.update` (field names, never values), `redcap.sync` (status, record and row counts, or the error) and `redcap.disconnect` go to the audit log (R-05). Each sync also records a `redcap.sync` usage event with its duration and row count, for the pilot's data-integration measures. Disconnecting forgets the token; data already imported stays.

### 6. Phase 2: writing results back to REDCap (design)

- **Use:** put W4H summaries into REDCap fields the study created for them, for example wear-compliance % and MET-hours per subject, or per visit window in longitudinal projects, so the study's main analysis has them without manual re-entry.
- **Rules:**
  - It needs a token with **import** rights, which REDCap admins grant more cautiously, and is stored the same way.
  - It writes **only fields the Admin maps as W4H outputs**, never REDCap fields W4H didn't create the mapping for. It never deletes records, and never creates them unless the Admin turns that on.
  - It shows a **preview** of exactly the values that will change, and requires confirmation.
  - Every write is audited with the fields and record count, never values.
  - Values come from contributions or platform summaries (ADR-023, ADR-019), never from the AI.
- Built after phase 1 is proven with pilot PIs.

## Amendment A1 — free-text fields and record ids (2026-12-16)

**Status:** Draft (not built)

**Context.** §2 refuses only the fields REDCap flags as identifiers. Two gaps remain. A free-text field that nobody flagged ("comments", "notes", "other, specify") can hold names, phone numbers or dates, and W4H imports it if an Admin maps it. And the sync always copies REDCap's `record_id` as a column (`lib/redcap.js`), even when a wearable subject id is the join key; at some sites the record id is close to a medical record number.

**Decision.**

1. **Free text is refused unless the Admin allows it, field by field.** Free text means `notes` (paragraph) fields and `text` fields with no validation. Text fields validated as email, phone or postal code are treated as identifiers even when not flagged, and cannot be allowed. This follows the same field types REDCap's own de-identified export option removes.
   - The field mapped as the **wearable subject id** is exempt: it is the join key, usually unvalidated text, and is stored as `id`.
   - To allow a free-text field, the Admin ticks **Allow free text** for it and confirms that the field has been checked and holds no identifiers. The choice is stored in the mapping, audited with `redcap.mapping.update` (field names only) and shown on the REDCap card.
   - The check runs again at every sync, so a field whose type changes in REDCap is refused until it is allowed again.
2. **`record_id` is not copied when a wearable id is mapped.** The `subjects` table then holds only the wearable id. The Admin can turn on **Keep REDCap record id** (for example to reconcile with REDCap by hand), and that choice is audited too. When no wearable id is mapped, the record id is the subject id, as now, and the guide says not to use record ids that encode a medical record number.
   - Write-back (§6) needs the record id. It looks up wearable id → record id from REDCap inside the API process at write time and does not store it.

**Consequences.**

- Existing mappings that include unflagged free-text fields fail their next sync with a message naming the fields, until the Admin allows or removes them. The guide explains the step.
- Fewer identifiers can reach W4H by accident. Flagging identifiers in REDCap remains the study's responsibility (§2): these guards catch the common unflagged cases, not all of them.
- MVP rows R-12 and R-13.

## Alternatives considered

| Alternative | Why not |
|---|---|
| One W4H service account and token per institution | Many REDCap policies forbid service accounts. It would also read every project that account can see, not just the PI's. |
| Query REDCap live at analysis time instead of copying | Analyses run as SQL inside the database (ADR-023) and can't join to a remote API. It would also be slow and fail whenever REDCap is down. |
| Import everything, filter later | Imports identifiers and unneeded fields, against minimum necessary. |
| Shift dates | Breaks alignment with device timestamps, which are the point of the integration. |
| A Python importer contribution (ADR-022 `run.sh`) | The token would leave the API process, and the Docker image has no Python yet (D-31). |
| Incremental sync (`dateRangeBegin`) now | Misses deletions and needs REDCap's logging. Planned for R-04 scheduled syncs. |

## Consequences

- REDCap connection status sits on **Project datasets** for every project member.
- Wear compliance picks up REDCap enrollment windows with no change, once **Enrollment start/end** and **Wearable subject id** are mapped.
- ADR-021 attribute filters (age, sex, arm) can now be built on `subjects`. That's separate work.
- Each PI obtains their own API token from their REDCap administrators. The SC-CTSI pilot has a to-do for that process.
- Open: scheduled and incremental syncs (R-04), more than one REDCap project into one dataset (works, but they share `subjects`), REDCap file fields (not imported), and Data Access Groups (the token's own visibility applies).
