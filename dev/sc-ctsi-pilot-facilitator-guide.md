---
title: SC-CTSI pilot facilitator guide
description: For W4H facilitators. How to run the SC-CTSI pilot — the readiness step with research assistants, training, support during independent use, the log send, survey and debrief.
updated_by: nocera@usc.edu
updated_at: 2026-12-27T00:00:00.000Z
---

**Use with:** [SC-CTSI pilot plan](sc-ctsi-pilot-plan.md) (stages, kits, measures), the [information sheet](../guide/sc-ctsi-pilot-information.md) and [Pilot tasks](../guide/sc-ctsi-pilot-tasks.md).

Never write participant names, emails or install ids here or in any repository. Use the study code (for example `P01`) and record everything else in REDCap and the private roster.

---

## Readiness with RAs

RAs are not participants: help freely, and record problems to fix, not scores. Ask them to use their own de-identified data.

RAs follow [Pilot readiness for research assistants](../guide/sc-ctsi-pilot-readiness.md). Go through it with them as needed. Things to watch:

- **Install:** Docker Desktop must be running, and the command must be run in the kit folder.
- **Import:** with **Choose folder**, Chrome asks “Upload N files to this site?”. “This site” is W4H on their own computer.
- **Report an issue** and **Send to W4H team:** check that both emails arrive.

Participants start when the [exit checks](sc-ctsi-pilot-plan.md#4-stages-and-sessions) pass.

## Training (about 1 hour)

- [ ] Roster updated, kit ready, Zoom link sent with the time and time zone. No recording.

Agenda:

1. W4H and what the pilot is for. We are testing the software, not them.
2. Installation on their computer.
3. Demonstration: importing data, adding analyses, charts and saving results.
4. Practice on sample data.
5. Questions.
6. Independent use: 2–4 hours over 1–2 weeks with their own de-identified data, how to ask for help, and what to send at the end.

## Installation (about 30 minutes)

The participant installs by following the guide. Help if asked. Check that they can sign in, saved the recovery record and received an email sign-in code.

## During independent use

- Answer when asked. Record the date, the study code, the question and the answer in the support notes.
- Don't ask them to send data or screenshots that show it.
- File bugs as GitHub issues with no names, emails or install ids.

## Debrief and survey (about 1 hour)

1. **Send the log:** **Profile → Usage export → Send to W4H team**, after checking the preview. Confirm it arrived. Record the **install id** from the send email against the study code.
2. **Survey:** send the REDCap link ([questions](sc-ctsi-pilot-plan.md#5-survey-and-debrief)).
3. **Interview:**
   - Describe your experience using W4H. What worked well?
   - Were any features confusing or difficult?
   - Did W4H help you manage or analyse data more efficiently?
   - What would make it more useful for clinical research?
4. Thank them and say what happens next.

## Troubleshooting

| Problem | Try |
|---|---|
| The page doesn't open at 127.0.0.1:5180 | Is Docker Desktop running? Re-run the command in the kit folder and wait until it finishes. |
| `docker` is not recognised | Docker Desktop isn't installed or not started. Restart the terminal after installing. |
| No email sign-in code arrives | Check the relay Sheet's **Log** tab for their tester id. `unauthorized` means their `.env` token is wrong or revoked. `rate_limited` means a daily limit. Meanwhile, sign in with the password. |
| "Daily email limit reached" | Raise their **daily_limit** in the relay Sheet, or wait until the next day. |
| **Send to W4H team** is greyed out | `TELEMETRY_TO` is missing from their `.env`, or the mailbox isn't on the relay's **Allowed** tab. Use **Download usage** and have them send the file through their private folder instead. |
| An import fails | Note the error and the file type, not the data. Ask them to retry once, then file a bug. |
| They forgot their password | Use **Sign in with email code** on the login screen. If email isn't working either, the W4H team can reset it from the kit folder with `docker compose -f docker-compose.pilot.yml exec api node bin/w4h reset-password` (break-glass: record it per the HIPAA process). |
| Data looks gone after a restart | Never run `docker compose down -v`. If they did, the data is gone; the backups are in the `w4h_backups` volume. Contact the W4H team before doing anything else. |

