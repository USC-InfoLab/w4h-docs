---
title: Pilot mail relay runbook
description: For the W4H team. Set up the free Google Apps Script mail relay in the W4H Gmail account, issue and revoke tester tokens, allow recipients, and troubleshoot. Testers never hold the Gmail password.
updated_by: nocera@usc.edu
updated_at: 2026-12-02T00:00:00.000Z
---

Pilot installs send email through a relay that the W4H team runs, so that the W4H Gmail account's credentials never reach a tester ([ADR-031](ADR-031-builtin-database-install-mode.md) §7). This page uses the **Google Apps Script** relay: free, no server, no card. Code: `w4h-api/apps-script/mail-relay/` (with the clasp update procedure in its README).

The container relay in `w4h-docker/mail-relay/` follows the same contract (`README.md` there) if you outgrow Gmail's limit or want it on university infrastructure. It ignores request ids, so the API never retries it.

## What lives where

| Thing | Where | Who sees it |
|---|---|---|
| Gmail sign-in | Google, for the W4H account | W4H team only. No app password is needed: the script runs as the account. |
| Testers, tokens (hashed), daily limits | **Testers** tab of the relay Sheet | W4H team |
| Allowed recipients for everyone | **Allowed** tab | W4H team |
| What was sent (metadata only) | **Log** tab, one row per attempt: time, tester id, outcome, recipient count, domains, attachment count, request id, and the tester's recipients so far that day | W4H team. No subjects, bodies or addresses. |
| Each tester's count for today and recently sent request ids | Apps Script → **Project Settings → Script Properties**: `usage:<tester id>` and `sent:<tester id>` | W4H team. Read and written by the relay; no need to edit. |
| One tester's token | That tester's kit `.env` (`W4H_MAIL_RELAY_TOKEN`) | That tester's computer |

## How it works

1. An install's API posts each email to the kit's `W4H_MAIL_RELAY_URL` with the tester's token and a new **request id**.
2. The relay checks the token against **Testers**, then waits up to 10 s for any other send to finish (else `busy`).
3. If this tester already sent that request id, the relay answers "sent" again and sends nothing (`duplicate`). This is what makes the API's retry safe.
4. It checks the recipients against **Allowed** and the tester's **extra_allowed**, the message itself, the tester's **daily_limit** and Gmail's quota. Then it sends as the W4H account.
5. After a send it saves the tester's count for the day and the request id, and writes a `sent` row.

The API retries once when the relay could not be reached, the connection dropped, the relay was busy or hit an internal error, or Google answered with an error page. If the first attempt did send, the duplicate check stops the second; only a send the relay could not record (`sent_unrecorded`) can go out twice. It does not retry a refusal, a `send_error`, or a 30 s timeout. After a timeout or a dropped connection the user is told the message may still arrive, so they check before sending it again.

**Who sent what, and when:** filter the **Log** on a tester id (names are in **Testers**). `used_today` is that tester's running total of recipients for the UTC day. Usage logs sent with **Send to W4H team** are the `sent` rows with 1 attachment to the `TELEMETRY_TO` mailbox's domain.

The code, its tests and the exact rules are in `w4h-api/apps-script/mail-relay/` (README: *How a message travels*).

## Build a new relay (one-time, about 15 minutes)

Use this only to build a **new** relay from scratch, for example if you outgrow the pilot one. The pilot relay already exists and its address is in every kit: to change its code, go to *Updating the code later* below and the README in `w4h-api/apps-script/mail-relay/`, which binds clasp to the existing relay.

1. Sign in to the **W4H Gmail account**, turn on the Apps Script API at <https://script.google.com/home/usersettings> (clasp needs it), and create a Google Sheet named *W4H mail relay*.
2. **Extensions → Apps Script.** In **Project Settings**, copy the **Script ID**. Then push the code from `w4h-api/apps-script/mail-relay/` with clasp: sign in to clasp as the same W4H Gmail account, copy `.clasp.json.example` to `.clasp.json` with that Script ID, and run `npx @google/clasp@3.4.1 push -f`. A new script has nothing to lose, so the README's drift check does not apply yet. Without clasp, paste `Code.gs` and `appsscript.json` from that folder (tick *Show "appsscript.json" manifest file in editor* first). Save.
3. Reload the Sheet. A **W4H relay** menu appears. Choose **Set up sheets** and approve the permissions: send email as you, edit this spreadsheet, show dialogs. This creates the **Testers**, **Allowed** (with `usc.edu`) and **Log** tabs.
4. In Apps Script: **Deploy → New deployment → Web app**. Do this once, for the new relay only. *Execute as:* **Me**. *Who has access:* **Anyone**. Deploy, and copy the **Web app URL** (ends in `/exec`). That is `W4H_MAIL_RELAY_URL` for every kit.

   *Anyone* means anyone can reach the URL, but every request needs a valid tester token.
5. Add the W4H team mailboxes that installs send to on their own, as single addresses on **Allowed**: usage logs (`TELEMETRY_TO`) and **Report an issue** (`HELP_EMAIL`). Kits carry both addresses in their `.env`.

**Updating the code later:** follow *Ship a change* in `w4h-api/apps-script/mail-relay/README.md`. In short:

1. Check that nobody edited the live script in the web editor (the drift check prints `NO-DRIFT`).
2. Run `npx @google/clasp@3.4.1 push -f`, then `npx @google/clasp@3.4.1 update-deployment <AKfyc… ID from the kit URL> --description "w4h-api@<merged sha>"`. This keeps the same URL. Without `--description`, the version is saved with a blank description, and the rollback can no longer tell which commit it holds.
3. Check that a `GET` on the URL answers the new `version`.
4. Choose **W4H relay → Set up sheets**, so any new **Log** column gets its name.

Use clasp 3.4.1 through `npx @google/clasp@3.4.1`: clasp 2 has no `list-deployments`, `update-deployment` or `list-versions`. Ship the relay before installs get an API build that relies on it.

There is one relay Sheet. Changes are tested with `npm test` in w4h-api, and may be tried on a throwaway Sheet with no tester tokens, such as one clasp creates (README: *Try a change on a scratch Sheet*). Never test on a copy of the relay Sheet: it carries the testers' live tokens.

Don't update from the web editor (**Deploy → Manage deployments**): it leaves no `w4h-api@<sha>` description, and the next drift check needs one.

**Never create or remove a deployment of the live relay.**

- A new deployment (`clasp create-deployment`, `clasp deploy`, **Deploy → New deployment**) adds a second URL. The kits keep calling the old deployment, which stays on the version it had. Their email keeps working but never gets the change.
- Removing a deployment ends its URL: `clasp delete-deployment` (alias `clasp undeploy`, also with `--all`) and **Deploy → Manage deployments → Archive**. So does deleting the Sheet or its script. Every kit sent out then loses its email until it gets a new `.env`. Do not "clean up" old deployments.

Before the first clasp push, `npx @google/clasp@3.4.1 list-deployments` must show the ID that is in the kits' URL. Its `@HEAD` line is the editor's test deployment, not a duplicate: leave it. A `GET` on the URL answers `version` (the script's `RELAY_VERSION`), which shows the code it serves.

**Rolling back:** `npx @google/clasp@3.4.1 update-deployment <AKfyc… ID> -V <previous version number> --description "w4h-api@<sha of that version>"`. Then check that nobody fixed the script in the web editor meanwhile, and `push -f` the files of that commit, so the Sheet's menu and the next drift check run the same code the URL serves. Find the number with `npx @google/clasp@3.4.1 list-versions`. The URL stays the same. Rolling back below relay `2026-12-02.2` turns off the duplicate check, so an install's retry could then send a message twice. Details are in the README's *Roll back*.

## Add a tester

1. **W4H relay → Issue token for a tester…**, and enter who it's for (for example *Dr. Rivera, Keck*).
2. Copy the line shown once, `W4H_MAIL_RELAY_TOKEN=w4hmr_…`, into that tester's kit `.env`, next to `W4H_MAIL_RELAY_URL=<the /exec URL>`. The template is `w4h-docker/kit.env.example`.
3. Send the kit by a private channel: the folder with `docker-compose.pilot.yml` and that `.env`, plus the image file (`w4h-pilot-<release>-amd64.tar.gz`) and its SHA-256. Each tester gets their own `.env`. The steps to build both are in `w4h-docker/PILOT.md`.

## Allow more recipients

- **For every tester:** add a row to **Allowed**. `ucla.edu` or `@ucla.edu` allows the domain and its subdomains. `name@ucla.edu` allows one address.
- **For one tester only:** fill **extra_allowed** in their **Testers** row, separated by commas or spaces. For example `collab@ucla.edu, @stanford.edu`.

Changes apply to the next email. No redeploy is needed.

Invitations still open only on the tester's own computer, because the pilot app listens on `127.0.0.1`. Allowing an outside address makes the email arrive, not the app reachable.

## Limits

- **Gmail:** a consumer account gets **100 recipients a day** through Apps Script (a Google Workspace account gets 1,500). **W4H relay → Show today's remaining Gmail quota** shows what's left. When it runs out, every install gets "The W4H relay has used up today's Gmail quota" (`gmail_quota`) until Gmail's quota resets.
- **Per tester:** **daily_limit** in **Testers** (default 30 recipients a day, counted from 00:00 UTC). Over it, that install gets "Daily email limit reached for this installation" (`rate_limited`). Raise it for a busy lab.
- **Per message:** at most 10 recipients, 5 attachments and 8 MB of attachments. More is refused (`rejected_400` or `rejected_413`), never sent in part.

## Revoke a tester

**W4H relay → Revoke a tester…** with their id (column A), or set **active** to `FALSE`. It takes effect on the next email. Their installation keeps working, without email.

## Troubleshooting

| Symptom | Check |
|---|---|
| A tester's emails don't arrive | **Log** tab, filtered on their tester id. `rejected_403`: a recipient isn't allowed (`domains` names what was asked for). `rejected_400` / `rejected_413`: a bad address, subject, body or attachment, or too many or too large attachments. `rate_limited`: their own daily limit. `gmail_quota`: the W4H account's daily Gmail quota, for everyone. `busy`: another send held the relay for 10 s (the API retries once). `unauthorized` rows have no tester id, because the token didn't match one: find them by time. They mean a wrong or revoked token in the `.env`. |
| Two rows with the same request id: `sent`, then `duplicate` | Normal. The answer to the first was lost and the install retried; the relay did not send it again. |
| `send_error` in **Log** | Gmail refused the send. It is not the daily quota, which shows as `gmail_quota`. **Executions** in Apps Script shows Gmail's reason. |
| `sent_unrecorded` in **Log** | The email went out, but the relay could not save that day's count and the request id. **Executions** shows why. The tester's count for the day is one message short. |
| An install reports an error but there is no **Log** row | Bad JSON (400) or an internal error (500): **Executions** has the details. If the **Log** tab itself was renamed or deleted, every row goes to **Executions** instead: rename it back to `Log`, or choose **Set up sheets**. |
| Every install fails right after a code change | The update itself broke the relay: a bug in the new version, a new permission that waits for the owner to approve it, or an update made from another Google account. `curl` the kit URL (it should answer JSON with `version`) and check **Executions** in Apps Script. Then **roll back** to the previous version: `npx @google/clasp@3.4.1 update-deployment <AKfyc… ID from the kit URL> -V <previous version number> --description "w4h-api@<sha of that version>"`, and push that commit's files back (README *Roll back*). The URL stays the same and kits need no change. Fix the code, then ship again. |
| A tester wants their own mail server | **Profile → Email → Use your own mail server instead**. The relay is then unused on that install. **Switch back to W4H mail** returns to it. |

The **Log** tab grows by one row per attempt (a retry adds a row). Delete old rows from time to time, starting at row 2 so the header stays.
