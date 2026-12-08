---
title: SC-CTSI pilot plan
description: For the W4H team. How the SC-CTSI pilot (MVP milestone M8) runs remotely with PIs on their own computers — where things live, kits, sessions, test scripts, measures and data handling. Draft; protocol details to fill in.
updated_by: nocera@usc.edu
updated_at: 2026-11-29T00:00:00.000Z
---

**Status:** Draft, 2026-11-29. Placeholders marked ⟨…⟩ come from the SC-CTSI protocol and the IRB.  
**Milestone:** [MVP](mvp.md) §17 **M8**, *Pilot evaluation with trial researchers* (target January 2027).  
**Relates to:** [ADR-031](ADR-031-builtin-database-install-mode.md) (pilot package, mail relay, usage log), [Pilot mail relay runbook](pilot-mail-relay-runbook.md), [Install W4H on your computer](../guide/install-on-your-computer.md), MVP *Study assessments → platform surfaces*.

This repository is public and ships as in-app Help. **No PI names, emails, install ids or session records go in this file.** They live in the private places listed below.

---

## 1. Goal

Each participating PI installs W4H on their own computer and runs a set of scripted tasks in remote sessions. The pilot produces descriptive measures for the SC-CTSI protocol's Study Assessments ⟨protocol §…⟩: system performance, data integration, workflow performance, usability, knowledge transfer and documentation quality. The mapping is in [MVP, Study assessments](mvp.md).

- **Participants:** ⟨N⟩ PIs (or their study staff) running wearable studies, recruited per ⟨protocol §…⟩.
- **Schedule:** setup in December 2026, sessions in January 2027, analysis in February 2027 ⟨adjust⟩.
- **Team roles:** ⟨coordinator⟩ owns the roster and kits; ⟨facilitators⟩ run sessions; ⟨analyst⟩ matches logs to times.

## 2. Where things live

| What | Where | Access |
|---|---|---|
| This plan and the test scripts | `w4h-docs/dev/sc-ctsi-pilot-plan.md` | Public |
| **Roster**: PI, lab, consent status, session dates, kit sent, install id | Private **SC-CTSI pilot** Google Sheet in the W4H account | W4H team |
| Relay tokens and allowed recipients | Relay Sheet (runbook) | W4H team |
| **Kit** (Compose file and the shared `.env`, zipped) | One `w4h-kit.zip`, emailed to each PI; the W4H team keeps the sent copy | Pilot PIs and the W4H team |
| **Task times, SUS and feedback** | **REDCap** project ⟨name⟩ | W4H team, per IRB |
| **Usage logs** received by email | The `TELEMETRY_TO` mailbox, saved to a private analysis folder | W4H team |
| Consent and IRB records | Per protocol ⟨REDCap or IRB system⟩ | Per IRB |

The **install id** in each usage log's header links a log to a PI. Record it in the roster when the first log arrives, never in this repository.

## 3. Preparing the kit

All PIs get the **same kit** with one shared relay token. Usage logs still tell installs apart by their install id; the relay **Log** tab does not (every send is under the one token).

Once, the coordinator:

1. Issues one relay token: relay Sheet → **W4H relay → Issue token**, named `pilot`. Set its **daily_limit** in **Testers** to cover every PI together (for example 300; the default 30 is per token). Gmail's own limit still applies (100 recipients a day on a consumer account).
2. Makes the `.env` from `w4h-docker/kit.env.example`:
   - `W4H_IMAGE` / `W4H_VERSION`: already `nocera/w4h` and `pilot`.
   - `W4H_MAIL_RELAY_URL`: the relay's `/exec` URL.
   - `W4H_MAIL_RELAY_TOKEN`: the shared token.
   - `TELEMETRY_TO`: the W4H team mailbox for usage logs.
   - `HELP_EMAIL`: the mailbox for **Report an issue**.
   - Both mailboxes must be on the relay Sheet's **Allowed** tab. Addresses one PI needs go on **Allowed** too (a per-token **extra_allowed** now applies to everyone).
3. Zips `docker-compose.pilot.yml` and the `.env` together as `w4h-kit.zip` (a zip keeps the hidden `.env`, which mail clients may drop or rename on its own).

For each PI: add them to the roster with a study code (for example `P01`), email them the zip with the install guide link, and propose the session times.

**Replacing the token** (if the kit leaks): issue a new token, revoke the old one, and email every PI the new value. Each PI replaces `W4H_MAIL_RELAY_TOKEN` in their `.env` and runs the same `up -d --wait`; data is kept. Email stops for every install until they do.

A new release does not need a new kit: PIs run the same `up` command and get the new `:pilot` images. Send a new kit only when `docker-compose.pilot.yml` or the `.env` changes.

**Before the first kit goes out:** the pilot images are published, the relay is live, and a full dry run on a clean Mac and a clean Windows computer passes (install, sign-up, email code, Send to W4H team).

## 4. Sessions (remote)

Step-by-step instructions for running a session, including what to say, hints and troubleshooting: [SC-CTSI pilot facilitator guide](sc-ctsi-pilot-facilitator-guide.md). Participants get the goals only: [Pilot tasks](../guide/sc-ctsi-pilot-tasks.md).

**Session A, install, about a week before (30 minutes, optional call).** The PI installs from the kit; this is task T1, timed. Confirm they reached the app, saved the recovery record, and received an email sign-in code.

**Session B, tasks (about 60 minutes, Zoom with screen sharing), T2–T10:**

1. The facilitator records in REDCap: study code, and the date and time zone.
2. For each script below, the facilitator records the **start and end time** in REDCap, plus completed / completed with help / not completed, and notes. Record times to the minute in **local time with the time zone**. Logs are in UTC.
3. Afterwards, the PI presses **Profile → Usage export → Send to W4H team**, and the coordinator checks it arrived.
4. The PI completes the SUS and feedback form in REDCap ⟨instrument names⟩.

Sessions without a call: the PI follows the scripts alone and records their own start and end times in the REDCap form.

**Data during sessions:** use the bundled **sample packages** unless the protocol and IRB allow a PI's own study data ⟨protocol §…⟩. The usage log is pseudonymous and holds no participant data, but screen sharing can show it, so don't record sessions unless consent covers it.

## 5. Test scripts (draft)

Each script is one timed task. The **Log** column says what to look for in the usage log between the recorded times.

| # | Task | Success when | Log | Measures |
|---|---|---|---|---|
| T1 | Install from the kit, sign up, save the recovery record | App open, signed in as Admin | `setup.complete`; first sign-in | Knowledge transfer (time to first use) |
| T2 | Create a project and link a new dataset | Project shows the dataset | Project and dataset requests | Workflow |
| T3 | Load the Fitbit sample package into the dataset | Dataset shows tables and stats | Import run events: rows, duration, outcome | Data integration, performance |
| T4 | Chart heart rate for one subject (**Explore signals**) | A chart is shown | Analytics series requests, latency | Workflow, performance |
| T5 | Add **Compute METs** with **Add analysis**, and run it | Card shows output present | Contribution run events | Workflow, data integration |
| T6 | Compare three subjects against the rest (**Cohort comparison**) | Results and chart shown | Cohort analytics requests | Workflow |
| T7 | Find how to get an API key, using Help or the AI chat | PI can say where it is | Docs or AI chat requests | Documentation quality, knowledge transfer |
| T8 | **Open as notebook** for one analysis (optional, for PIs who use Python) | `.ipynb` downloaded and opened | Notebook export request | Knowledge transfer |
| T9 | Write a project page describing the study | Page saved | Project page requests | Documentation quality (project) |
| T10 | Send feedback with **Report an issue** | Email received | Report request | Usability (unprompted feedback) |

Tasks need no prior W4H training. The facilitator helps only when asked, and records it.

## 6. Measures and analysis

Analyses are descriptive ⟨protocol §XIII⟩. Per PI and per task:

- **Completion:** from REDCap.
- **Time on task:** the REDCap start and end times. The log confirms the activity falls inside that window.
- **Performance:** request latency p50/p95 and error rate (`status` ≥ 400), from the log rows in the window.
- **Data integration:** import outcome, rows and duration (T3), and METs run outcome (T5).
- **Usability:** SUS score and feedback, from REDCap.
- **Knowledge transfer:** T1 duration, help requests, and T7 and T8 outcomes.

To match logs to times, keep rows from that PI's install (by install id) whose UTC `timestamp` falls between the task's start and end, converted to UTC. Each sent log holds the install's full history, so use the newest one.

## 7. Open items

- [ ] Protocol section references, number of participants, eligibility and consent wording ⟨protocol⟩.
- [ ] IRB determination, and whether PIs may load their own study data.
- [ ] REDCap project: session form (study code, task times, outcome, notes), SUS, feedback.
- [ ] Pilot images published to a registry, and `W4H_IMAGE` / `W4H_VERSION` in kits.
- [ ] Relay set up (runbook); `TELEMETRY_TO` and `HELP_EMAIL` mailboxes chosen, in kits, and allowed on the relay.
- [ ] Dry run on clean Mac and Windows computers.
- [ ] **REDCap API tokens (Luciano with SC-CTSI):** agree the process for pilot PIs to get API export rights and a token on their REDCap projects (SC-CTSI REDCap or Keck HIPAA REDCap; contact support@sc-ctsi.org). Confirm the instances' API addresses, and try one real connection and sync ([ADR-033](ADR-033-redcap-connection.md), [guide](../guide/connect-redcap.md)).
- [ ] MVP D-19b–D-19d (richer usage events, knowledge-transfer and usability summaries) are Todo. This plan does not depend on them: times come from REDCap and the log holds the raw events.
