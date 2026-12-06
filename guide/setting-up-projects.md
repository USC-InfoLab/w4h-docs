---
title: Setting Up Projects
description: Create projects and link multiple datasets — owned, shared, and from your other teams.
updated_by: nocera@usc.edu
updated_at: 2026-11-04T19:10:00.000Z
sort_order: 2
is_feature_card: true
card_title: Setting Up Projects
action_label: Read the guide
card_order: 4
---

<p class="lead">
  A <strong>project</strong> is the study workspace: people, linked datasets, analytics, notebooks, and
  <strong>project documentation</strong> (protocol and notes) together.
  Datasets stay owned by a <strong>team</strong>; projects <em>link</em> them — they do not move ownership.
  Browse reusable tools under <a href="{{APP_URL}}/contributions">Contributions</a>.
</p>

This guide is for **Admins** (and Super admins reading for context). First-week checklist: [Welcome — Admin](welcome-admin.md). It covers single-team multi-dataset projects and cross-team setups via **shares**.

**Shells:** Admins work in the **app shell** (`W4H Toolkit`). Super admins stay in **Platform Admin** (`W4H Toolkit Admin`) for bootstrap only — they do not toggle into the app shell.

---

## Concepts at a glance

| Term | Meaning |
|---|---|
| **Lab** | Research group: name, logo, Admins, AI key. The header mark and the project menu are for this lab. |
| **Team** | Owns datasets and projects **inside one lab** (a site or sub-group). |
| **Project** | Analysis workspace with **one** owning team. Listed with the other projects in that lab. |
| **Link** | Attach a dataset to a project (`project_datasets`). Done on the project page. |
| **Share** | Let **another team** use a dataset. Does **not** share the project. |
| **Discoverable** | Other teams can see name/description under **Others** — still need a share to link/query. |

```mermaid
flowchart LR
  subgraph TeamA["Team A"]
    DSA["Dataset A1, A2…"]
    PA["Project P"]
  end
  DSA -->|"link"| PA
```

---

## Who does what

| Goal | Who | Where |
|---|---|---|
| Request platform access (new PI) | Prospective PI (USC email) | Login screen → **Request access**, then confirm the emailed link |
| Approve a PI | Super admin | **Requests** → **Approve** — sends the Admin invitation. The Super admin does not create or approve teams |
| Create your teams / trials | Admin (PI) | First sign-in → **Create your team**, then **Team** dropdown → **New team** (T-15) — Super admin does **not** approve each trial |
| Create a project | Team admin | **Projects → Add Project** |
| Create / own datasets | Team admin | **Datasets → Add Dataset** (name/catalog). Tables appear after ingest. |
| Ingest tables | Team admin / project Admin | Empty dataset → **Import…** (drop your export; peek a file before Load). A dataset that already has tables → **Re-run import…** (**Update** / **Full**). To empty the tables without reloading, **Start over** on the project dataset card (not catalog Edit). Notebook or `--data-dir` remain optional. Shared sample data packages are under **Contributions**, not this dialog. |
| Link datasets | Team admin / project owner | Project **Datasets** (declarations only — not ingest) |
| Run analytics | Project User (or Admin) | Contributions analysis tools against **loaded** (tables present) datasets |
| Share a dataset to another team | Owning Team admin | Dataset edit → **Shares** |

### Onboarding vs trial setup

Super admin only bootstraps **who** may run trials on the platform: they read an access request, then click **Approve**. They do not approve study design, datasets, or projects — that is entirely the Team admin (PI) role. See MVP §3.0.

---

## Path A — Same team, multiple datasets

Use this when all study datasets already belong to **one** team (the usual case).

### Steps

1. Open **Projects → Add Project** and set the **owning team** to that team.
2. Open the project → **Project datasets**.
3. **Add** each dataset you need (any number). Linking does not load tables.
4. Adapt an ingest notebook from Contributions for your export (CLI in the same repo for incremental updates). Tables on the dataset overview mean it is loaded.
5. Add **Members** from that team: **Admin** (can ingest dataset tables) or **User** (can run analytics). Super admin is not assigned on a project.

```mermaid
flowchart TD
  Start([Start]) --> CreateProj[Create project on Team T]
  CreateProj --> Link1[Link dataset D1]
  Link1 --> Link2[Link dataset D2]
  Link2 --> LinkN[Link dataset Dn…]
  LinkN --> Ingest[Ingest tables via Contributions]
  Ingest --> Members[Add project members]
  Members --> Done([Ready for analysis])
```

**Picker contents for Team T:** datasets owned by T, plus inbound shares to T, plus datasets you **admin** on your other teams (see Path C).

---

## Path B — Peer team shares data into your project

Use this when Team B owns a dataset you need inside a Team A project.

```mermaid
sequenceDiagram
  participant BA as Team B admin
  participant DS as Dataset (owned by B)
  participant AA as Team A admin
  participant PA as Project on Team A

  BA->>DS: Share → Team A
  Note over DS: Appears for A as Shared by Team B
  AA->>PA: Link shared dataset
  Note over PA: Visible only to Team A<br/>Team B does not see project P
```

### Steps

1. **Team B admin:** open the dataset → **Shares** → share with **Team A** (access usually `read`).
2. **Team A admin:** open (or create) a project owned by **Team A**.
3. In **Linked datasets**, add the row labeled **Shared by Team B**.
4. Optionally also link Team A’s own datasets on the same project.

**Important:** Sharing the dataset does **not** give Team B access to Team A’s project (or the reverse).

---

## Path C — You admin several teams (dual-hat)

You are Team admin on Team A and Team B, and want one modeling project that uses datasets from both.

You do **not** need a new team.

1. Create the project under **one** of your teams (e.g. Team A).
2. In **Linked datasets**, pick:
   - **This team** — Team A’s datasets  
   - **Shared by …** — inbound shares  
   - **Your team · Team B** — datasets you admin on B  
3. When you link a Team B dataset, the platform **auto-shares** it to Team A, then links it (audited).

```mermaid
flowchart TB
  subgraph Teams["Teams you admin"]
    A["Team A datasets"]
    B["Team B datasets"]
  end
  P["Project owned by Team A"]
  A -->|"link (local)"| P
  B -->|"link → auto-share to A"| P
```

---

## Path D — Reciprocal modeling (two workspaces)

Both teams need to analyze the union in **their own** UI.

MVP does **not** support a single jointly owned project. Pattern:

1. A shares datasets to B; B shares datasets to A (as needed).
2. **Each** team creates **its own** project and links owned + inbound-shared datasets.

```mermaid
flowchart LR
  subgraph ASide["Team A"]
    PA[Project A]
  end
  subgraph BSide["Team B"]
    PB[Project B]
  end
  DSA[(A datasets)] --> PA
  DSB[(B datasets)] --> PB
  DSA -.->|share| PB
  DSB -.->|share| PA
```

---

## Choosing a path

```mermaid
flowchart TD
  Q1{All datasets already<br/>on one team?}
  Q1 -->|Yes| A[Path A: one project, link many]
  Q1 -->|No| Q2{Same person admins<br/>all owning teams?}
  Q2 -->|Yes| C[Path C: project on one team;<br/>link + auto-share from others]
  Q2 -->|No| Q3{Peer team will share?}
  Q3 -->|Yes| B[Path B: share then link]
  Q3 -->|Both need a workspace| D[Path D: reciprocal shares<br/>+ two projects]
```

---

## Switching projects

Pick a project from the project menu at the top of the page. W4H saves your choice to your account, so the next time you sign in, on any browser or computer, Home opens on that project. If you no longer have access to it, Home opens on your first project instead.

## Archive a project

W4H does not delete a project. **Project settings → Archive project** keeps this page open, marks the project archived, and hides it from the project menu. People, datasets, and pages stay as they are. A dataset linked to the archived project stays on any other project that uses it.

**Restore** on that same page puts the name back in the menu. **Archived projects** at the bottom of the project menu opens the list. From an archived project, the **Archived projects** breadcrumb goes back to that list.

---

## UI checklist

| Screen | What to do |
|---|---|
| **Contributions** | Ingest (Admins) or analytics (Users). Sandbox re-run is not a per-user ingest. |
| **Datasets** | Filters **All / Mine / Others / Shared**. Create catalogs; set **Discoverable**; manage **Shares** on edit. |
| **Projects → Add** | Name, description, **owning team**. |
| **Project edit → Project datasets** | Add/remove **declarations**; labels show This team / Shared by… / Your team · … Ingest is via Contributions. |
| **Project edit → Members** | **Admin** ingests tables; **User** runs analytics. Only users on the owning team. |
| **Project settings → Archive** | Stays on the page, marked archived, and drops out of the project menu. Find it later under **Archived projects** in that menu. Restore on Project settings. |
| **Dataset edit → Shares** | Push share to another team; revoke. Overview: `/admin/datasets/shares`. |

---

## Common mistakes

| Mistake | Better approach |
|---|---|
| Create a **new team** just to “hold” a multi-study model | Create a **project** on an existing team and link datasets (Path A/C) |
| Expect the project picker to list every discoverable dataset | **Others** is metadata only; link requires ownership, share, or dual-hat admin |
| Assume share opens the other team’s project | Share ≠ project access |
| Link from the dataset page | Links are managed on the **project** |

---

## Related docs

- [Quick Start](../quick-start.md)
- [Welcome — Admin](welcome-admin.md)

Design: [ADR-012](../dev/ADR-012-project-dataset-linking.md), [ADR-002](../dev/ADR-002-cross-trial-sharing.md), [ADR-004](../dev/ADR-004-acl-roles.md), [ADR-028](../dev/ADR-028-platform-access-requests.md).
