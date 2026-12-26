---
title: Install W4H on your computer
description: For pilot testers. Unzip the kit the W4H team emailed you, run one Docker Compose command, sign up, and start. Not the operator Docker Deployment guide.
card_title: Install on your computer
is_feature_card: true
sort_order: 1
updated_by: nocera@usc.edu
updated_at: 2026-12-13T00:00:00.000Z
---

<p class="lead">
  W4H runs on your own computer with its own database. The W4H team emails you your
  <strong>kit</strong> as a zip attachment. You unzip it, run one command, and sign up. Email and sample packages are already set up.
</p>

This is the **pilot** install. It is **not** [Docker Deployment](docker-deployment.md) (that guide is for operators who bring their own PostgreSQL). You do **not** search Docker Hub or log into a registry — the kit points Compose at the images for you.

---

## How you get the kit

1. The W4H team emails you **`w4h-kit.zip`**, with the link to this page.
2. Unzip it into a folder of your choice. The folder contains `docker-compose.pilot.yml` and a hidden `.env` with the W4H mail settings (on a Mac, Finder hides files that start with a dot; press **Cmd+Shift+.** to show them).
3. Keep those two files together. **Do not share the kit outside the pilot** — the `.env` lets an installation send email through W4H.

4. You need the kit once. New versions don't come with a new kit: see [Updating](#updating).

If the W4H team asks you to update the mail settings, replace `W4H_MAIL_RELAY_TOKEN` in the `.env` with the value they send, then run the install command below again. Your data is kept.

Until that email arrives, there is nothing to install from Help alone.

---

## Before you start

- **Docker Desktop**, installed and running. Get it from docker.com. Check that your organization's licence terms allow it.
- About **8 GB of free disk space**, plus room for your data.
- **Your kit folder**, unzipped from the email above.

## Install

1. Open a terminal (macOS: **Terminal**; Windows: **PowerShell**) in the kit folder.
2. Run:

   ```
   docker compose -f docker-compose.pilot.yml up -d --wait
   ```

   The first time takes a few minutes while Docker downloads W4H.
3. Open **http://127.0.0.1:5180** in your browser.

## First sign-up

The first screen, **Create your account**, asks for your **name, email and password**. You become the **Admin** of a new team and the owner of this installation.

- The next screen shows your **recovery record**: the password of a separate Super admin account that manages this installation, and the database credentials. Use **Download recovery record**, or copy it into your password manager. You can get another copy later from **Profile → Recovery record** (confirm with your own password, the same way API keys are revealed).
- Use your own account for daily work. After that, sign in with your password, or with a code sent to your email.

## Open W4H like an app

You can give W4H its own window and Dock or taskbar icon, so you don't have to look for it among browser tabs.

- **Chrome or Edge:** open **http://127.0.0.1:5180**, then click the install icon at the right end of the address bar, or **⋮ → Cast, save and share → Install page as app…**.
- **Safari (macOS):** **File → Add to Dock**.

It is the same W4H in its own window: updates arrive with the update command, and nothing is stored offline. Right-click the icon for shortcuts to **Projects**, **Contributions** and **Help** (Chrome and Edge). To remove it, uninstall it like any app, or in Chrome open it and choose **⋮ → Uninstall W4H Toolkit**.

## Loading your files

In a project, **Project datasets → Import…** loads your device exports. Your files stay on this computer: W4H runs here (`127.0.0.1`), and only the file types the chosen importer reads are loaded. Other files in the folder are ignored.

W4H keeps the uploaded copies only while the import runs: they are deleted when it finishes or fails, and anything left by an interrupted upload is deleted within 6 hours. [Uploaded files](hipaa-compliance.md#uploaded-files) in the HIPAA guide has the details.

If you use **Choose folder**, your browser asks *“Upload N files to this site? Only do this if you trust the site.”* That is the browser's standard question for folder access. Here “this site” is W4H on your own computer, and nothing is sent to the internet. To skip the question, drag the folder onto the drop area instead.

## Email

Email already works through the W4H mail service. It sends invitations, sign-in codes and the logs you choose to share. You don't need to set anything up.

- Email can go to `usc.edu` addresses. To invite someone elsewhere, ask the W4H team to allow their address.
- **Invitations open on this computer only.** W4H runs on your computer at `127.0.0.1`, which other computers can't reach. A person you invite must open the invitation on your computer.
- If your lab prefers its own mail server, **Profile → Email → Use your own mail server instead**. **Switch back to W4H mail** undoes it.

**How the W4H mail service works.** The app hands each email to a small service in the W4H team's Gmail account, which sends it. So the email's text, including sign-in codes and invitation links, passes through Google and that account. The W4H team's log keeps only the time, the result, and how many recipients and which domains, not the text. If you'd rather not use it, you have two options:

- **Use your own mail server:** as above.
- **Send no email at all:** before you install, delete the value after `W4H_MAIL_RELAY_TOKEN=` in the kit's `.env`. Everything else works. Without email:

  | Instead of | Do this |
  |---|---|
  | A sign-in code | Sign in with your password |
  | An invitation email | **People → Invite → Send invite** then shows the invitation link. Copy it and send it from your own email |
  | **Send to W4H team** | **Download** the usage file and attach it to your own email |
  | **Report an issue** | Email the W4H team directly |

## Optional: use your own AI model

AI chat uses Anthropic's Claude by default, and only if your lab adds an Anthropic key. To keep every AI request on this computer instead, run your own model:

1. Install [Ollama](https://ollama.com) and download a model, for example `ollama pull qwen3:32b`. You need about 16–32 GB of memory.
2. In the kit's `.env`, set `W4H_AI_BASE_URL=http://host.docker.internal:11434` and `W4H_AI_MODEL=qwen3:32b`.
3. Run the install command again. Your data is kept.

**Settings → AI** then shows **Model server: Local model**. Answers are usually weaker than Claude's. To go back to Anthropic, empty both values and run the command again.

## Updating

When the W4H team announces a new version, run the same command again in the kit folder. You keep the kit you have; the W4H team sends a new one only if it changes.

```
docker compose -f docker-compose.pilot.yml up -d --wait
```

Your data, accounts, API keys and mail settings are kept. W4H backs up the database before every update and keeps the last five backups. If an update fails, the new version doesn't start and your data is untouched: contact the W4H team.

**Help and What's New update with that command.** The new `api` image carries the markdown; when the container starts it imports Help into the database. You do **not** open Platform Admin or click Refresh Help. **What's New** opens once after each new version, in each browser you use, even if you chose **Don't show again** for the previous one.

## Testing and sharing feedback

The W4H team will agree with you on when to run each test. Afterwards:

- **Profile → Usage export → Send to W4H team** sends your installation's complete usage log, after showing you exactly what will be sent. Send it when the W4H team asks, usually after a test session. It holds no names, emails, dataset names or participant data.

The usage log records how the app is used, not your data: which screens and features were used, when, how long they took and whether they worked. It never holds signal values, participant IDs or file contents. Nothing is sent unless you send it, and **Download** gives you the same file to send yourself.

## Do not

- Run `docker compose down -v`, or delete the `w4h_*` volumes in Docker Desktop. **That deletes your data.**
- Let your disk fill up. The database stops until space is freed, then recovers by itself.
- Copy the kit's `.env` to someone else. Ask the W4H team for a kit of their own.

Backups stay on this computer, so they don't protect against losing it. Use full-disk encryption, and follow your study's protocol for any data you load (HIPAA training, IRB).

Design: [ADR-031](../dev/ADR-031-builtin-database-install-mode.md).
