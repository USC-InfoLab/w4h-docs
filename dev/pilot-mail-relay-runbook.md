---
title: Pilot mail relay runbook
description: For the W4H team. Set up the free Google Apps Script mail relay in the W4H Gmail account, issue and revoke tester tokens, allow recipients, and troubleshoot. Testers never hold the Gmail password.
updated_by: nocera@usc.edu
updated_at: 2026-12-04T00:00:00.000Z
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

## First time: put the relay on the W4H Gmail account

You are attaching our git copy of the script to a Google Sheet that lives in the W4H Gmail account. After that, mail from every pilot kit goes out as that Gmail user. You never type a Gmail password into a kit.

Work in a browser signed into **the W4H Gmail account**, and in a terminal on your laptop in the `w4h-docker` checkout. A tool called **clasp** copies `Code.gs` up to Google. Do not paste the file into the Apps Script editor — that copy would drift from git.

### 1. Make the Sheet and an empty script

In Google Drive (as W4H Gmail), create a spreadsheet and name it **W4H mail relay**.

Open it. Menu **Extensions → Apps Script**. Google opens a blank project. You do not type any code here. Click the gear (**Project Settings**) and copy **Script ID** — a long string. Keep it in a note for the next step.

### 2. Let clasp talk to Google

Still as that Gmail account, open <https://script.google.com/home/usersettings> and turn **Google Apps Script API** on.

In the terminal:

```bash
cd w4h-docker/mail-relay/apps-script
npx @google/clasp@3 login
```

A browser window asks you to approve clasp. Use the W4H Gmail account, not your personal one.

Copy the example config and put the Script ID you saved into it:

```bash
cp .clasp.json.example .clasp.json
```

Edit `.clasp.json` so `scriptId` is that ID. Do not commit this file (it is gitignored). It only tells *your* laptop which Google project to update.

### 3. Upload the code

```bash
node code.test.mjs
npx @google/clasp@3 push -f
```

The tests should print `PASS`. `push` overwrites the empty project with our `Code.gs` and `appsscript.json`. If you open Apps Script again you should see that code, not the blank stub.

### 4. Publish it once, and save the URL

This step creates the public address every kit will call. Do it **once**.

```bash
npx @google/clasp@3 create-deployment --description "w4h-mail-relay initial"
npx @google/clasp@3 list-deployments
```

In the list, find the Web app URL that ends in `/exec`. It contains a long `AKfyc…` id. That full URL is `W4H_MAIL_RELAY_URL`. Put it in `w4h-docker/kit.env.example` when you prepare kits (each tester also gets their own token in the next section).

Do **not** run `create-deployment` again, and do **not** run `clasp deploy`. Both would mint a *new* URL. Kits that already have the old one would stop sending mail. Later changes use `update-deployment` (below), which keeps the same address.

Anyone on the internet can *reach* that URL. They cannot send mail without a tester token.

### 5. Create the Sheet tabs

Go back to the spreadsheet and reload the page. You should see a **W4H relay** menu.

Choose **Set up sheets**. Google will ask permission to send email as you, edit this spreadsheet, and show dialogs. Accept. You now have three tabs: **Testers**, **Allowed** (with `usc.edu` already listed), and **Log**.

On **Allowed**, add a row for each W4H mailbox that installs send to on their own — usage logs (`TELEMETRY_TO`) and **Report an issue** (`HELP_EMAIL`). Those same addresses go in the kit `.env`.

### 6. Check it

Paste the `/exec` URL into a browser. You should see a small JSON blob like `{"ok":true,"service":"w4h-mail-relay","version":"2026-12-04.1"}`. If you get a Google sign-in page instead, the web app is not deployed as “anyone,” or you are looking at a different URL.

Then issue a token (next section) and send one test from a running install: **Profile → Email → Send test**.

## When we change the script later

Edit `Code.gs` in git. Change `RELAY_VERSION` at the top to today’s date (for example `2026-12-05.1`) so you can tell live from stale. From `w4h-docker/mail-relay/apps-script`:

```bash
node code.test.mjs
npx @google/clasp@3 push -f
npx @google/clasp@3 update-deployment AKfyc… --description "w4h-docker@$(git rev-parse --short HEAD)"
```

Use the same `AKfyc…` id that is already in the kits’ URL. `list-deployments` should still show that id, just a higher version number. Open the `/exec` URL again; `version` should match what you put in `Code.gs`.

If you want to try a change without touching testers, **File → Make a copy** of the Sheet. The copy is a separate script. You may `create-deployment` once on the copy. Leave the original URL alone.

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
| Every install fails after a code change | `create-deployment` or `clasp deploy` was run again (or **Deploy → New deployment** in the editor), so the URL changed. `update-deployment` the original `AKfyc…` ID; put that `/exec` URL back in kits if they already received the new one. |
| A tester wants their own mail server | **Profile → Email → Use your own mail server instead**. The relay is then unused on that install. **Switch back to W4H mail** returns to it. |

The **Log** tab grows by one row per email. Delete old rows from time to time.
