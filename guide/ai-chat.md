---
title: PHI-safe AI chat
description: What PHI-safe means, which patterns are blocked, how the assistant works with your project's data, and how to try it without sending identifiable data to Claude.
card_title: AI chat
sort_order: 8
---

<p class="lead">
  <strong>PHI-safe AI chat</strong> is the in-app assistant with an always-on <em>egress filter</em>:
  identifiable health data and raw wearable rows are not sent to Claude.
  It is a HIPAA-aligned control, not a certification that every prompt is PHI-free.
</p>

Open it from the chat icon in the top nav, or with **⌘J** / **Ctrl+J**. The panel docks beside the page; use **full screen** in the chat header (Esc to leave) when you want more room. It sends **page context** (shell, route, team/project names) — not table rows. Answers are written for researchers: they should not cite internal design notes. Chat can draft a **contribution of any catalog kind** (SQL, CLI, notebook files, script, sample dataset, Postgres extension) or a **custom activPAL Events importer** (your PALAnalysis / PALbatch header line only — not data rows). A team Admin can **save it to the team**. For importers, see [Build an importer for your files](team-importers.md). To share it with other labs, follow [Share with the W4H community](submit-a-contribution.md). Run CLIs locally with your API key. W4H never runs `run.sh` from these drafts and does not host notebooks. The menus under the message box are **Agent / Ask**, then **model**, then **effort**; the microphone is in the box's top-right corner. **Agent** can look up project data and propose actions (the tool loop). **Ask** only answers, with no tools. Both stay on the same conversation — this is not a Help / Import / IRB switch. Model and effort come from the API: models Anthropic returned for this key, and Messages API effort levels (`low` … `max`). On an install that uses a local model (see [Keys and quota](#keys-and-quota)), the menu lists only the site's models, and effort has no effect. The model menu starts on **Auto**, which picks a model for each question: the smallest model for a short **Ask** question, the most capable one when you attach files or a data profile, ask it to draft an importer, SQL or a module, or the conversation gets long, and the lab's default model otherwise. An Auto answer says which model wrote it. Choose a model in the menu to use it for every question. The usage records note which questions Auto routed and why; **Default** effort leaves Anthropic’s model default. These choices stay in this browser.

The first time you open the chat, a card explains what the assistant sees, what it can do, who pays and why to check its numbers. Close it with **×**; it comes back only when those rules change.

Each conversation opens in a tab. **Double-click a tab** (or press **F2** on it) to rename the chat: **Enter** saves, **Esc** cancels. The history menu (clock icon) lists every chat with search, **Pin**, **Rename** and **Delete**.

In the message box, **Enter** sends and **Shift+Enter** starts a new line. Press **↑** to bring back your previous question in this conversation (press again for earlier ones) and **↓** to go forward. **Esc** returns to what you were typing. Type **`/usage`** for this lab’s quota and billing this month (it does not call Claude).

Answers appear as they are written. Press **Stop** (or **Esc**) to end one early. The text so far is kept, and if nothing was written yet your question returns to the message box. A stopped answer still counts toward the monthly token quota. After an answer, suggested follow-up questions appear as buttons; clicking one sends it.

The pills above the message box show what is shared with your next question: the page, project, Help page or contribution. Your role and team are always sent, because they decide what the assistant may tell you and which API key is used. Remove one with **×** and put it back with **+**. The pills stay under each question you sent until you reload. If you move to another project in the same chat, the assistant is told that the context changed.

**+** also attaches files to your next question. Text (`.txt`) and Markdown (`.md`) are sent as-is after the PHI scan (up to 100,000 characters). **Dumps** work like **Import…**: choose **files**, a **folder**, or a **zip** of CSVs, or drop them on the chat. They stay in the browser. W4H builds a **PHI-obscured profile** (wearer folders stripped, headers, column types, size, approximate row count). Same-header files are grouped so Claude does not see a list of wearers. Row values, GPS and wearer ids never go to Claude. Images, PDFs and JSON rows are still refused. Profiles are not saved with the chat.

The **microphone** dictates into the message box using speech recognition **on your device**, so audio is never uploaded. It needs a browser that supports this (recent desktop Chrome), and the first use may download a language model. Review the text before sending.

Operators: see [HIPAA Compliance](hipaa-compliance.md).

---

## Working with your project's data

Inside a project, the assistant can look things up and run queries for you. Ask, for example, *"Average heart rate per subject per day, as a table"* or *"Compute METs per minute from calories and keep them as a signal"*.

- **Steps.** While it works, a list of steps shows what it is doing: reading the project, listing signals, running a query. Open the list to see each step afterwards. It stops after 8 steps.
- **Queries.** The assistant writes a read-only SQL `SELECT`. W4H runs it as your project's own database role, which can read **only the datasets linked to this project**, for at most 15 seconds. You see the result table (first 1,000 rows), the SQL, and a **CSV** download. **Claude does not see the rows.** It gets the column names, the row count, and for number columns the count, mean, minimum and maximum (only when there are at least 5 values). Every query is recorded and audited.
- **Time series.** For wearable data the assistant uses built-in time-series steps instead of writing the SQL itself: resample a signal (for example hourly mean heart rate), line up several signals on one time grid, measure coverage (days with enough hours of data, a wear-time proxy), rolling averages, and comparisons such as weekday against weekend or before and after a date. Results with time can be shown as a **chart** or a **table**, and it can draw the same charts as the Analytics tab. Times are shown as recorded.
- **Nothing changes until you confirm.** To add an analysis, run one, save a write-up as a project page or keep a result as data, the assistant shows a card. The action happens only when you press **Confirm**, using your own permissions.
- **Keeping results as data.** **Save as signal** re-runs the query on all rows (up to 1,000,000) and stores the result as a new signal named `derived_<name>` in the dataset, with the SQL, its source tables, who saved it and whether AI wrote it. Imported data is never changed. It works like any other signal: charts, other queries. Saving needs the right to add data to the dataset (the team's Admin, or a project owner on that team).
- **Your result stays in your project until it is checked.** A saved result is visible only to this project and marked *Unreviewed*. Under **Project datasets → Where these signals come from**, a project owner or editor can **Validate…** it with a note on how it was checked. Then someone who can add data to the dataset can **Share with the dataset**, so every project on that dataset can use it, or make it project-only again. Saving it again clears the check.
- **Reviewed methods first.** If a catalog method already computes what you asked for (METs, wear compliance, heart-rate anomalies), the assistant uses or suggests it before writing its own query, and a saved result tagged with that measure is flagged next to the reviewed one.
- **Tables and cards stay on this screen** for this session. They are not saved in the conversation and are not sent back to Claude. Re-ask to see them again.

**Ask in SQL without the assistant.** A project Admin can add **Ask in SQL** from **Add analysis** on the Analytics tab. It runs your own `SELECT` with the same rules and offers **Save as a derived signal**. **Open as notebook** gives the same query from Python with your API key.

Outside a project, the assistant can only search Help and the Contributions catalog and link to screens.

---

## What “PHI-safe” means in HIPAA terms

HIPAA treats **Protected Health Information (PHI)** as individually identifiable health information held by a covered entity or business associate. When that information is stored or transmitted electronically, it is **ePHI** (Security Rule, 45 CFR Part 164). Wearable research data often includes ePHI when it can be tied to a person (subject IDs, emails, GPS tracks, raw samples, query result cells).

W4H’s **PHI-safe** label means:

| It does | It does not |
|---|---|
| Keep **raw dataset rows** and query cells out of Claude prompts: its tools return shapes, counts and cohort-level numbers, and the rows go only to your screen | Prove the deployment is HIPAA-compliant |
| **Block or ask about** outbound chat text that looks like identifiers, GPS, or raw samples | Catch every HIPAA Safe Harbor identifier (names in prose, dates of birth, full-face photos, and similar can still be typed) |
| Apply the same filter to **every** team and role, with no setting to turn it off | Replace a **Business Associate Agreement (BAA)** with Anthropic or your cloud host |
| Proxy Claude through the API so the **browser never holds** the Anthropic key | Treat chat transcripts as the HIPAA **audit log** |

Chat is optional. If no lab or platform key is configured, the rest of the app still works.

The filter is **always on**, for every team and role. **Clear identifiers** are blocked. When it is **not clear** that something is PHI, chat shows what it found and you choose **Edit** or **Not PHI, send anyway**.

The filter is **heuristic defense-in-depth**. Your organisation remains the covered entity or business associate for real PHI.

---

## What you can ask

There is nothing to select: the assistant tells from your question what you need, and one conversation can cover several topics.

| Topic | Use for |
|------|---------|
| **Using W4H** | How to **use W4H** for your role: which screen, who can invite, where API keys live. Links into Help. |
| **Importing data** | Getting files **into** W4H: drop a CSV dump in chat (headers/types only), or use Contributions / csv-batch. Full Import files… load is later. |
| **IRB** | Wearable privacy language, HIPAA-aligned access, draft DMP from project metadata |
| **Analysis** | How to **analyze data already in W4H**: derived metrics (e.g. energy expenditure), filter / plot / aggregate snippets **without pasting PHI** |

The assistant **links** Help (`/docs/{slug}`), Contributions (`/contributions/{slug}`), and this project's pages when those indexes have a match. Answers follow your **role** (Super admin · Admin · User). It is **not** IRB approval or legal advice.

### Role-based answers

The API resolves the UI role from the signed-in user and the active team (not from the chat text):

| UI role | Who | How the assistant should answer |
|---------|-----|----------------------------------|
| **Super admin** | Platform role Super admin | Platform Admin: SMTP, approve access requests (Admin invitation), audit, usage, settings, Contributions catalog CRUD. Not day-to-day PI trial work. |
| **Admin** | Team admin on the active lab | App shell: create projects, link datasets, invite members, share datasets, lab AI key on **Lab settings**, chat usage on Project people. Not Platform Admin. |
| **User** | Everyone else in the app shell | Work in assigned projects: linked datasets, project pages, personal API key / project token, browse Contributions. Point “create / invite / ingest” tasks to an Admin. |

If a task needs a higher role, the assistant should say **who** can do it instead of inventing a button that user cannot see.

### In-app links

Each turn the API injects a **Help index**, this project's **page titles**, and the **Contributions** catalog. The model is instructed to emit Markdown links only for those slugs (no invented URLs) and to finish with a short **See also** line when something matches. Clicks on `/docs/…`, `/admin/projects/…/edit`, and `/contributions/…` stay inside the Vue app (external `https://` links open in a new tab). Chat also rewrites `/projects/{slug}` to `/admin/projects/{slug}/edit` (project settings, members, and chat usage).

---

## Keys and quota

Claude calls are proxied by the API.

| Source | Who configures | When it is used |
|--------|----------------|-----------------|
| **Lab key** | Admin → **Lab settings**, or Super admin → Settings → Lab Anthropic key | App-shell chat for that lab (the lab pays Anthropic). Member usage is listed on **Project people**. |
| **Provisioned platform key** | Super admin → Settings | Platform Admin chat, and labs with **no** lab key, until the **monthly token quota** is used |

The saved key is shown as a **masked prefix** (not an empty `sk-ant-…` field). Paste a new value to replace it, then Save; the full secret is never returned. **On file** only means ciphertext (or `ANTHROPIC_API_KEY`) is present. **Live** means Anthropic accepted the key. A stored key Anthropic rejects is **Rejected by Anthropic**. Super admin sets the **default model** from Anthropic’s model list when the key is live; otherwise from a built-in Claude catalog.

Super admin can disable AI platform-wide.

**Local model.** An install can use its own AI model instead of Anthropic. The person who installed W4H sets this up; it is not a setting in the app. Then no AI request leaves the site's computer or network. Anthropic keys are kept but not used, and the monthly quota does not limit chat. **Settings → AI** shows **Model server: Local model**, and **Lab settings** says the lab key is not used. The PHI filter and the agent's rules are the same. Answers are usually weaker than Claude's, especially for multi-step questions and SQL.

---

## What is allowed vs blocked

For every message:

**May go to Claude**

- Route, role, team/project **names**
- Dataset **name**, schema **column names/types**, subject **counts**, aggregate date ranges
- For a query the assistant ran: its SQL, column names and types, row count, and per-column count/mean/min/max of number columns (5 or more values). A tool result that looks like it holds an identifier is withheld and the step says so
- Help / docs text and your question, if it passes the scan
- **Dump profile:** drop a CSV in chat; the app sends headers, types and sizes only — not source identifiers, GPS, or row values

**Must not go to Claude**

- Dataset rows, query result cells, data files, images, PDFs
- Query result rows: they go to your screen only

### Patterns the filter looks for

The scanner checks your message and attached files before every send, and shows you the text that matched. **Clear** matches are blocked (`PHI_BLOCKED`, recorded as usage event `ai.chat_blocked`). **Unclear** matches ask you first (`PHI_REVIEW`); if you send anyway, the audit log records that you confirmed and the reason, never the text. Earlier assistant answers never block you: identifiers in them are removed before they are sent back to Claude.

| Reason shown | Typical match (do not use real identifiers) | Result |
|---|---|---|
| `email` | An email address | Blocked |
| `ssn` | `NNN-NN-NNNN` | Blocked |
| `mrn` | `MRN` / `medical record` followed by an ID with digits (a mention without digits only asks) | Blocked |
| `subject_id` | `subject_id:`, `participant_id:`, `patient_id:` (and similar) | Blocked |
| `gps` | Coordinates with several decimal places, e.g. `34.0522, -118.2437` | Blocked |
| `long_identifier` | A run of **9 or more** digits | Asks |
| `raw_signal_or_location` | Phrases such as *raw timeseries*, *gps track*, `lat:`, `lon:` | Asks |

UUIDs that appear as conversation IDs are generally allowed so the chat UI can function.

---

## Try it (demo script)

Use **synthetic** examples only. Do not paste real study data.

1. Open chat (**⌘J**).
2. **Allowed:** ask:

   > How do I map a heart-rate CSV to GeoMTS without pasting rows?

   You should get a reply. Successful turns record usage event `ai.chat`.

3. **Blocked — identifier:**

   > Please analyze subject_id: DEMO-10482 heart rate samples.

   Expected: blocked; message about removing identifiers, emails, GPS, or raw samples. Nothing is sent to Claude.

4. **Blocked — email or GPS** (pick one):

   > Follow up with researcher@example.org about this cohort.

   > The GPS track starts at 34.0522, -118.2437.

   Expected: blocked (`email` or `gps`).

5. **Asks — raw samples language:**

   > Here is the raw timeseries for plotting.

   Expected: the phrase is shown with **Edit** and **Not PHI, send anyway**. Nothing is sent until you choose.

If chat is empty (“not available”), configure a team or platform key first; the filter only runs when a send is attempted.

---

## What not to put in chat

- Names, dates of birth, addresses, phone numbers, or medical record numbers of real people
- Copied table cells, CSV snippets, notebook outputs, or GPS traces from a study
- Screenshots of identifiable dashboards

Ask about **how** to import, map, or analyze. You can **drop a CSV dump** in chat: only a header/type profile is sent. Do not paste table cells. Full **Import files…** ingest (load the dump into a dataset from that profile) is still later.

---

## Roadmap (post-MVP)

Still planned beyond what you see today:

| Capability | Today | Later |
|------------|-----------|----------|
| LLM vendor | **Claude** (Anthropic) via server proxy, or one **local model** the install sets up | Other cloud providers |
| Turn shape | Multi-step **agent tools** inside a project: lookups, scoped read-only queries, confirm cards | Drafts of new contributions from a query, evaluation set, readiness and data-quality tools |
| Ingest assistant | Planned: app builds obscured profile → chat → you confirm → import | Richer agent UX; still no LLM filesystem access |

Streaming replies are already part of chat.

Design: [ADR-014](../dev/ADR-014-ai-assistant-claude.md), [ADR-034](../dev/ADR-034-agentic-ai-sql-agent.md).
