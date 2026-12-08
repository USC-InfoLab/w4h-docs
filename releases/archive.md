---
title: Release notes archive
description: Monthly W4H Toolkit release notes — current month on What's New, older months here.
updated_by: nocera@usc.edu
updated_at: 2026-12-03T17:30:00.000Z
sort_order: 10
---

Like [VS Code Updates](https://code.visualstudio.com/updates){target="_blank"}, W4H keeps **one current** What's New page and archives older months so history does not pile into a single document.

| Month | Version | Page |
|---|---|---|
| **December 2026** | **🌲 Pinet 0.4.2 (current)** | [What's New](../whats-new.md) |
| November 2026 | 🌲 Pinet 0.4.0 | No separate notes — see [What's New](../whats-new.md) |
| October 2026 | 🧗 Peña Roja 0.3.0 | [Release notes — October 2026](2026-10.md) |
| September 2026 | 🧗 Peña Roja 0.3.0 | [Release notes — September 2026](2026-09.md) |
| August 2026 | **🧗 Peña Roja 0.3.0** | [Release notes — August 2026](2026-08.md) |
| July 2026 | Venga! 0.2.x | [Release notes — July 2026](2026-07.md) |
| June 2026 | — | [Release notes — June 2026](2026-06.md) |
| March–May 2026 & earlier | — | [Earlier 2026](earlier-2026.md) |

## Authoring convention (monthly)

1. At the start of a new month, **move** the previous month’s full notes from `whats-new.md` into `releases/YYYY-MM.md` (copy screenshots under `media/whats-new/` or `media/YYYY-MM/` as needed). Prefer **GIFs** for multi-step flows (`scripts/capture-whats-new.mjs`, `scripts/capture-whats-new-oct.mjs`, `recapture-*.mjs`).
2. Replace `whats-new.md` with the **new** month’s notes (same structure: highlights → feature sections with screenshots/GIFs), and **bump the version** in `w4h-app/package.json` and `w4h-api/package.json` (they share it). The in-app What's New pop-up reopens once per new version, in each browser; editing What's New without a version bump does not reopen it.
3. Add a row to the table above linking the archived month.
4. Ship the docs: **pilot** — rebuild the `api` image with this checkout; the entrypoint imports Help on the next Compose update (testers do not click Refresh Help). **Local / external** — Platform Admin → Refresh Help after the repo is on disk.

Slugs come from the Markdown filename (`2026-10.md` would be `/docs/2026-10`; the current month stays `/docs/whats-new`). Folder `releases/` is the doc type in the sidebar.
