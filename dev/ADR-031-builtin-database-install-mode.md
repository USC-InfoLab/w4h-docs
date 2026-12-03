---
title: "ADR-031 — Built-in database install mode for single-computer pilots"
description: Pilot testers install a ready-to-use W4H with one Docker Compose command and update with the same command. PostgreSQL 18 and every runnable package ship in public images, each machine generates its own secrets, the first person signs up as Admin, and updates back up and preserve the local database.
updated_by: nocera@usc.edu
updated_at: 2026-12-02T00:00:00.000Z
---

**Status:** Draft  
**Date:** 2026-11-13 (revised 2026-11-22; §7 revised 2026-11-29; §2 and §9 revised 2026-12-02)  
**Amends:** [ADR-015](ADR-015-docker-deployment-packaging.md) (adds a packaged pilot install next to the external-database deployment), [ADR-028](ADR-028-platform-access-requests.md) (first-person bootstrap on pilot installs)  
**Relates to:** ADR-004 (roles), ADR-007 (authentication), ADR-011 (audit), ADR-022 and ADR-023 (running contributions), MVP §14 (Dep-04, Dep-06–Dep-08), §6.3 (D-18, D-19, D-19f, D-31), §4.2 (U-13–U-16, U-19), §17 M5 and M8  
**Implementation plan:** [Built-in install: implementation plan](builtin-install-implementation-plan.md)

---

## Context

We want pilot testers to run W4H on their own computers, with their own data. Most have never used Docker.

Today (ADR-015) `w4h-docker` builds `app`, `api` and `notebooks` from sibling repos and expects an **external** PostgreSQL. The first-run wizard creates only a **Super admin**, and an Admin normally arrives through an access request. The `api` image has no Python and bundles no importers, so most runnable contributions can't run in it (D-31). None of this suits one person on a laptop.

Constraints:

- **One command** to install and the same command to update, after Docker Desktop is installed.
- **No shared secrets.** Each install has its own database password, `TOKEN_SECRET` and Super admin password. The images carry no credentials.
- **Updates keep the data**, including across PostgreSQL major versions.
- **Everything ships in the images.** Every package the app marks as runnable works without a GitHub checkout.
- **Pilot evaluation (M8)** needs usage data from each tester, matched to scripted test times the W4H team coordinates.

**Responsibility for data.** Testers load their own data, run their own installation, and are responsible for PHI handling under their HIPAA training and protocol. The W4H team has no access to a tester's data unless the tester grants it under IRB approval. Nothing leaves an install unless a person there chooses to send it (§8).

## Decision

### 1. A separate pilot package, with no database choice

The pilot package always includes its database. The setup wizard's **Built-in or external** choice is **removed**. External PostgreSQL remains the separate ADR-015 deployment, with its own Compose file and existing wizard, and is unchanged by this ADR.

The package is not called "demo mode", because it holds real data.

### 2. Install and update with one Compose command

**As built for the SC-CTSI pilot (2026-12-02):** nothing is published to a registry yet. Each tester gets a kit folder (`docker-compose.pilot.yml` and their `.env`) and one image file made with `docker save`, with its SHA-256. In the kit folder they run:

```bash
docker load -i w4h-pilot-<release>-amd64.tar.gz
docker compose -f docker-compose.pilot.yml up -d --wait
```

An update is the same two commands with the new image file. Build and ship steps: `w4h-docker/PILOT.md`. Tester steps: [Install W4H on your computer](../guide/install-on-your-computer.md). The registry route below remains the target once the images are published.

The Compose file is published to Docker Hub as an OCI artifact, and all images are **public**, so testers need no zip, repository checkout, account or token:

```bash
docker compose -p w4h -f oci://docker.io/<docker-account>/w4h:test up -d --pull always
```

The same command installs and updates. An optional double-click file for macOS and Windows may wrap it. It holds no logic or secrets.

Publishing a Compose app rules out bind mounts and build-only services, so the pilot file uses named volumes and published images. Each release pins its images by digest (`docker compose publish --resolve-image-digests`), so the `test` tag always names one exact, tested set of images.

### 3. PostgreSQL 18 in its own container

`db` is a separate service based on **PostgreSQL 18**, with `fft_approximate` compiled in. It has **no published port**, and only `api` reaches it over the Compose network. Its volume mounts at `/var/lib/postgresql`, the layout PostgreSQL 18 images require, which also lets old and new major versions share one volume during an upgrade.

### 4. Secrets are generated on the machine and live in volumes

A one-shot `setup` service runs before `db`. If they don't already exist, it generates the database password and `TOKEN_SECRET` in the `w4h_config` volume, readable only by the service that needs them.

Secrets **must not** live in the install folder. The database volume outlives any folder, so a new folder with new secrets would lock the API out of the existing database and make stored API keys undecryptable.

`TOKEN_SECRET` is never offered for change in the UI, because it also wraps stored API keys.

### 5. Ready on first start, first person becomes Admin (amends ADR-028)

The stack initializes the schema and imports Help on its own. The first screen asks for **name, email and password**. That one step:

- creates the person's account, marked as the **install owner**
- creates their team and makes them its **Admin** (`team_members.role = team_admin`)
- creates a **Super admin** with a random password unique to this install
- issues API keys as at any other account creation (D-16a)

The password is required because email sign-in can't work before SMTP is set up. The step is refused once any user exists, and the app is published on `127.0.0.1` only.

Access requests (ADR-028) are unchanged for external installs and hidden on pilot installs.

### 6. Credential recovery by the install owner

The install owner can download the **recovery record** (Super admin email and password, database user and password, W4H version) any time from **Profile → Recovery record**, after re-entering their own password, like the API key reveal. It is shown masked behind that step, can be copied or downloaded, and hides after two minutes.

- At first run, the Super admin password is stored **encrypted under `TOKEN_SECRET`** (`install_settings.super_admin_password_enc`, AES-256-GCM). The database password is read from the install's secret file.
- If the Super admin password was changed later, the stored copy no longer signs in. W4H detects that on the next reveal and deletes it. Installs set up before this was built have no copy. In both cases the owner can choose **Set a new Super admin password**, which sets a random one and stores it the same way.
- Every reveal, reset and refusal is audited: `install.credentials.reveal`, `install.credentials.reset_super_admin`, and the same with `_denied`.

Built 2026-11-29: `POST /config/install-credentials/reveal` and `/reset-super-admin`, both install owner only, with a password re-check.

### 7. Email through the W4H mail relay

*Revised 2026-11-29. The first version had each tester enter their own Gmail app password in Settings. Pilot testers are PIs who should not have to set anything up, and the W4H team does not want to share its Gmail credentials with them.*

Email works on first start with no setup by the tester:

- **The W4H team runs a mail relay.** The default is a free **Google Apps Script** web app inside the W4H Gmail account (`w4h-api/apps-script/mail-relay/`, updated with clasp without changing its URL). It sends as that account, so no Gmail password is stored anywhere. A container version (`w4h-docker/mail-relay/`) has the same contract, for when the pilot outgrows Gmail's limit.
- **The relay holds the rules, in a Google Sheet the team edits.**
  - It always sends **from** the W4H address.
  - It only sends **to** allowed domains or addresses. The **Allowed** tab starts with `usc.edu`, and each tester can have extra addresses.
  - It applies a per-tester daily limit and Gmail's own (100 recipients a day for a consumer account).
  - Its **Log** tab holds metadata only, one row per attempt: tester, outcome, recipient count and domains, request id, and the tester's count for the day. Subjects and bodies are never logged, because sign-in codes and invitation links pass through it.
- **A lost answer does not send an email twice.** The API sends a request id with each email and retries once after a failure that may be temporary. The relay keeps each tester's recently sent request ids and answers a repeat as sent without sending it again. The exception is a send the relay could not record, which its Log shows as `sent_unrecorded`. After a timeout, the user is told the email may still arrive.
- **Each install gets its own token**, issued from the Sheet's **W4H relay** menu. The token can only ask the relay to send mail. Only its hash is stored, and it can be revoked per tester. The token travels in the request body, because Apps Script web apps can't read headers.
- **The token ships in the tester's kit**, as a `.env` file next to the Compose file (`W4H_MAIL_RELAY_URL`, `W4H_MAIL_RELAY_TOKEN`). Compose reads that file on its own, so the install command doesn't change. These names differ from `SMTP_*`, so an empty value never hides saved settings.
- **The API sends with saved SMTP settings first, then the relay, then nothing.**
  - A lab can still use its own mail server (**Profile → Email → Use your own mail server instead**). **Switch back to W4H mail** (`DELETE /config/mailer-settings`) forgets it.
  - Neither the token nor any password is stored in the database. A saved SMTP password lives in the install's config volume, as before.

Mail enables invites, email-code sign-in, Report an issue and sending logs. **Sign in with email code** is hidden only when neither SMTP nor the relay is set (U-19). Invites are unchanged (U-13–U-16). No network-access option is added in this ADR, so an invitee opens the link on the same computer, even when the relay allows their address.

Operations: [Pilot mail relay runbook](pilot-mail-relay-runbook.md). Tester view: [Install W4H on your computer](../guide/install-on-your-computer.md).

**Open point.** If the Compose file is installed from `oci://`, check that Compose reads the `.env` from the folder the command runs in. Otherwise pass `--env-file`.

### 8. Team logs (and test sessions, removed)

**Test sessions.** *Removed from the interface 2026-11-29.* The first version had a **Start test** / **End test** control in the top bar. Testers found it confusing. The W4H team runs scripted tests, coordinates their start and end times with each tester, and finds them in the full usage log by timestamp (UTC). The `test_sessions` table and its API stay, unused by the interface, so the control can come back if needed. The export still includes any session rows, and there are none without the control.

**Team logs.** Super admins (whole platform) and Admins (their teams) can **download** usage events and test sessions as CSV or JSON, **email** the file to any address they choose, or **send** it to the W4H team (`TELEMETRY_TO`). The export is per user but pseudonymous:

- `user_id` is replaced by `HMAC(install_id, user_id)`.
- `metadata` is reduced to an allow-list: status, method, a route template **without IDs**, row count.
- The header carries the random `install_id`, the W4H version and the install type.
- No emails, names, dataset names, raw paths or participant data. The pseudonym-to-person mapping is shown only on the local Usage page.

**Send to W4H team sends everything** recorded up to the moment of the preview, not a recent window (revised 2026-11-29). The W4H team lines up scripted test runs with the times it coordinates with testers, so it needs the full history each time; successive sends overlap. Exports over 2 MB are gzipped so they fit the mail relay. Downloads keep a period choice, defaulting to everything. On a pilot install, the **install owner** exports the whole installation, like the Super admin; other Admins still export their own teams.

The person previews exactly what will leave the install. Each action is audited (`usage.exported`, `usage.sent`). This is study-assessment data under D-18/D-19, not the HIPAA `audit_log`, which is never exported this way.

### 9. Updates preserve the database

Starting a new release (for the pilot: `docker load` of its image file, then `up -d --wait` in the kit folder) does the following, in order. **Any failure stops the update before the new API starts.**

1. `setup` keeps the existing secrets. If the PostgreSQL major version changed, it runs `pg_upgrade` into a new versioned directory in the same volume and **keeps the old directory** until the new server is verified.
2. `db` starts.
3. A one-shot `backup` service writes a `pg_dump` to the `w4h_backups` volume when the release has changed, and keeps the last five.
4. `api` applies pending migrations, each recorded in a `w4h.schema_migrations` table, then starts.
5. `app` and `notebooks` start.

`schema.sql` stays safe to re-run. Renames, drops and data transforms need an explicit, ordered migration and a release note. Moving to a newer PostgreSQL major is a deliberate release decision and must be tested against a copy of a previous release's data.

There is **no in-app Update button**, because it would need the Docker socket inside `api`, which amounts to control of the host.

### 10. All runnable packages ship in the images

The build bundles every contribution with `runnable = true` in `w4h.contributions`, at a pinned commit, along with any paired sample data. The `api` image gains Python and each importer's dependencies. In the pilot image the runner uses the bundled copies and **never clones from GitHub**. The build fails if a runnable package can't be bundled.

## Alternatives considered

| Alternative | Why not |
|---|---|
| Keep a two-way wizard (built-in or external) | No pilot tester needs the choice, and it adds branching to setup, launchers and support. External stays a separate deployment. |
| Private images with a login token | Adds a token to distribute and revoke, and Docker Hub's free plan has one private repository. The code is already public or MIT-licensed. |
| Zip of launchers and Compose files | Testers would have to keep and replace files by hand. Compose can fetch the file from the registry. |
| Pre-seeded database in the image | Every install would share its credentials. |
| PostgreSQL inside the `api` image | Every app update would also replace the database server, and a crash in one takes down both. |
| PostgreSQL 19 now | Released 2026-11-19. PostgreSQL 18 is mature and supported to November 2030. |
| Shared W4H Gmail account in the image | A shared credential in public images. |
| W4H Gmail app password in each tester's kit `.env` | Every tester would hold the account's password, and revoking it cuts off all of them. The relay keeps it in one place behind per-install tokens. |
| Each tester enters their own Gmail app password | Testers are PIs who should not have to configure mail. Still possible: Settings → Email overrides the relay. |
| Super admin password shown only once | A lost record would need command-line recovery, which these testers can't be expected to do. |
| In-app Update button | Needs the Docker socket inside `api`. |
| Raw `usage_events` with emails | More than pilot evaluation needs, and harder to defend under IRB and HIPAA review. |

## Consequences

- ADR-015 gains a second packaging path. Its external-database deployment is unchanged.
- ADR-028 gains a bootstrap exception, **limited to pilot installs**.
- `w4h-docker` gains a pilot Compose file, `setup`, `backup` and `db` images, and a release step that publishes multi-architecture images (`arm64`, `amd64`).
- The `api` image grows, because it now includes Python and all runnable importers.
- The API gains migration tracking, first-person setup, credential reveal, mail attachments, and team-scoped log export. Roles and ACL don't change.
- Compose must stop overriding saved SMTP settings. It currently sets empty `SMTP_*` variables, and `dotenv` won't replace them, so mail saved in Settings is lost on restart.
- `w4h-data-recorder-csv-file-importer` and `w4h-embraceplus-csv-file-importer` are public as of 2026-11-22, after a history scan for secrets and participant data.
- Testers need Docker Desktop (check its licence terms for their organization) and disk space for the images and their data.
- Backups live on the tester's computer, so they don't protect against losing that computer. Full-disk encryption and off-machine copies are the tester's responsibility, and the install guide must say so.
- `docker compose down -v` or deleting the Docker volumes **destroys the data**. The install guide must say so.
