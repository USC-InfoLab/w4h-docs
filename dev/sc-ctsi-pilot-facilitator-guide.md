---
title: SC-CTSI pilot facilitator guide
description: For W4H facilitators. How to run a remote SC-CTSI pilot session step by step — preparation, what to say, timing and recording each task, when and how to help, the log send, the survey, and what to do afterwards.
updated_by: nocera@usc.edu
updated_at: 2026-12-02T00:00:00.000Z
---

**Use with:** [SC-CTSI pilot plan](sc-ctsi-pilot-plan.md) (goals, kits, measures) and the participant [task cards](../guide/sc-ctsi-pilot-tasks.md). Placeholders ⟨…⟩ come from the protocol.

Never write participant names, emails or install ids here or in any repository. Use the study code (for example `P01`) and record everything else in REDCap and the private roster.

---

## Two sessions per participant

| Session | Length | Tasks | When |
|---|---|---|---|
| **A. Install** | 30 minutes, optional call | T1 | About a week before session B |
| **B. Tasks** | About 60 minutes, Zoom with screen sharing | T2–T10 | The agreed date |

T1 is timed in session A, since installing takes a while and depends on the participant's computer. Without a call, the participant records the T1 times themselves in the REDCap form.

## Before each session

- [ ] Roster: kit shared, consent recorded ⟨per protocol⟩, study code assigned.
- [ ] REDCap: session record created for the study code ([fields](#redcap-session-form)).
- [ ] Zoom link sent with the time **and time zone**. Recording only if consent covers it.
- [ ] Your clock is correct (automatic time on). Logs are in UTC; you record local time and the time zone.
- [ ] For session B: session A done, and the participant can sign in and received an email code.
- [ ] Task cards open, ready to paste into the Zoom chat one at a time.

## Opening (read aloud, about 3 minutes)

> Thanks for helping with the W4H pilot. We're testing the software, not you, so anything that's hard is useful for us to see.
>
> I'll give you one task at a time. Please think aloud as you work: say what you're looking for and what you expect. I'll mostly stay quiet. If you're stuck, say so and I'll help, but try first.
>
> We use only the sample data that comes with W4H, not your study data. You can stop at any time.
>
> At the end you'll send us W4H's usage log, which has no names or study data, and fill in a short survey. Any questions?

Then ask them to share their screen, with only the browser window if they prefer.

## Running each task

1. Paste the task card into the Zoom chat and read it aloud.
2. Say **"Please start now"**, and record the **start time** in REDCap.
3. Watch and take notes. Don't explain, point or confirm while they work.
4. **Help only in steps**, and record each one:
   - **Hint 1, after they ask or about 3 minutes stuck:** name the area ("It's on the project page").
   - **Hint 2:** name the control ("Look for **Add analysis**").
   - **Hint 3:** walk them through it. The outcome then becomes *completed with help*.
5. The task ends when they say they're done, or at the **time cap** (10 minutes unless noted). Record the **end time**.
6. Record the outcome:
   - **C:** completed without help.
   - **CH:** completed with help (note the highest hint).
   - **NC:** not completed (stopped, or hit the time cap).

   Add a one-line note on what was hard.
7. If a task fails in a way that blocks the next one (for example no data loaded), do that step yourself by screen-control or instructions, record that, and continue.

## Tasks (facilitator notes)

The participant sees only the goal ([task cards](../guide/sc-ctsi-pilot-tasks.md)). The **expected path** below is for you, to recognise success and give hints.

**T1. Install and sign up** (session A, cap 30 minutes)
- *Expected path:* Docker Desktop running → open a terminal in the kit folder → check the hidden `.env` is there → check the image file's SHA-256 → `docker load -i w4h-pilot-<release>-amd64.tar.gz` → `docker compose -f docker-compose.pilot.yml up -d --wait` → http://127.0.0.1:5180 → **Create your account** → save or download the recovery record ([install guide](../guide/install-on-your-computer.md)).
- *Success:* signed in to W4H, and the recovery record saved.
- *Common issues:* Docker Desktop not started; the command run outside the kit folder; `docker load` skipped (`pull access denied for w4h-db`); the browser opened before the command finished. See [Troubleshooting](#troubleshooting).

**T2. Create a project with a new dataset**
- *Expected path:* **+ New project** → name → open it → **Project datasets** → **Create a new dataset…**
- *Success:* the project shows one (empty) dataset.

**T3. Load the Fitbit sample data**
- *Expected path:* **Project datasets** → pick the dataset → **Select importer…** → **Sample package** → Fitbit sample → run → wait for the progress bar.
- *Success:* the dataset shows tables and stats (subjects, weight, heart rate, calories). Cap: 15 minutes, which includes the load time.

**T4. Chart heart rate for one subject**
- *Expected path:* **Project analytics** → pick the dataset → **Explore signals** → heart rate → one subject.
- *Success:* a heart-rate chart is shown.

**T5. Add and run the METs analysis**
- *Expected path:* **Project analytics** → **Add analysis** → **Compute METs** (marked *Creates data*) → **Add** → **Run** on its card.
- *Success:* the card shows the output `mets_computed` *in this dataset* and the last run *succeeded*.

**T6. Compare three subjects with everyone else**
- *Expected path:* **Cohort comparison** card → pick three subject IDs → control "everyone else" → run.
- *Success:* comparison results and a chart are shown.

**T7. Find out how to get a personal API key**
- *Expected path:* Help (the docs), or the AI chat → Profile → API keys.
- *Success:* the participant says where the key is and what it's for. Record which route they used (Help, AI chat, or exploring).

**T8. Open an analysis as a notebook** (optional: only for participants who use Python; otherwise record *skipped*)
- *Expected path:* **Open as notebook** on any analysis card → the `.ipynb` downloads → open it in Jupyter or VS Code.
- *Success:* the notebook opens. Running it is not required.

**T9. Write a project page describing the study**
- *Expected path:* project → pages → **+ New page** → title and a few lines → save.
- *Success:* the page is saved and shown in the project.

**T10. Send us feedback from inside W4H**
- *Expected path:* account menu → **Report an issue** → write → send.
- *Success:* the send is confirmed. You check it arrived at the `HELP_EMAIL` mailbox after the session.

## Closing (about 10 minutes)

1. **Send the log.** Ask them to open **Profile → Usage export → Send to W4H team**, check the preview, and send. Note the time. Before ending the call, confirm the email arrived at the W4H team mailbox.
2. **Survey.** Send the REDCap survey link (SUS and feedback ⟨instruments⟩) and stay on the call while they fill it in, unless they prefer to do it later.
3. **Debrief** (record answers in REDCap):
   - What was the hardest part?
   - What would you use W4H for in your own study?
   - Was anything missing that you expected?
4. Thank them, and say what happens next ⟨for example, a follow-up session or results summary⟩.

## After the session (same day)

- [ ] REDCap record complete: every task has start, end, outcome and notes.
- [ ] Usage log saved to the private analysis folder. If this is the participant's first log, record its **install id** (in the file header) against the study code in the roster.
- [ ] **Report an issue** email received.
- [ ] Bugs filed as GitHub issues in the right repo, with no names, emails, screenshots of personal data or install ids. Refer to the study code only if needed, and only in private notes.
- [ ] Roster updated: session done, follow-ups.

## Troubleshooting

| Problem | Try |
|---|---|
| The page doesn't open at 127.0.0.1:5180 | Is Docker Desktop running? Re-run the command in the kit folder and wait until it finishes. |
| `docker` is not recognised | Docker Desktop isn't installed or not started. Restart the terminal after installing. |
| `pull access denied for w4h-db` (or `w4h-api`, `w4h-app`) | The image file isn't loaded. In the kit folder, run `docker load -i <image file>`, then the `up` command again. |
| No email sign-in code arrives | Check the relay Sheet's **Log** tab for their tester id. `unauthorized` means their `.env` token is wrong or revoked. `rate_limited` means their daily limit; `gmail_quota` means the W4H account's Gmail quota for the day. Meanwhile, sign in with the password. |
| "Daily email limit reached for this installation" | Raise their **daily_limit** in the relay Sheet, or wait until 00:00 UTC (4 pm Pacific). |
| "The W4H relay has used up today's Gmail quota" | Every install is affected. Wait until Gmail's quota resets; check it with **W4H relay → Show today's remaining Gmail quota**. |
| **Send to W4H team** is greyed out | `TELEMETRY_TO` is missing from their `.env`, or the mailbox isn't on the relay's **Allowed** tab. Use **Download usage** and have them send the file through their private folder instead. |
| Sample import fails | Note the error, then retry once. If it fails again, record NC, load it yourself after the session, and file a bug. |
| They forgot their password | Use **Sign in with email code** on the login screen. If email isn't working either, the W4H team can reset it from the kit folder with `docker compose -f docker-compose.pilot.yml exec api node bin/w4h reset-password` (break-glass: record it per the HIPAA process). |
| Data looks gone after a restart | Never run `docker compose down -v`. If they did, the data is gone; the backups are in the `w4h_backups` volume. Contact the W4H team before doing anything else. |

## REDCap session form

Fields for the ⟨REDCap project⟩ session instrument:

- Study code, session (A or B), date, time zone, facilitator, mode (moderated or self-run).
- For each task T1–T10: start time, end time, outcome (C / CH / NC / skipped), highest hint (0–3), notes.
- Log sent (yes or no, and the time), Report an issue received (yes or no).
- Debrief answers (three free-text fields).
- SUS and satisfaction ⟨instrument⟩, as a separate survey linked to the study code.
