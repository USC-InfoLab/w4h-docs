---
title: Share with the W4H community
description: How a team Admin puts a team contribution in a public GitHub repository and submits it, and how the Super admin lists it in Contributions.
card_title: Share with the W4H community
sort_order: 7
---

<p class="lead">
  What your team saves from the chat stays on <strong>your team</strong>. To let other labs use it, put it in a
  public repository and submit it. The W4H Super admin reviews it and lists it in <strong>Contributions</strong>.
</p>

This page is for **team Admins**. Anyone on the team can draft in the chat; an Admin saves, shares and submits.

## On the contribution's page

Open it under **Contributions → Your team**. The **Share with the W4H community** box has three steps.

### 1. Put the files in a public GitHub repository

1. Press **Download files (zip)**.
2. Check the zip holds only test files with made-up values. Never include participant files, API keys or `.env` files.
3. In a terminal, in the folder where you downloaded the zip, run the commands the page shows (the **Copy** button copies them). They unzip the files, make a git repository, tag the version (for example `v0.1.0`) and create a public repository on GitHub with the [GitHub command line](https://cli.github.com/) (`gh`).

No `gh`? Create an empty **public** repository with the same name on github.com, then:

```bash
git remote add origin https://github.com/<your-lab>/<name>.git
git push -u origin main --tags
```

One contribution per repository.

### 2. Link the repository

Paste the repository address (`https://github.com/<your-lab>/<name>`) and the version tag, then press **Save link**.

### 3. Submit to W4H

Add a note for the reviewer if useful (which device and software version you tested it with), then press **Submit to W4H**. W4H checks that the GitHub repository is public.

The page then shows **Submitted**. If you save new files or link another repository, the submission is withdrawn so you can submit the new version. **Withdraw** does the same by hand.

## What the Super admin does

Submissions appear in **Platform Admin → Contributions** under **Submitted by teams**, with your team, the repository, the tag and your note. The Super admin reviews the repository (no participant files, tests pass), presses **Add to catalog**, which fills in the address and tag, and publishes it. The submission then shows **In the catalog**, and everyone can find it in [Contributions](/contributions).

The Super admin does not create your repository, change your files, or load data into your projects.

## Before you submit

The repository should follow [Contribute a module](contribute-a-module.md): a `spec.yaml`, `contribution.yaml` or `manifest.yaml`; tests that pass without the API; and a **README** people will read on the catalog page.

For importers, see [Build an importer for your files](team-importers.md) to test it before you share it.

**Design:** [ADR-018](../dev/ADR-018-contributions-catalog.md), [ADR-037](../dev/ADR-037-team-sql-modules.md) Amendment A1.
