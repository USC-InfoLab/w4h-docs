---
title: "ADR-036 — Labs: the group of teams an Admin runs"
description: A lab holds one or more teams and is run by its Admins. Admin is a lab role. Users belong to projects. Each lab has its own name, logo or wordmark, AI keys and usage.
updated_by: nocera@usc.edu
updated_at: 2026-12-26T00:00:00.000Z
---

**Status:** Accepted  
**Date:** 2026-12-04  
**Amends:** [ADR-004](ADR-004-acl-roles.md) (Admin becomes a lab role), [ADR-028](ADR-028-platform-access-requests.md) (an approved Admin creates a lab), [ADR-031](ADR-031-builtin-database-install-mode.md) (pilot bootstrap creates a lab), [ADR-014](ADR-014-ai-assistant-claude.md) / [ADR-026](ADR-026-multi-provider-llm.md) (AI keys and quota move from team to lab), [ADR-010](ADR-010-soft-delete-no-hard-deletion.md) (lab gains an `active`/`deactivated` status, §8 below)  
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

```mermaid
graph TD
    Admin["🧑 Lab Admin"] -->|Admin on every team in| Lab["🏷️ Lab"]
    Lab -->|owns| T1["👥 Team A"]
    Lab -->|owns| T2["👥 Team B — a lab usually has only one"]
    T1 -->|owns, as siblings| Pr1["📁 Project"]
    T1 -->|owns, as siblings| Ds1["🗄️ Dataset"]
    Pr1 -. links the dataset it needs .-> Ds1
    User["🧑 User"] -.->|Admin or User, ticked on| Pr1
```

A project does not *contain* a dataset — a team owns both as siblings, and a project links the datasets it needs (ADR-012). A User is not a member of a team; they are added to a **project**, and their team membership (where the UI still shows one, e.g. `team_members`) follows from that. A Lab Admin needs no such per-project step — Admin is a lab-wide role.

### 2. Creating labs and teams

- An approved Admin (ADR-028) or the pilot's first person (ADR-031) names their **lab** on first sign-in. W4H creates its first team with the same name.
- **New team** (account menu) creates a team in the **current lab**.
- **New lab** (account menu) is available to any Admin **who does not already Admin a lab** (§2a). The creator becomes its only Admin.
- The Super admin creates no labs and no teams (unchanged).

### 2a. One lab per Admin

An account is Admin of **at most one lab, ever**. Reviewed against real reasons a PI might want a second one, and each turns out to already have a narrower, correct answer that does not need a second lab:

- **Separate funding or compliance silos** (a grant that can't share a budget line or an IRB with another) — a **team** per funding source inside the one lab, not a second lab. The lab is the Admin-roster/branding/AI-budget unit; the grant boundary is a catalog boundary, which is what a team already is.
- **Running a shared core facility alongside a personal research group** — same answer: a **team** per funding code or mission, one lab.
- **Moving to a new institution, or winding an old lab down** — not a lab-lifecycle feature at all. On the same instance, the person gets a **new account** under the new institutional email, and the old account shares its datasets to the new one like any other cross-account share (ADR-002/012); the old lab deactivates (§8) once empty of active work. Moving to a different W4H instance is a data export/transfer problem, outside what "lab" means here.
- **One person working across multiple PIs' groups** — this was the one real candidate for letting an account touch more than one lab's Admin roster, and it is a **governance (IRB), not a software, question**: whether it is a jointly-run lab with both PIs as co-Admins (§3, `lab_members` holds both), or one PI's lab with the collaborator added as a plain team member/project collaborator, is for the IRB protocol to say — the app does not need its own concept of "an Admin who runs two labs" to represent it. A person who is a *User* (not Admin) on projects in two different labs is unaffected by this rule — ordinary project membership, not lab Admin standing (§1, §4).

**Enforcement:** `lib/labs.js` — `insertLab` (New lab) and `addLabAdmin` (Invite Admin, Add admin, promoting an existing team member to `team_admin`) all reject with `400 "This account is already Admin of another lab. One lab per Admin."` if the target already has a `lab_members` row for a *different* lab id. Re-adding someone already Admin of *this* lab (the sync/idempotent case, e.g. a second team in the same lab) is unaffected. Not retroactive: an account that already admins two labs from before this rule keeps both; the rule only blocks a *new* second lab-Admin assignment going forward.

### 3. Inviting

- **Invite Admin:** the person becomes Admin of the **current lab** (blocked if they already Admin a different one, §2a).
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

`lab.create`, `lab.update`, `lab.admin.add`, `lab.admin.remove`, `lab.logo.update`, `lab.ai_settings.update` (never the key itself), `team.move_lab`, `lab.deactivate`, `lab.reactivate`, `lab.delete` (§8, payload carries the deleted lab's name, slug and admin list since the row itself is gone afterward) — recorded with the acting Admin's id even when it is their own lab, not only when a Super admin acts.

### 8. Deactivating, and hard-deleting an empty, lab (amends ADR-010)

A lab created in error, or left over after a PI's work moves entirely into another lab, has no way to go away: §2 covers creating a lab, nothing covers retiring one. `w4h.labs` has no `status` column and `routes/labs.js` exposes no delete or deactivate route — confirmed by reading both. A lab with zero teams (the common case: the 1:1 lab the migration or first sign-in created, now unused once its work moved to a deliberately-named **New lab**) just sits in everyone's lab switcher forever.

**Two different actions, because a lab is not PHI but a team is where PHI-bearing work starts.** `lab.*` audit events (`create`, `update`, `admin.add/remove`, `logo.update`, `ai_settings.update`) are lab-housekeeping: who renamed it, who holds the AI key — never a PHI-touch event. Every event that *does* touch PHI (ingest, dataset read, chat use, …) is keyed to `team_id` / `project_id` / `dataset_id`, never to `lab_id` — confirmed against the audit list in §7. And the schema already makes this structural, not a promise to keep: `teams.lab_id … ON DELETE RESTRICT` means Postgres itself refuses to delete a lab row while any team still references it, so a hard delete can never reach a team, a project or a dataset — only a lab with **zero teams**, which by construction has never carried any PHI-bearing work. That is a materially different, narrower case than ADR-010's "no hard deletion of users, teams, or datasets," and it is the one place this ADR adds a real hard-delete path rather than a status flip:

| Lab state | Action available |
|---|---|
| Has one or more teams (active or deactivated) | **Deactivate** only (status flip, reversible) |
| Zero teams | **Deactivate**, or **hard-delete** |

**Who, for both: the lab's own Admins — not Super-admin-gated**, the same as every other lab action in this ADR (create, rename, logo, AI key, move a team, invite). Gating this behind Super admin, as first drafted here by analogy to team deactivation (T-04), was inconsistent with that self-service model. A Super admin can still act on **any** lab as a backstop (e.g. abuse, or every Admin of a lab has left) — self-service adds a path, it does not remove the oversight one. **This does not touch T-04** (team deactivation stays Super-admin-only) — see Open questions.

**Deactivate (any lab):** reversible status flip, `w4h.labs.status` — `active` / `deactivated` (ADR-010 lifecycle table, Lab row). Cascades: every team currently `active` in that lab is set to `deactivated` too, each as its own audited `team.deactivate`. Datasets, projects and membership rows are untouched — nothing is hidden or deleted underneath a deactivated team, only new access through it stops. A lab with no teams deactivates with no cascade. Reactivation (any Admin of the lab, or Super admin) does **not** cascade-reactivate teams that were already deactivated before the lab-level cascade, so one is never silently resurrected along with ones the cascade itself turned off.

**Hard-delete (only when the lab has zero teams):** `DELETE FROM w4h.labs WHERE id = $1 AND NOT EXISTS (SELECT 1 FROM w4h.teams WHERE lab_id = $1)` — the `NOT EXISTS` guard is redundant with `ON DELETE RESTRICT` but makes the API's own precondition explicit rather than relying on the database to throw. `lab_members`, `lab_branding`, `lab_ai_settings` cascade-delete with it (`ON DELETE CASCADE` already in the schema) — none of them is PHI or an audit record. Before deleting, write one `lab.delete` audit row with a snapshot of the lab's name, slug and admin list in the payload (not just its id), so "a lab named *X* existed and was deleted by *who*, *when*" is permanently answerable even though the row and its earlier `lab.create`/`lab.update` entries' `entity_id` no longer resolve to a live record — exactly the "who did what, when" guarantee that matters, kept, while the empty scaffolding itself is actually gone. **A lab that still has teams cannot be hard-deleted** — the Admin must move them elsewhere (§2 / L-07) or there is nothing to delete until none remain; it is never offered as a choice in the UI for a non-empty lab, not just blocked server-side.

**Guard on both actions, because this is now self-service (Super admin's judgment was the guard before):** refused if it would leave any Admin of that lab — the acting one or a co-Admin — with zero active labs.

**UI:** `/lab/settings` (§5) gains **Deactivate this lab** for any lab, and **Delete this lab** instead, enabled only once its team count is zero, with a confirm naming the Admins who will lose it. A Super-admin `/admin/labs` list/edit (parallel to `/admin/teams`) is kept too, for the backstop case and so still-existing (deactivated) labs stay reviewable platform-wide — it has no view of a deleted one beyond its `lab.delete` audit entry, by design.

**Not done:** deleting a lab's branding, AI key or usage history on deactivation (preserved, same as everything else under ADR-010 for a lab that still exists); any automatic merge or reassignment of a deactivated lab's teams into another lab (that is the existing, separate **move a team** action, §2 / L-07, done by choice); hard-deleting anything other than an empty lab — teams, datasets, projects, and users keep the no-hard-delete rule exactly as ADR-010 states it.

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

**MVP rows to add when accepted (§3):** L-01 lab object and lab Admins; L-02 first sign-in creates a lab; L-03 header mark and lab switcher; L-04 lab settings: name, logo or wordmark; L-05 lab AI key, model and quota; L-06 lab usage view; L-07 move a team between labs; L-08 deactivate/reactivate a lab, cascading to its teams (§8, Draft).

## Open questions

- Does any lab need a team run by someone who is not a lab Admin (a site coordinator)? This ADR says no: that is a separate lab, linked by shares.
- Should the wordmark offer a choice of typeface? This ADR says no.
- **Should team deactivation (T-04) also move from Super-admin-only to self-service for the team's own (lab) Admin, now that §8 makes the equivalent lab-level action self-service?** Left open here. Arguments for: consistency — every other team-lifecycle action (T-01 create, T-05 edit) is already Admin self-service, and §8's cascade already lets an Admin deactivate every team in their lab *indirectly*, by deactivating the lab around them, which is a strange, roundabout way to reach the same result as directly deactivating one team. Arguments against: a team can be shared cross-org (ADR-027) in a way a whole lab is not, so deactivating one team can remove a collaborator's only access to a project in a way deactivating your own, privately-run lab cannot — that extra blast radius may be worth keeping an oversight step for. Resolve in a follow-up amendment rather than guessing here.

## Changelog

| Date | Change |
|---|---|
| 2026-12-04 | Draft opened. |
| 2026-12-04 | Accepted for implementation. Migration note clarified: `team_admin` remains a synced compatibility copy, while lab membership is the source of truth. |
| 2026-12-04 | Backfill labs with the same Admin set merge into one lab. Header shows the lab logo (not ADMIN/PROJECT). Lab settings: drop-zone logo, Save writes name and logo together. People invite: Admin = this lab; User = ticked projects. |
| 2026-12-23 | §8 (amendment, Draft): lab gains `active`/`deactivated` status (ADR-010). First drafted Super-admin-only, by analogy to team deactivation (T-04); revised same day to **self-service for the lab's own Admins** (Super admin kept as a backstop over any lab) after review found the Super-admin gate inconsistent with every other self-service lab action in this ADR. Deactivating a lab cascades to deactivate its teams (not reversed on lab reactivation); a lab with no teams (the common leftover-default case) deactivates with no cascade; blocked if it would leave an Admin of that lab with zero active labs. New `/lab/settings` deactivate action plus a Super-admin `/admin/labs` backstop list/edit, parallel to `/admin/teams`. Whether T-04 (team deactivation) should move to the same self-service model is left open. MVP L-08 added. |
| 2026-12-23 | *Fixed:* `GET /teams` always returned every team across every lab a caller administers, so a lab Admin on an unrelated, empty lab still saw another lab's teams on the Teams page — exactly §3's rule ("project menu lists only the current lab's projects") not yet applied to teams. `TeamsView.vue` now filters to the active lab's teams for a lab Admin (unfiltered, with each row's lab named, for the Super admin's platform-wide `/admin/teams`); its stale pre-ADR-036 "a team is your lab" copy is corrected to name the team's owning lab. The missing nav entry to `/teams` itself (People, Lab settings, Contributions were linked; Teams was not) is also added, both in the team-admin and Platform Admin shells. Team-admin nav reordered to the lab hierarchy, biggest to smallest: Home, Lab settings, Teams, Projects, Datasets, People, Contributions. |
| 2026-12-23 | §1 gains a diagram: a project does not contain a dataset, a team owns both as siblings and a project links the dataset it needs (ADR-012); a User is added to a project, not to a team, and a Lab Admin needs no per-project step. Same figure added to `guide/welcome-admin.md` for Admins reading Help. |
| 2026-12-24 | §8 revised again: a lab with **zero teams** may be **hard-deleted**, not only deactivated — amends ADR-010 for labs specifically. Rationale: a lab is pure organizational scaffolding, carries no PHI itself, and `teams.lab_id … ON DELETE RESTRICT` already makes it structurally impossible to delete one that still has a team (so a dataset or project can never be reached by this). A `lab.delete` audit row (name, slug, admin list) is written first, kept forever like every other audit entry, so "who deleted what, when" survives even though the row itself does not. ADR-010's own lifecycle table and intro line gain the same carve-out. MVP L-08 updated. |
| 2026-12-26 | **§2a added: one lab per Admin.** An account may Admin at most one lab. Reviewed the candidate reasons a PI might want a second lab (separate funding/compliance silo, a core facility alongside a personal group, an institutional move, one person across multiple PIs' groups) and each already has a narrower, correct answer that doesn't need a second lab: a **team** per funding source/mission inside the one lab; institutional moves are a new-account-plus-share question, not a lab feature; multi-PI collaboration is an IRB governance question the app does not need to model. A User (non-Admin) on projects in two different labs is unaffected — this rule constrains only `lab_members` standing. Enforced in `lib/labs.js` (`insertLab`, `addLabAdmin`), covering New lab, Invite Admin, Add admin, and promoting a team member to `team_admin`; not retroactive. §2 and §3 note the new guard. |
