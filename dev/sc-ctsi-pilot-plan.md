---
title: SC-CTSI pilot plan
description: For the W4H team. How the SC-CTSI pilot (MVP milestone M8) runs — the readiness step with research assistants, then training, independent use and debrief with participants, plus kits, measures and data handling. Draft.
updated_by: nocera@usc.edu
updated_at: 2026-12-27T00:00:00.000Z
---

**Status:** Draft, 2026-12-27. Placeholders marked ⟨…⟩ are still to be filled in.
**IRB:** the project was determined **not to meet the definition of human subjects research** (notice of regulatory determination, filed in iStar). If what the pilot does changes from what was submitted, check with the IRB again.  
**Milestone:** [MVP](mvp.md) §17 **M8**, *Pilot evaluation with trial researchers* (target January 2027).  
**Relates to:** [ADR-031](ADR-031-builtin-database-install-mode.md) (pilot package, mail relay, usage log), [Pilot mail relay runbook](pilot-mail-relay-runbook.md), [Install W4H on your computer](../guide/install-on-your-computer.md), MVP *Study assessments → platform surfaces*.

This repository is public and ships as in-app Help. **No PI names, emails, install ids or session records go in this file.** They live in the private places listed below.

---

## 1. Goal

Find out whether clinical research teams can install W4H and use it on their own wearable data, and where it falls short. The pilot produces descriptive measures for the SC-CTSI protocol's *Study Assessments and Measures* (protocol v1, 2026-07-10, §V; analysis in §VI and §XIII): system performance, data integration, workflow performance, usability, knowledge transfer and documentation quality. The mapping is in [MVP, Study assessments](mvp.md).

It runs in two stages:

| Stage | Who | Purpose | Counts as study data |
|---|---|---|---|
| **0. Readiness** | Research assistants (RAs). **Not participants** | Check that W4H installs, takes their data and fits their needs; fix what doesn't | No |
| **1. Pilot** | About 5 participants: clinical researchers and research staff who work with wearables and have data collected | Training, installation, independent use, then debrief and survey | Yes |

Participants use **their own de-identified trial data** ([§4](#4-stages-and-sessions)). Each gets the [information sheet](../guide/sc-ctsi-pilot-information.md); there is no research consent form (see the IRB line above).

- **Schedule:** readiness first; participants start when the exit checks in §4 pass. Target ⟨January 2027⟩ for participants and ⟨February 2027⟩ for analysis.
- **Team roles:** ⟨coordinator⟩ owns the roster and kits; ⟨facilitators⟩ run training and debriefs; ⟨analyst⟩ analyses the logs.

## 2. Where things live

| What | Where | Access |
|---|---|---|
| This plan | `w4h-docs/dev/sc-ctsi-pilot-plan.md` | Public |
| **Roster**: participant, lab, session dates, kit sent, install id | Private **SC-CTSI pilot** Google Sheet in the W4H account | W4H team |
| Relay tokens and allowed recipients | Relay Sheet (runbook) | W4H team |
| **Kit** (Compose file and the shared `.env`, zipped) | One `w4h-kit.zip`, emailed to each RA or participant; the W4H team keeps the sent copy | RAs, participants and the W4H team |
| **Survey, debrief notes and support notes** | **REDCap** project ⟨name⟩ | W4H team, per IRB |
| **Usage logs** received by email | The `TELEMETRY_TO` mailbox, saved to a private analysis folder | W4H team |
| IRB determination notice | **iStar** | Study team |

The **install id** in the usage log's send email (and in a JSON export's header; the CSV itself has none) links a log to a person. Record it in the roster when the first log arrives, never in this repository.

## 3. Preparing the kit

Everyone gets the **same kit** with one shared relay token. Usage logs still tell installs apart by their install id; the relay **Log** tab does not (every send is under the one token).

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

For each person: add them to the roster (participants get a study code, for example `P01`; RAs do not), send them the kit email below, and propose the session time.

**Kit email.** Attach `w4h-kit.zip` and fill in the ⟨…⟩. The links point to the pilot branch; change them to `main` once it is merged.

> **Subject:** Your W4H pilot kit
>
> Hi ⟨name⟩,
>
> Attached is your W4H kit. Keep it to yourself: it lets your install send email through our mail service.
>
> ⟨**Participants:**⟩
> - What the pilot involves: https://github.com/USC-InfoLab/w4h-docs/blob/luciano/docker-pilot-install/guide/sc-ctsi-pilot-information.md
> - How to install: https://github.com/USC-InfoLab/w4h-docs/blob/luciano/docker-pilot-install/guide/install-on-your-computer.md
> - Your tasks, for after training: https://github.com/USC-InfoLab/w4h-docs/blob/luciano/docker-pilot-install/guide/sc-ctsi-pilot-tasks.md
>
> ⟨**Research assistants:**⟩
> - What to try: https://github.com/USC-InfoLab/w4h-docs/blob/luciano/docker-pilot-install/guide/sc-ctsi-pilot-readiness.md
> - How to install: https://github.com/USC-InfoLab/w4h-docs/blob/luciano/docker-pilot-install/guide/install-on-your-computer.md
>
> Once W4H is running, the same pages are under **Help**. Proposed time: ⟨date, time and time zone⟩.
>
> Thanks,
> ⟨sender⟩

**Replacing the token** (if the kit leaks): issue a new token, revoke the old one, and email everyone the new value. Each person replaces `W4H_MAIL_RELAY_TOKEN` in their `.env` and runs the same `up -d --wait`; data is kept. Email stops for every install until they do.

A new release does not need a new kit: they run the same `up` command and get the new `:pilot` images. Send a new kit only when `docker-compose.pilot.yml` or the `.env` changes.

**Before the first kit goes out:** the pilot images are published, the relay is live, and a full dry run on a clean Mac and a clean Windows computer passes (install, sign-up, email code, Send to W4H team).

## 4. Stages and sessions

Step-by-step instructions: [SC-CTSI pilot facilitator guide](sc-ctsi-pilot-facilitator-guide.md).

### Stage 0: Readiness (RAs)

RAs set W4H up and try it on their own de-identified data, working with the W4H team. Help, questions and fixes are expected. Nothing from this stage is reported as a study result.

Participants start when all of these pass:

- [ ] Installs from the kit on the computers the teams use (Mac and Windows).
- [ ] Their data files import, with the right subjects, signals and times.
- [ ] The analyses their study endpoints need are available, or the gap is written down and agreed.
- [ ] They can make a chart or write-up and save it.
- [ ] Install guide and Help answer the questions they had.

### Stage 1: Pilot (participants)

As described in the IRB submission (protocol and study instruments). Meetings are on Zoom or at USC.

| Step | Length | What happens |
|---|---|---|
| Training | About 1 hour | Introduction, live demonstration, practice on sample data, questions, how independent use works |
| Installation | About 30 minutes | The participant installs from the kit, with help if asked |
| Independent use | 2–4 hours over 1–2 weeks | Their own de-identified trial data: import it, run the analyses their endpoints need, make a chart or summary, save the results, note problems ([Pilot tasks](../guide/sc-ctsi-pilot-tasks.md)) |
| Debrief and survey | About 1 hour | Send the usage log, fill in the survey, debrief interview |

**Data:** only de-identified (or synthetic) data, on the participant's own computer and under their institution's rules. It stays in their W4H install. The usage log holds no participant data or dataset names, and AI chat does not send dataset rows to the AI provider ([AI chat](../guide/ai-chat.md)). Screen sharing can show data, so ask people to close it first, and don't record sessions.

## 5. Survey and debrief

**Survey** (REDCap, ratings 1–5 unless noted):

1. Ease of installing and setting up W4H.
2. How intuitive data import and analysis were.
3. Errors or problems met (open).
4. How useful the documentation was for the tasks.
5. Likelihood of using W4H in future research.
6. Comments or suggestions (open).

**Debrief interview:** what worked well; what was confusing or difficult; whether W4H helped manage or analyse data more efficiently; what would make it more useful for clinical research.

## 6. Measures and analysis

Analyses are descriptive ⟨protocol §XIII⟩. Per participant:

- **Usage and workflow:** from the usage log: what was done, when, and how long requests and runs took.
- **Errors:** log rows with `status` ≥ 400 and failed runs, plus the problems the participant notes.
- **Performance:** request latency p50/p95 and error rate.
- **Data integration:** import and analysis run outcomes, rows and duration.
- **Usability:** survey ratings, comments and debrief.
- **Knowledge transfer and documentation:** help requests during independent use, Help pages opened, and the documentation rating.

Independent use is not watched, so there are no timed tasks: task start and end are estimated from log timestamps. Each sent log holds the install's full history, so use the newest one.

## 7. Open items

- [ ] Recruitment protocol section and eligibility ⟨protocol⟩.
- [x] IRB determination: not human subjects research.
- [ ] Confirm that estimating task times from the usage log satisfies the *Software Logs / Usage Tracking Form* in the study instruments.
- [ ] Review the information sheet and the pilot tasks page.
- [ ] Name the RAs and schedule stage 0.
- [ ] Update the study instruments' screenshots (they show the old prototype) if participants will see them.
- [ ] REDCap project: survey, debrief notes.
- [ ] Pilot images published to a registry, and `W4H_IMAGE` / `W4H_VERSION` in kits.
- [ ] Relay set up (runbook); `TELEMETRY_TO` and `HELP_EMAIL` mailboxes chosen, in kits, and allowed on the relay.
- [ ] Dry run on clean Mac and Windows computers.
- [ ] **REDCap API tokens (Luciano with SC-CTSI):** agree the process for pilot PIs to get API export rights and a token on their REDCap projects (SC-CTSI REDCap or Keck HIPAA REDCap; contact support@sc-ctsi.org). Confirm the instances' API addresses, and try one real connection and sync ([ADR-033](ADR-033-redcap-connection.md), [guide](../guide/connect-redcap.md)).
- [ ] MVP D-19b–D-19d (richer usage events, knowledge-transfer and usability summaries) are Todo. This plan does not depend on them.
