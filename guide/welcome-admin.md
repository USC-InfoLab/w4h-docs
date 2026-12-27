---
title: Welcome — Admin
description: Create a project, load data, then analyze and document — invite people and extra teams are optional later.
card_title: Welcome — Admin
action_label: Next steps
is_feature_card: true
card_order: 1
sort_order: 0
---

<p class="lead">
  You run the trial in the <strong>app shell</strong> (<code>W4H Toolkit</code>).
  On a <strong>pilot install</strong> your lab already exists when you sign in.
  If Super admin approved your <strong>Request access</strong> instead, W4H creates your lab on first sign-in, named after you (you are its Admin).
</p>

Projects in depth: [Setting Up Projects](setting-up-projects.md). Platform overview: [Quick Start](../quick-start.md). Point researchers to [Welcome — User](welcome-user.md).

```mermaid
flowchart TD
  Admin["You — Admin"] -->|Admin on every team in| Lab["Lab"]
  Lab -->|owns| Team["Team — most labs need only one"]
  Team -->|owns| Project["Project"]
  Team -->|owns| Dataset["Dataset"]
  Project -.->|links the dataset it needs| Dataset
  User["Invited User"] -.->|added to| Project
```

A project does not hold the data itself — your team owns datasets and projects side by side, and a project links the dataset(s) it needs. An invited **User** is added to a project, not to the team; you (the Admin) have full access to the whole lab without that step.

---

## Next steps

Core path for the pilot (solo is fine):

| Step | Where | Why |
|---|---|---|
| **1. Create a project** | Project dropdown → **Add project** | Starts with an empty linked dataset. Study workspace: linked datasets, analytics, notebooks, and **project documentation** (protocol and notes) together. Inviting colleagues can wait. |
| **2. Import your files** | **Datasets** → open the project's dataset → **Import files…** | Linking does not load data. Drop **your** export in the dialog (Fitbit, glucose monitor, Empatica EmbracePlus or E4, …). Open a file to peek rows and column histograms before **Load**. For Empatica Cloud, choose **EmbracePlus** (not the E4 data recorder), then one zip for the whole site, one zip per participant, or the unzipped `participant_data` folder. Glucose accepts Clarity/Libre CSV and Libre `.txt`. The command line is optional. Shared Fitbit/ICDE **sample data** packages are under **Contributions** for demos — not in this dialog. A dataset that already has tables uses **Re-run import…** (**Update** or **Full**). To empty the tables without reloading, **Start over** on that project card (not catalog Edit dataset). Runs on your personal API key. Leave Super-admin Samples sandbox datasets alone (read-only). Tables and stats show on the overview once data is loaded. |
| **3. Explore your data** | **Project analytics** · project documentation | *Explore signals* charts any loaded dataset; export a notebook from an analysis card when you want to continue outside the app. Browse **Contributions** for more tools. Keep protocol and working notes in the same project’s documentation (not platform Help). To share interactive notebook output, **Publish a report…** (Admin only, your team's datasets). See [Charts and Reports](charts-and-reports.md). |

Admin home then lists **Your studies**: each project, whether it has data, and its next step (**Import files**, **Add protocol** or **Explore**). The setup guide hides itself once a study has data; **Show setup guide** brings it back. **Needs attention** appears only for pending invites or missing AI access.

**Optional later**

| When you need it | Where | Notes |
|---|---|---|
| Rename your lab | **Lab settings** | W4H names it "<your name>'s lab" at setup or first sign-in. Its first team has the same name. |
| Lab mark and AI key | **Lab settings** (building icon in the rail) | Rename the lab, drop a logo (PNG, JPEG or WebP, up to 256 KB) or choose a file, then **Save**. Optional header text is used only if there is no logo. Paste the lab Anthropic key on the same page. |
| Invite people | **People → Invite** | **Admin** gets the whole lab. **User** gets the projects you tick. An existing account is updated. SMTP must work (ask Super admin if invites fail). |
| Another team in this lab | Account menu → **New team** | For a site or sub-group. Projects still show in this lab’s project menu. |
| Share a tool you drafted | [Share with the W4H community](submit-a-contribution.md) | Save the chat draft to your team. On its page, put the files in a public GitHub repository, link it and press **Submit to W4H**. The Super admin lists it in **Contributions**. |

On a pilot install, Admin home also has a **Pilot** box: the pilot tasks, your usage log (**Profile → Usage export**, sent only when you choose) and, for the person who installed it, the recovery record.

API keys are **not** a separate home-page step. You need a personal key only when you run a contribution (ingest or analysis). Never commit keys.

---

## Samples vs your trial

| | **W4H Samples** | **Your team** |
|---|---|---|
| Data | Synthetic demos Super admin seeded | Real or synthetic data you ingest |
| Your role | Team **member** (viewer on the sandbox project) | **Admin** of your lab |
| Ingest | Do not re-ingest (writes collide) | Ingest into **your** catalog |
| Analysis | Re-run contribution notebooks with **your** personal API key | Same, against datasets **linked** to your project **and loaded** (tables present) |

---

## What you should not do

- Do not paste subject IDs, GPS, emails, or CSV cells into chat or GitHub.
- Do not use a shared team API key in notebooks — use your personal key.
- Super admin is not a project member; do not wait for them to link datasets or ingest.

---

## Users on your project

Point researchers to [Welcome — User](welcome-user.md) and [Contributions]({{APP_URL}}/contributions). They work in assigned projects; they do not create labs or teams, add datasets, or edit raw tables.

**Design:** [ADR-036](../dev/ADR-036-labs.md) (labs), [ADR-004](../dev/ADR-004-acl-roles.md) (invite Admin vs User).
