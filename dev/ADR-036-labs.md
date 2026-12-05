---
title: "ADR-036 — Labs: the group of teams an Admin runs"
description: A lab holds one or more teams and is run by its Admins. Admin is a lab role. Users belong to projects. Each lab has its own name, logo or wordmark, AI keys and usage.
updated_by: nocera@usc.edu
updated_at: 2026-12-04T00:00:00.000Z
---

**Status:** Accepted  
**Date:** 2026-12-04  
**Amends:** [ADR-004](ADR-004-acl-roles.md) (Admin becomes a lab role), [ADR-028](ADR-028-platform-access-requests.md) (an approved Admin creates a lab), [ADR-031](ADR-031-builtin-database-install-mode.md) (pilot bootstrap creates a lab), [ADR-014](ADR-014-ai-assistant-claude.md) / [ADR-026](ADR-026-multi-provider-llm.md) (AI keys and quota move from team to lab)  
**Relates to:** ADR-011 (audit), ADR-012 (project–dataset linking), ADR-027 (project membership), MVP §3 (teams), §4.2 (invites), D-19 (usage)

---

## Context

W4H treated the first team a PI creates as "the lab". A PI often runs several teams, so the word stopped matching anything in the product, and the UI said "lab" where it meant "team".

The 2026-12-04 invite rule (ADR-004) made the gap visible. An invited Admin gets every team the inviting Admin runs, so the set of teams that share the same Admins is already a lab, but nothing records it:

- A team created after the invite is not shared with the co-Admin.
- Someone who is Admin in two PIs' groups would make a new Admin an Admin of both groups' teams.
- The header shows `ADMIN · Home` and cannot say which group you are working in.
- AI keys, AI quota and usage are per team (`w4h.team_ai_settings`, D-19), so a PI with three teams sets up three keys and reads three usage pages.

One installation (USC, or a pilot laptop) hosts several labs, and people need to tell them apart at a glance.

## Decision

### 1. Lab, team, project

| Level | What it is | Who belongs |
|---|---|---|
| **Lab** | The research group: name, branding, AI keys, usage | Its **Admins** |
| **Team** | Owns datasets and projects inside one lab (a site, a sub-group, a data custodian) | Implicit: the lab's Admins, plus Users of the team's projects |
| **Project** | The study workspace (ADR-027) | Its **People** (Admin or User) |

- Every team belongs to exactly one lab.
- **Admin is a lab role.** A lab Admin is Admin of every team in the lab, including teams created later. There is one Admin type (ADR-004) and it is scoped to the lab, not to a single team.
- **Users belong to projects** (ADR-004, 2026-12-04). Their team membership follows the projects they are on.
- A lab with one team does not show the team level in the UI. Most labs never need a second team.

### 2. Creating labs and teams

- An approved Admin (ADR-028) or the pilot's first person (ADR-031) names their **lab** on first sign-in. W4H creates its first team with the same name.
- **New team** (account menu) creates a team in the **current lab**.
- **New lab** (account menu) is available to any Admin. The creator becomes its only Admin.
- The Super admin creates no labs and no teams (unchanged).

### 3. Inviting

- **Invite Admin:** the person becomes Admin of the **current lab**.
- **Invite User:** the inviter ticks projects in the current lab (unchanged from ADR-004, 2026-12-04).

### 4. Telling labs apart

- The header shows the current lab's **logo** next to the W4H mark, then **Home** or the current project name. If there is no logo, optional short **header text** (wordmark) is used instead. There is no `ADMIN` / `PROJECT` prefix.
- The project menu lists only the current lab's projects. A lab switcher appears only when the person belongs to more than one lab.
- A User sees the lab of the project they are in. A User in projects of two labs switches the same way.

### 5. Lab settings (`/lab/settings`, lab Admin)

| Setting | Rules |
|---|---|
| **Name** | Required; shown in the header, invitations and reports |
| **Logo** or **header text** | Logo is preferred. PNG, JPEG or WebP, at most 256 KB, stored in `w4h.lab_branding` so backups carry it (ADR-031); drop zone plus Choose file; written on **Save** with the lab name. Served by the API with `X-Content-Type-Options: nosniff` and shown only in `<img>`. No SVG. Header text (wordmark): optional, ≤ 24 characters, used only when there is no logo |
| **AI provider, key and model** | Moves from `team_ai_settings` to `lab_ai_settings` (ADR-014 / ADR-026: BYOK key encrypted at rest, masked, replace or clear; never shown again). One key per lab |
| **AI quota** | Monthly token quota for the lab when it uses the platform key (ADR-014 quota mode) |
| **Usage** | AI tokens and API usage for the lab, filterable by team, project and person (replaces the team-scoped D-19 view) |

The W4H brand (colors, the W4H mark, Help) stays the same for every lab. Labs do not restyle the app.

### 6. Access does not change

- Dataset data follows project membership (ADR-027).
- A lab Admin may link any of the lab's datasets into any of the lab's projects without a share, because they are Admin of both owning teams. Between labs, data still moves by share then link (ADR-012).
- Ingest stays with Admins and project Admins of the owning team (D-12), which now means the lab's Admins.

### 7. Audit (ADR-011)

`lab.create`, `lab.update`, `lab.admin.add`, `lab.admin.remove`, `lab.logo.update`, `lab.ai_settings.update` (never the key itself), `team.move_lab`.

## Migration

1. Each existing team without a lab becomes a 1:1 lab (same id and name) so every team has a `lab_id`. Then **backfill labs that share the same Admin set are merged** into one lab (the keeper keeps branding if any). An explicit later **New lab** (fresh uuid) is not merged. `team_admin` members become the lab's Admins. `team_ai_settings` rows move to `lab_ai_settings`.
2. An Admin who runs several labs can **move a team** into another lab they also run. The team keeps its datasets, projects and people. If both labs had AI keys, the target lab's key stays.
3. `team_members.role = team_admin` stays as a synced copy (for compatibility with existing checks): every lab Admin is kept as `team_admin` on every team in that lab, and removed when they stop being a lab Admin. `member` rows stay as they are.

## Alternatives considered

- **No lab object; an Admin invite copies the inviter's teams.** Rejected: drifts as soon as a team is added, and mixes groups for someone in two labs (the problems in Context).
- **Rename team to lab and allow one team per lab.** Rejected: a lab can have several teams.
- **Branding and AI keys per team.** Rejected: a PI with several teams would set up and pay for each one separately.
- **Lab-level restyling (colors, fonts).** Rejected for now: the logo or wordmark is enough to tell labs apart, and keeps the app consistent.

## Consequences

**Positive:** "Lab" means one thing in the product. Co-Admins stay in step as teams are added. One AI key and one usage view per research group. People in several labs can see where they are.

**Negative / risks:** A new table and a new level in every Admin check (`isTeamAdminOnTeam` resolves through the lab). Every "team" string in the app needs review. Logo uploads are a new file-handling path and need size, type and audit checks.

## Implementation (order)

1. **w4h-api:** `w4h.labs`, `w4h.lab_members` (role `admin`), `teams.lab_id`, `w4h.lab_branding`, `w4h.lab_ai_settings`; migration above; Admin checks through the lab; `/labs` routes (list, create, update, members, logo, AI settings, usage); `caps` and `team_memberships` in the JWT gain `labs`; regenerate `API_INDEX.md`.
2. **w4h-app:** header lab mark and switcher, `/lab/settings`, New lab, Invite Admin to the current lab, AI settings and Usage moved from team to lab, "team" copy reviewed.
3. **w4h-docs:** ADR-004, ADR-014, ADR-026, ADR-028, ADR-031 amendments; MVP rows below; Admin guide and quick-start.

**MVP rows to add when accepted (§3):** L-01 lab object and lab Admins; L-02 first sign-in creates a lab; L-03 header mark and lab switcher; L-04 lab settings: name, logo or wordmark; L-05 lab AI key, model and quota; L-06 lab usage view; L-07 move a team between labs.

## Open questions

- Does any lab need a team run by someone who is not a lab Admin (a site coordinator)? This ADR says no: that is a separate lab, linked by shares.
- Should the wordmark offer a choice of typeface? This ADR says no.

## Changelog

| Date | Change |
|---|---|
| 2026-12-04 | Draft opened. |
| 2026-12-04 | Accepted for implementation. Migration note clarified: `team_admin` remains a synced compatibility copy, while lab membership is the source of truth. |
| 2026-12-04 | Backfill labs with the same Admin set merge into one lab. Header shows the lab logo (not ADMIN/PROJECT). Lab settings: drop-zone logo, Save writes name and logo together. People invite: Admin = this lab; User = ticked projects. |
