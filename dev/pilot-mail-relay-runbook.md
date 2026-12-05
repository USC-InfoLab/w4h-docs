---
title: Pilot mail relay runbook
description: For the W4H team. Set up the free Google Apps Script mail relay in the W4H Gmail account, issue and revoke tester tokens, allow recipients, and troubleshoot. Testers never hold the Gmail password.
updated_by: nocera@usc.edu
updated_at: 2026-11-29T00:00:00.000Z
---

Pilot installs send email through a relay that the W4H team runs, so that the W4H Gmail account's credentials never reach a tester ([ADR-031](ADR-031-builtin-database-install-mode.md) §7). This page uses the **Google Apps Script** relay: free, no server, no card. Code: `w4h-docker/mail-relay/apps-script/`.

The container relay in `w4h-docker/mail-relay/` follows the same contract (`README.md` there) if you outgrow Gmail's limit or want it on university infrastructure.

## What lives where

| Thing | Where | Who sees it |
|---|---|---|
| Gmail sign-in | Google, for the W4H account | W4H team only. No app password is needed: the script runs as the account. |
| Testers, tokens (hashed), daily limits | **Testers** tab of the relay Sheet | W4H team |
| Allowed recipients for everyone | **Allowed** tab | W4H team |
| What was sent (metadata only) | **Log** tab: time, tester id, outcome, recipient count and domains | W4H team. No subjects, bodies or addresses. |
| One tester's token | That tester's kit `.env` (`W4H_MAIL_RELAY_TOKEN`) | That tester's computer |

## One-time setup (about 15 minutes)

1. Sign in to the **W4H Gmail account** and create a Google Sheet named *W4H mail relay*.
2. **Extensions → Apps Script.** Replace `Code.gs` with `w4h-docker/mail-relay/apps-script/Code.gs`. In **Project Settings**, tick *Show "appsscript.json" manifest file in editor*, then replace `appsscript.json` with the one in the same folder. Save.
3. Reload the Sheet. A **W4H relay** menu appears. Choose **Set up sheets** and approve the permissions: send email as you, edit this spreadsheet, show dialogs. This creates the **Testers**, **Allowed** (with `usc.edu`) and **Log** tabs.
4. In Apps Script: **Deploy → New deployment → Web app**. *Execute as:* **Me**. *Who has access:* **Anyone**. Deploy, and copy the **Web app URL** (ends in `/exec`). That is `W4H_MAIL_RELAY_URL` for every kit.

   *Anyone* means anyone can reach the URL, but every request needs a valid tester token.
5. Add the W4H team mailboxes that installs send to on their own, as single addresses on **Allowed**: usage logs (`TELEMETRY_TO`) and **Report an issue** (`HELP_EMAIL`). Kits carry both addresses in their `.env`.

**Updating the code later:** bump `RELAY_VERSION` in `Code.gs`, then either paste in the web editor and **Deploy → Manage deployments →** edit **→ Version: New version**, or use clasp from `w4h-docker/mail-relay/apps-script/` (`push` then `update-deployment` with the existing `AKfyc…` ID). Either way, keep the same URL. A *new deployment* would change it and break every kit. After a live update, `GET` the `/exec` URL should return `{"ok":true,"service":"w4h-mail-relay","version":"…"}`.

## SMTP password — testers never set one

Pilot kits use **W4H mail**, not a Gmail password:

| Who | What they put in `.env` |
|---|---|
| Tester (default) | `W4H_MAIL_RELAY_URL` (the `/exec` URL) and `W4H_MAIL_RELAY_TOKEN` from **Issue token**. No `SMTP_PASS`. |
| Tester who wants their own mail server | **Profile → Email → Use your own mail server instead** (host, user, password). That overrides the relay on that install only. |
| W4H team, Apps Script relay | Nothing. The script sends as the signed-in Gmail account; there is no app password. |
| W4H team, **container** relay only | Gmail **app password** in `mail-relay/relay.env` as `SMTP_PASS` or `SMTP_PASS_FILE`. Not in tester kits. |

## Add a tester

1. **W4H relay → Issue token for a tester…**, and enter who it's for (for example *Dr. Rivera, Keck*).
2. Copy the line shown once, `W4H_MAIL_RELAY_TOKEN=w4hmr_…`, into that tester's kit `.env`, next to `W4H_MAIL_RELAY_URL=<the /exec URL>`. The template is `w4h-docker/kit.env.example`.
3. Send the kit (the Compose file and the `.env`) by a private channel. Each tester gets their own `.env`.

## Allow more recipients

- **For every tester:** add a row to **Allowed**. `ucla.edu` or `@ucla.edu` allows the domain and its subdomains. `name@ucla.edu` allows one address.
- **For one tester only:** fill **extra_allowed** in their **Testers** row, separated by commas or spaces. For example `collab@ucla.edu, @stanford.edu`.

Changes apply to the next email. No redeploy is needed.

Invitations still open only on the tester's own computer, because the pilot app listens on `127.0.0.1`. Allowing an outside address makes the email arrive, not the app reachable.

## Limits

- **Gmail:** a consumer account gets **100 recipients a day** through Apps Script (a Google Workspace account gets 1,500). **W4H relay → Show today's remaining Gmail quota** shows what's left. When it runs out, installs get "Daily email limit reached" until the next day.
- **Per tester:** **daily_limit** in **Testers** (default 30). Raise it for a busy lab.
- **Per message:** at most 10 recipients, 5 attachments and 8 MB of attachments.

## Revoke a tester

**W4H relay → Revoke a tester…** with their id (column A), or set **active** to `FALSE`. It takes effect on the next email. Their installation keeps working, without email.

## Troubleshooting

| Symptom | Check |
|---|---|
| A tester's emails don't arrive | **Log** tab: `rejected_403` means the recipient isn't allowed; `rate_limited` means a daily limit; `unauthorized` means a wrong or revoked token in their `.env`. |
| `send_error` in **Log** | Gmail refused the send. Usually the daily quota. Look at **Executions** in Apps Script. |
| Every install fails after a code change | A **new deployment** was made instead of a **new version**, so the URL changed. Redeploy as a new version of the original deployment. |
| A tester wants their own mail server | **Profile → Email → Use your own mail server instead**. The relay is then unused on that install. **Switch back to W4H mail** returns to it. |

The **Log** tab grows by one row per email. Delete old rows from time to time.
