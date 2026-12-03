---
title: Install W4H on your computer
description: For pilot testers. Load the W4H image file and install W4H from the kit the W4H team sent you, sign up, and start. Email already works; there is nothing to set up.
card_title: Install on your computer
is_feature_card: false
sort_order: 2
updated_by: nocera@usc.edu
updated_at: 2026-12-02T00:00:00.000Z
---

<p class="lead">
  W4H runs on your own computer with its own database. You install it from the kit the W4H team sent you: check the image file, load it into Docker, and start W4H. Email, the database and the sample packages are already set up.
</p>

Design: [ADR-031](../dev/ADR-031-builtin-database-install-mode.md).

---

## Before you start

- **Docker Desktop**, installed and running. Get it from docker.com. Check that your organization's licence terms allow it.
- About **8 GB of free disk space**, plus room for your data.
- **The kit** from the W4H team:
  - the **kit folder**, with `docker-compose.pilot.yml` and a hidden `.env` file made for you. Keep them together, and don't share the `.env`: it lets your installation send email through W4H.
  - the **W4H image file**, named like `w4h-pilot-2026-12-02-amd64.tar.gz` (about 1.2 GB), and its SHA-256 checksum. Put it in the kit folder.
- The image file is built for Intel and AMD processors (`amd64`). On a Mac with Apple silicon (M1 or later), ask the W4H team before you install.

## Install

1. Open a terminal (macOS: **Terminal**; Windows: **PowerShell**) in the kit folder.
2. Check that the hidden `.env` file is there. It is what makes email work, and W4H reads part of it only on the very first start.

   macOS:

   ```
   ls -a
   ```

   Windows PowerShell:

   ```
   Get-ChildItem -Force
   ```

   The list must show `.env` (not `env` or `.env.txt`) next to `docker-compose.pilot.yml`. If it doesn't, ask the W4H team before you go on.
3. Check that the image file arrived intact. Use the file name you received.

   macOS:

   ```
   shasum -a 256 w4h-pilot-2026-12-02-amd64.tar.gz
   ```

   Windows PowerShell:

   ```
   (Get-FileHash .\w4h-pilot-2026-12-02-amd64.tar.gz -Algorithm SHA256).Hash
   ```

   The long code it prints must match the checksum the W4H team sent. Upper or lower case doesn't matter. If it doesn't match, download the file again.
4. Load W4H into Docker. This takes about a minute:

   ```
   docker load -i w4h-pilot-2026-12-02-amd64.tar.gz
   ```

   It ends with three lines starting `Loaded image: w4h-db:pilot`, `w4h-api:pilot` and `w4h-app:pilot`.
5. Start W4H:

   ```
   docker compose -f docker-compose.pilot.yml up -d --wait
   ```

   It is ready when the command returns. The first start takes a few minutes while the database is created.
6. Open **http://127.0.0.1:5180** in your browser.

If step 5 says `pull access denied for w4h-db` (or `w4h-api`, `w4h-app`), the images are not loaded yet: run step 4, then step 5 again.

## First sign-up

The first screen, **Create your account**, asks for your **name, email and password**. You become the **Admin** of a new team and the owner of this installation.

- The next screen shows your **recovery record**: the password of a separate Super admin account that manages this installation, and the database credentials. Use **Download recovery record**, or copy it into your password manager. If you lose it, download it again any time from **Profile → Recovery record** after entering your own password.
- Use your own account for daily work. After that, sign in with your password, or with a code sent to your email.

## Email

Email already works through the W4H mail service. It sends invitations, sign-in codes and the logs you choose to share. You don't need to set anything up.

- Email can go to `usc.edu` addresses. To invite someone elsewhere, ask the W4H team to allow their address.
- **Invitations open on this computer only.** W4H runs on your computer at `127.0.0.1`, which other computers can't reach. A person you invite must open the invitation on your computer.
- If your lab prefers its own mail server, **Profile → Email → Use your own mail server instead**. **Switch back to W4H mail** undoes it.

## Updating

When the W4H team sends a new image file, put it in the kit folder, check it as in step 3 of *Install*, then load it and start W4H again:

```
docker load -i w4h-pilot-<new version>-amd64.tar.gz
docker compose -f docker-compose.pilot.yml up -d --wait
```

`docker load` may first say that the image already exists and that it renames the old one. That is normal. Starting without loading the new file keeps the version you have.

After the update works, free the space the old version used: delete the old image file, and run `docker image prune` (answer `y`). It removes only images that no longer have a name.

Your data, accounts, API keys and mail settings are kept. W4H backs up the database before every update and keeps the last five backups. If an update fails, the new version doesn't start and your data is untouched: contact the W4H team.

## Testing and sharing feedback

The W4H team will agree with you on when to run each test. Afterwards:

- **Profile → Usage export → Send to W4H team** sends your installation's complete usage log, after showing you exactly what will be sent. Send it when the W4H team asks, usually after a test session. It holds no names, emails, dataset names or participant data.

## Do not

- Run `docker compose down -v`, or delete the `w4h_*` volumes in Docker Desktop. **That deletes your data.**
- Let your disk fill up. The database stops until space is freed, then recovers by itself.
- Copy the kit's `.env` to someone else. Ask the W4H team for a kit of their own.

Backups stay on this computer, so they don't protect against losing it. Use full-disk encryption, and follow your study's protocol for any data you load (HIPAA training, IRB).
