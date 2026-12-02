---
title: Pilot mail relay runbook
description: For the W4H team. Set up the free Google Apps Script mail relay in the W4H Gmail account, issue and revoke tester tokens, allow recipients, and troubleshoot. Testers never hold the Gmail password.
updated_by: nocera@usc.edu
updated_at: 2026-12-02T00:00:00.000Z
---

Pilot installs send email through a relay that the W4H team runs, so that the W4H Gmail account's credentials never reach a tester ([ADR-031](ADR-031-builtin-database-install-mode.md) §7). This page uses the **Google Apps Script** relay: free, no server, no card. Code: `w4h-api/apps-script/mail-relay/` (with the clasp update procedure in its README).

The container relay in `w4h-docker/mail-relay/` follows the same contract (`README.md` there) if you outgrow Gmail's limit or want it on university infrastructure.

## What lives where

| Thing | Where | Who sees it |
|---|---|---|
| Gmail sign-in | Google, for the W4H account | W4H team only. No app password is needed: the script runs as the account. |
| Testers, tokens (hashed), daily limits, today's usage | **Testers** tab of the relay Sheet | W4H team |
| Allowed recipients for everyone | **Allowed** tab | W4H team |
| What happened to each request (metadata only) | **Log** tab: one row per request with time, tester id, outcome, recipient count, domains, attachment count, status and request id | W4H team. No subjects, bodies or addresses. |
| One tester's token | That tester's kit `.env` (`W4H_MAIL_RELAY_TOKEN`) | That tester's computer |

## Build a new relay (one-time, about 15 minutes)

Use this only to build a **new** relay from scratch, for example if you outgrow the pilot one. The pilot relay already exists and its address is in every kit: to change its code, go to *Updating the code later* below and the README in `w4h-api/apps-script/mail-relay/`, which binds clasp to the existing relay.

1. Sign in to the **W4H Gmail account** and create a Google Sheet named *W4H mail relay*.
2. **Extensions → Apps Script.** In **Project Settings**, copy the **Script ID**. Then push the code from `w4h-api/apps-script/mail-relay/` with clasp: sign in to clasp as the same W4H Gmail account, copy `.clasp.json.example` to `.clasp.json` with that Script ID, and run `clasp push -f`. A new script has nothing to lose, so the README's drift check does not apply yet. Without clasp, paste `Code.gs` and `appsscript.json` from that folder (tick *Show "appsscript.json" manifest file in editor* first). Save.
3. Reload the Sheet. A **W4H relay** menu appears. Choose **Set up sheets** and approve the permissions: send email as you, edit this spreadsheet, show dialogs. This creates the **Testers**, **Allowed** (with `usc.edu`) and **Log** tabs.
4. In Apps Script: **Deploy → New deployment → Web app**. Do this once, for the new relay only. *Execute as:* **Me**. *Who has access:* **Anyone**. Deploy, and copy the **Web app URL** (ends in `/exec`). That is `W4H_MAIL_RELAY_URL` for every kit.

   *Anyone* means anyone can reach the URL, but every request needs a valid tester token.
5. Add the W4H team mailboxes that installs send to on their own, as single addresses on **Allowed**: usage logs (`TELEMETRY_TO`) and **Report an issue** (`HELP_EMAIL`). Kits carry both addresses in their `.env`.

**Updating the code later:** follow *Ship a change* in `w4h-api/apps-script/mail-relay/README.md`. In short: check that nobody edited the live script in the web editor, then `clasp push -f` and `clasp update-deployment <AKfyc… ID from the kit URL>`. This keeps the same URL. There is one relay Sheet: changes are tested with `npm test` in w4h-api, not on a copy of the Sheet. When a change adds Sheet columns, reload the Sheet and run **W4H relay → Set up sheets** once afterwards. In the web editor, the same is **Deploy → Manage deployments →** edit the deployment **→ Version: New version**.

**Never create or remove a deployment of the live relay.**

- A new deployment (`clasp create-deployment`, `clasp deploy`, **Deploy → New deployment**) adds a second URL. The kits keep calling the old deployment, which stays on the version it had. Their email keeps working but never gets the change.
- Removing a deployment ends its URL: `clasp delete-deployment` (alias `clasp undeploy`, also with `--all`) and **Deploy → Manage deployments → Archive**. So does deleting the Sheet or its script. Every kit sent out then loses its email until it gets a new `.env`. Do not "clean up" old deployments.

Before the first clasp push, `clasp list-deployments` must show the ID that is in the kits' URL. A `GET` on the URL answers `version` (the script's `RELAY_VERSION`), which shows the code it serves.

**Rolling back:** `clasp update-deployment <AKfyc… ID> -V <previous version number> --description "w4h-api@<sha of that version>"`, then `clasp push -f` the files of that commit, so the Sheet's menu and the next drift check run the same code the URL serves. Find the number with `clasp list-versions`. The URL stays the same. Details are in the README's *Roll back*.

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

- **Gmail:** a consumer account gets **100 recipients a day** through Apps Script (a Google Workspace account gets 1,500). **W4H relay → Show today's remaining Gmail quota** shows what's left. When it runs out, installs get "Daily email limit reached" until the next day.
- **Per tester:** **daily_limit** in **Testers** (default 30 recipients a day). Raise it for a busy lab. **usage_day** and **usage_count** show what the tester sent today (UTC); they count only messages that went out, and a new day starts again from 0.
- **Per message:** at most 10 recipients, 5 attachments and 8 MB of attachments.

## Revoke a tester

**W4H relay → Revoke a tester…** with their id (column A), or set **active** to `FALSE`. It takes effect on the next email. Their installation keeps working, without email.

## Troubleshooting

| Symptom | Check |
|---|---|
| A tester's emails don't arrive | **Log** tab, filtered on their tester id: `rejected_403` means the recipient isn't allowed (`domains` names it); `rate_limited` means a daily limit; `unauthorized` means a wrong or revoked token in their `.env`; `busy` means many sends at once (try again); `not_set_up` means the Testers or Allowed tab is missing (run **Set up sheets**). |
| `send_error` in **Log** | Gmail refused the send. Usually the daily quota. **Executions** in Apps Script shows Gmail's reason. |
| `duplicate` in **Log** | Not a problem. The tester's install lost the relay's first answer and asked again with the same `request_id`; the relay answered without sending a second copy. |
| Every install fails right after a code change | The update itself broke the relay: a bug in the new version, a new permission that waits for the owner to approve it, or an update made from another Google account. `curl` the kit URL (it should answer JSON with `version`) and check **Executions** in Apps Script. Then **roll back** to the previous version: `clasp update-deployment <AKfyc… ID from the kit URL> -V <previous version number> --description "w4h-api@<sha of that version>"`, and push that commit's files back (README *Roll back*). The URL stays the same and kits need no change. Fix the code, then ship again. |
| A tester wants their own mail server | **Profile → Email → Use your own mail server instead**. The relay is then unused on that install. **Switch back to W4H mail** returns to it. |

The **Log** tab grows by one row per request. Delete old rows from the top from time to time, but keep the newest few hundred: the relay checks the newest 500 rows for a repeated `request_id`. Don't sort the tab or insert rows in it (a filter view is fine), and keep its column order.
