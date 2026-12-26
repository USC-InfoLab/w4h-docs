---
title: Pilot security questions — draft answers
description: For the W4H team. Draft answers to a pilot site's questions about the PHI egress filter, outbound destinations, agent capabilities, logs and retention, remote access, mail relay, running without AI, test data, and how to verify any of it from the public code. Checked against code on 2026-12-12; open items marked.
updated_by: nocera@usc.edu
updated_at: 2026-12-19T00:00:00.000Z
---

**Status:** Draft. Checked against `w4h-api` and `w4h-docker` on branch `luciano/docker-pilot-install`, 2026-12-12. Local model option (§2) added 2026-12-13. Self-verification preamble and §6 (indirect-identifier / longitudinal re-identification gap) added 2026-12-19.
**Relates to:** [ADR-014](ADR-014-ai-assistant-claude.md) (PHI-safe chat), [ADR-034](ADR-034-agentic-ai-sql-agent.md) (agent, scoped SQL), [ADR-031](ADR-031-builtin-database-install-mode.md) (pilot package, relay, usage export), [ADR-011](ADR-011-hipaa-audit-logging.md), [Pilot mail relay runbook](pilot-mail-relay-runbook.md), [SC-CTSI pilot plan](sc-ctsi-pilot-plan.md).

Items marked **TODO** must be settled before this is sent.

---

## How to check any of this yourself

Nothing below should be taken on our word alone — the code is public, and a reviewer doesn't need to wait on us:

- **Read the code.** Every file named in this document (`w4h-api/lib/ai/phi.js`, `lib/ai/tools.js`, `lib/sql-scope.js`, the `w4h-docker` Compose and mail-relay files, …) is on GitHub under `USC-InfoLab/`, MIT licensed — no account or request needed.
- **Watch the wire on a real install.** Bring up a pilot install and observe its outbound traffic independently of anything we say: `docker network inspect`, a host-level capture (`tcpdump`, Wireshark), or a firewall/proxy that logs connections. Block egress entirely and see what breaks, and what doesn't.
- **Point an AI at the code instead of at this document.** Clone the repositories (or run a coding assistant — Claude, ChatGPT, anything — against the running image's filesystem, e.g. `docker exec`/`docker cp` out the files first) and ask it directly: "list every outbound call this container can make," "does this PHI filter catch indirect identifiers," "where does this suppression threshold come from." That is the same review invited below under "What we run ourselves," and it reads the exact code running on the reviewer's own machine — there is no private build.
- **Confirm which commit is actually running.** Images are pinned by digest per release ([ADR-031](ADR-031-builtin-database-install-mode.md) §2). `docker inspect` on the running containers (or `docker compose images`) shows the digest, which can be matched to a tagged commit on GitHub.
- **Read our own findings.** CodeQL, Dependabot and secret-scanning results are public on each repository's Security tab — no need to ask us for a summary.

If anything in this document turns out not to match the code or the wire, that is a documentation bug on our side, not an exception the site has to accept — tell us and we'll fix it.

---

## 1. What does the PHI egress filter inspect? Can we see the code? Has it been tested?

**Code:** `w4h-api/lib/ai/phi.js` (about 60 lines), called from `routes/ai.js` and `lib/ai/tools.js`. We can share the file, or give read access to the repository.

**How it works:** it is a set of regular expressions run on the server before anything goes to the model. Nobody can switch it off, whatever their role or settings. It has two levels:

| Level | Patterns | What happens |
|---|---|---|
| **Clear** (blocked) | Email addresses; SSNs (`123-45-6789`); MRNs (the words "MRN" or "medical record" followed by an ID that contains a digit); `subject/participant/patient id: …`; GPS coordinate pairs (decimal degrees with 4 or more decimal places) | The message is refused. Nobody can override this |
| **Unclear** (user decides) | MRN-like mentions, numbers of 9 or more digits, phrases such as "raw rows", "GPS track", `lat:` / `lon:` | Shown to the user, who edits the message or confirms it. Each confirmation is audited |

**What it inspects:**

- **Each user message.** Clear patterns are checked in the whole conversation each time. Unclear patterns are checked in the new message only.
- **Attached files.** Name and text, at both levels.
- **Every agent tool result before the model sees it.** If any clear pattern matches, the result is replaced with "Result withheld: it contained something that looks like an identifier", and the step in the chat says so.
- **Earlier assistant replies.** When they are sent back to the model, clear patterns are replaced (for example `[email removed]`).
- **Team and project names in the chat context.** They are dropped if they match either level.

**The filter is not the main control.** It is a backstop. The main control is that the model is never given data rows:

- Metadata tools return signal names, GeoMTS roles and cadence.
- Aggregate tools return cohort values only. Per-subject arrays are removed, and counts under 5 are shown as "<5".
- For SQL and time-series queries, the **model sees column names, column types, the row count and, when there are at least 5 rows, n/mean/min/max per numeric column.** The rows themselves go only to the user's screen.

**Limits, to state plainly:**

- Pattern matching cannot recognize names, free-text dates of birth, addresses or study-specific IDs that look like ordinary words or short numbers. If a user types a participant's name into the chat, it is sent.
- min/max per column are real values from the result, such as the highest heart rate in a query. They are numbers, not identifiers. A query that returns a single subject's rows (5 or more) still gives the model that subject's summary.
- The model writes the SQL itself, so any value in a `WHERE` clause came from the conversation, which already passed the filter.
- A long number joined to other text by `_` or letters, as in `export_123456789.csv`, is not flagged as a long identifier.

**Tested?** Yes, with unit tests, plus by hand.

- **Unit tests:** `w4h-api/lib/ai/phi.test.js`, 20 tests, run with `npm test`. They cover every pattern at both levels, ordinary research text that must pass, which turns and files are checked, the cleanup of replayed replies, and the rule that makes a tool result be withheld. The known limits above are also pinned as tests, so any change in behavior shows up.
- **Not yet automated:** the end-to-end path through the agent, such as a request for subject IDs or SQL that reaches `w4h.users`. ADR-034 §8 plans these access-control and PHI attack cases for CI.
- **By hand:** the demo script in [PHI-safe AI chat](../guide/ai-chat.md).

---

## 2. Complete list of outbound destinations. Does the agent have web access, file access, or code execution beyond SQL?

### Outbound connections from a pilot install

| Destination | When | What is sent |
|---|---|---|
| `api.anthropic.com` (`/v1/messages`, `/v1/models`) | Only when a key has been entered and AI chat is used. **No key ships in the kit or any image by default** — a lab or Admin must explicitly enter their own in **Settings → AI** to turn on chat or the agent at all; with no key, nothing is sent, the same as if AI were never installed. **Never** when the site uses a local model instead (below) | The filtered conversation, the system prompt (Help text, page context) and tool results as described in §1 |
| A local model server the site runs (optional) | Only if the site sets `W4H_AI_BASE_URL` (see *Option: keep the AI on your own computer*) | The same as the Anthropic row, but it stays on the site's computer or network |
| Google Apps Script relay (`script.google.com/.../exec`), which sends through the W4H Gmail account | Each email: invitations, sign-in codes, Report an issue, Send to W4H team | Recipient, subject, body and any attachment (see §4). Not used if the PI sets up their own mail server or removes the relay token (see §4) |
| `TELEMETRY_TO` mailbox, sent through the relay | Only when an Admin presses **Send to W4H team**, after previewing the file | Pseudonymous usage export (see §3) |
| `HELP_EMAIL` mailbox, sent through the relay | Only when someone uses **Report an issue** | The text they type and the page URL |
| `raw.githubusercontent.com`, `api.github.com` | Opening a Contributions catalog page (README, version tags) | Requests for public repository files. No user or study data |
| The lab's REDCap API URL | Only if a user connects REDCap (ADR-033) | The REDCap token and export requests to the lab's own REDCap |
| Docker Hub (`nocera/w4h-*` images) | Install and update, run by Docker on the host, not by W4H | Image pulls only |

**Not contacted:** no analytics SDK, no automatic telemetry, no update check and no error reporting service. In the pilot, contributions are bundled in the image and are never cloned from GitHub. The app port is published on `127.0.0.1` only, so the install accepts no connections from other machines.

The containers are not firewalled: the `api` container has ordinary outbound internet access. If the site needs that enforced, a host or network firewall can allow only the destinations above. **TODO:** decide whether to offer an allowlist profile.

### What the agent can do

The agent's whole toolset is the registry in `lib/ai/tools.js`. The model cannot do anything that is not on this list:

| Capability | Answer |
|---|---|
| **Web access** | **No.** It has no browsing or fetch tool. It can search W4H's own Help and project pages |
| **File access** | **No access to files on the computer or to uploaded dataset files.** It can read and write text files only inside its own draft contribution, which is stored in the database (`write_module_file`, `read_module_file`) |
| **SQL** | **Yes, read-only, on this project's datasets.** `run_query` and the `ts_*` time-series tools run one checked `SELECT` as a per-project database role that can read only the datasets linked to the project. They have no access to accounts, keys or the audit log, run in a read-only transaction, stop after 15 seconds, and return at most 1,000 rows for display. Each query is recorded and audited |
| **Running code beyond SQL** | **No.** It cannot run Python, R or shell commands. It can *write* scripts or notebooks as draft files for a person to download and review. W4H never runs AI-written `run.sh` or notebooks |
| **Acting without the user** | **No writes without a click.** Adding or running an analysis, saving a derived signal, saving a project page or saving a team module are *proposals*: they run only after the user confirms the card, and then through the normal endpoint with its permissions and audit. Read-only queries run without a click and are shown on screen |
| **Running pre-installed analyses** | Only catalogued contributions, through `propose_run_analysis`, after the user confirms. These are reviewed packages, not code the model wrote |
| **Loop limit** | At most 8 tool steps per question |

The notebook container (Jupyter) is not part of the pilot package.

### Option: keep the AI on your own computer

A site that does not want anything sent to Anthropic can run its own AI model instead. W4H then sends every AI request to that model, on the same computer or the site's own network, and **no AI request leaves the site**.

**How to set it up:**

1. Install a model server that speaks the Anthropic Messages API. Ollama is the simplest option; a LiteLLM proxy works in front of other runtimes.
2. Download a model in it, for example `ollama pull qwen3:32b`.
3. In the kit's `.env`, set `W4H_AI_BASE_URL=http://host.docker.internal:11434` and `W4H_AI_MODEL=qwen3:32b`, then run the usual install command again.
4. **Settings → AI** shows **Model server: Local model** and the server's address.

**What changes:**

- Nothing goes to Anthropic. Anthropic keys are kept but never sent to the local server, and the Anthropic key, retention and BAA questions (§3) don't apply.
- Monthly AI quotas don't block anyone, because local use costs nothing per question. Usage is still recorded the same way.

**What stays the same:** the PHI filter (§1), the agent's tools and their limits (above), the read-only database role, confirm cards and the audit log. The local model sees the same aggregates Claude would, not row values.

**Trade-offs:**

- **Weaker answers.** Models that fit on one computer are noticeably worse than Claude at multi-step questions and at writing SQL. Expect more failed steps.
- **Hardware.** A useful model needs about 16–32 GB of memory. Apple Silicon Macs work well; older laptops may be too slow.
- **The site installs and updates the model server itself.** W4H does not ship model files, which are several GB.

Design: [ADR-034 amendment A1](ADR-034-agentic-ai-sql-agent.md#amendment-a1--local-model-server-2026-12-13). **TODO:** try this against a real Ollama install and pick a recommended model before offering it to a site.

---

## 3. What do audit logs, stored agent queries and usage events contain? Retention and deletion? Can telemetry be turned off? Full removal after the project?

Everything below is stored **only in the install's own PostgreSQL database on the PI's computer**, except what a person chooses to send (last table in this section).

| Store | Contents | Retention / deletion |
|---|---|---|
| `w4h.audit_log` | Time, user id, action (for example `user.login`, `dataset.import.update`, `ai.query`), resource type and id, IP address, user agent, and structured details such as counts. Never file contents or row values | **Append-only, enforced in the database:** a trigger refuses any UPDATE, DELETE or TRUNCATE. Kept until the database is destroyed, which supports HIPAA's 6-year rule |
| `w4h.agent_queries` | Project, dataset, user, the SQL text, its purpose, whether AI or a person wrote it, model, column names and types, row count, duration. **Not the result rows** | Deleted with the project (`ON DELETE CASCADE`). There is no age-based expiry |
| `w4h.ai_conversations`, `w4h.ai_messages` | Chat titles, the user's messages and the assistant's replies (after the PHI filter), and draft files | The user can delete a conversation, which deletes its messages. Deleted with the user's account. There is no age-based expiry |
| `w4h.usage_events` | Time, user id, session id, event type (request method and route, AI turn, import run), duration, and metadata such as status and row count | No automatic expiry |
| Import upload folder | Temporary copies of files being imported | Deleted after each import; leftovers within 6 hours |
| Backups (`w4h_backups` volume) | `pg_dump` of the whole database at each update | The last five are kept |

**Telemetry, in plain terms:**

- **It records how the app is used, never the study data.** Each row says, for example, "someone opened the datasets page at 10:42, it loaded in 180 ms" or "an import finished with 12,000 rows in 40 s". It records which screens and features were used, when, how long they took and whether they worked. It never records the data itself: no heart rates, no step counts, no participant IDs, no file contents, no dataset names.
- **We use it to measure the pilot:** how long tasks take, where people get stuck, and how fast and reliable the app is.
- **Nothing is sent automatically.** It stays on the PI's computer until an Admin presses **Send to W4H team**, after a preview that shows exactly what will be sent. The PI can also download the file and email it themselves, or not send it at all. Each send is audited (`usage.sent`).
- **What is sent identifies no one.** People appear as random codes. Each person's code is shown only on the PI's own Usage page. Page addresses are sent without the IDs in them. There are no emails or names.
- **It can't be turned off inside the app** during the pilot, because the study's measures come from it. Not sending it is always possible. **TODO:** confirm whether a site may opt out of local collection.
- AI chat cannot be "half on": with no Anthropic key, nothing goes to Anthropic. With a local model (§2), nothing goes to Anthropic either.

**Full removal after the project:**

- **On the PI's computer:** `docker compose -p w4h down -v` deletes all volumes: database, backups, config and secrets. Then remove the images (`docker image rm nocera/w4h-…`). That removes everything W4H stored, audit log included. Disk-level disposal follows the site's own policy.
- **Copies held by the W4H team:** the usage exports that were sent (in the `TELEMETRY_TO` mailbox) and the relay **Log** rows (time, outcome, recipient count and domains). The team can delete both on request. **TODO:** state a retention period for usage exports, under the IRB protocol.
- **Anthropic:** messages sent to the API are kept under the terms of the API account whose key is used. A site using a local model (§2) has nothing at Anthropic. **TODO:** confirm whose key the pilot uses, Anthropic's retention for it, and USC's position on a BAA or zero data retention (ADR-034 §9).

---

## 4. Do you have remote admin or support access to our instance? How are accounts and sign-in codes handled if mail goes through your relay?

**Remote access: none.**

- The app listens on `127.0.0.1` only. There is no remote shell, support tunnel or backdoor account, and no update channel the W4H team can push through. Updates happen only when the PI runs the install command.
- The Super admin password and the database password are **generated on the PI's computer** at first start and stored in Docker volumes there. The W4H team never sees them. The PI gets them in their recovery record.
- Support happens over screen sharing that the PI starts and controls (pilot plan §4).

**Accounts:** all accounts live in the local database. Passwords are bcrypt-hashed. The first person to sign up becomes the Admin and install owner.

**Mail through the relay:**

- **What passes through Google:** the install posts each email (recipient, subject, body, attachments) to a Google Apps Script web app in the W4H team's Gmail account, which sends it. Message content therefore passes through Google, and **the sent copy stays in that Gmail account's Sent folder.** Content includes **sign-in codes and invitation links**.
- **What the W4H team logs:** the relay's own log keeps metadata only: time, token id, outcome, recipient count and domains. It does not keep subjects, bodies or addresses.
- **Why a code or link reaching us is not enough to sign in:** sign-in codes expire after 10 minutes. Invitation links point to `127.0.0.1` on the PI's computer, so they work only there.
- **Restrictions:** the relay sends only to allowed domains (`usc.edu` plus listed addresses). It has a daily limit, and the token can only ask it to send mail. All pilot kits share one token, which can be revoked.
**The relay is optional.** A PI who doesn't want mail to go through our Gmail has two choices:

- **Use their own mail server:** **Profile → Email → Use your own mail server instead**, with the site's SMTP settings. The relay is not used on that install.
- **Send no mail at all:** remove `W4H_MAIL_RELAY_TOKEN` from the kit's `.env` before installing. W4H then sends nothing, and the PI copies and pastes into their own email instead:

  | Without mail | What the PI does |
  |---|---|
  | Signing in | Password sign-in. Email codes are hidden |
  | Inviting someone | The app shows the invitation link. The PI copies it and sends it from their own email |
  | Usage log | **Download** the file, and attach it to their own email to us |
  | Reporting an issue | Write to us directly |

**TODO:**

- Decide whether the Gmail Sent copies should be deleted automatically, for example by a script trigger that removes sent relay mail.

---

## 5. Does the tool run without the agent?

**Yes. Every feature except the chat works with no AI at all.** Without an Anthropic key, nothing is sent to an AI provider. These features need no key:

- importing data;
- projects and datasets;
- charts (Explore signals);
- Add analysis and running contributions such as METs;
- cohort comparison;
- **Ask in SQL** (the same scoped, read-only queries, typed by a person);
- project pages;
- Help;
- usage export.

There are three levels of control:

- **No key:** the chat panel says AI is not set up, and nothing is sent.
- **AI turned off:** in the platform, team or lab AI settings (`enabled`).
- **Chat without tools:** the composer's **Ask** sends one plain chat turn without the agent loop. On the server, `W4H_AI_AGENT=0` turns the agent off for the whole install.
- **Local model:** the chat and agent work, but with the site's own model; nothing is sent to an AI provider (§2).

---

## 6. Does the PHI filter catch indirect identifiers — unique combinations of health and demographic data, especially in longitudinal datasets?

**Short answer: the filter itself still doesn't (it only matches identifier-shaped text), but the specific small-group disclosure gap we found behind it is fixed as of 2026-12-19.**

**Framing this correctly matters, so to be precise about what kind of risk this is:** access to this platform's participant data works exactly like REDCap's — per ADR-027, dataset data follows **project membership**, so whoever is chatting was already added to the project by the study team and was already authorized, under the protocol, to see this participant's data directly (the identical row, via the table on screen or by writing the same SQL by hand). The gap below is not "the wrong person could see PHI." It's narrower: the AI shouldn't *volunteer* an individually-identifying answer when a cohort-level question was asked, which is the HIPAA "minimum necessary" idea applied to what the model is allowed to say, not a question of who's allowed to ask. (Chats are also private to the one user who had them — `w4h-api/lib/ai/conversations.js` scopes every read to `user_id`, with no Admin or Super admin override — so this isn't a "someone else reads the transcript" risk either.)

The filter in §1 is pattern-matching on *direct* identifiers (emails, SSNs, MRNs, GPS pairs, long ID-like numbers). It has no concept of **quasi-identifiers** — age, sex, zip code, a rare diagnosis, enrollment date, device type — which are not identifying alone but can be in combination, especially in a small cohort. This is exactly the re-identification risk that HIPAA's Expert Determination and Safe Harbor methods exist to manage, and no amount of regex on message text can do either. This matters most for research datasets like this one: longitudinal, small-cohort, high-resolution wearable data is the case quasi-identifier risk is worst for.

**What we found, traced into the code, and fixed:**

- The model is kept from row-level PHI mainly by seeing cohort aggregates (§1), gated by a suppression floor, `K = 5` (`w4h-api/lib/ai/tools.js` line 30). Before the fix, that floor counted **rows returned**, never **distinct subjects**: `numericSummary()` only withheld output when `rows.length < K`, and the `distribution`/`scatter` branches of `showChart()` applied the same row/point-count check, while `coverage` already (correctly) suppressed on subject count.
- A query scoped to **one subject** that returned 5 or more rows — e.g. `SELECT heart_rate, ts FROM ... WHERE subject_id = 'A001'` against a dataset with many readings per person — passed that check and handed the model `{n, mean, min, max}` for that **one** person. That's the default shape of longitudinal wearable data, where any one subject routinely has far more than 5 rows, and no adversarial prompt was needed — an ordinary question like "what's A001's resting heart rate trend this month" routed straight through it.
- **Fix (`lib/ai/tools.js`):** `numericSummary()` now also requires **≥ 5 distinct subjects** when the result carries a known subject column — the ts_* tools' own subject column for their built queries, or (for free SQL via `run_query`) a best-effort match against the dataset's registered subject-column mapping (new `freeQuerySubjectColumn()`). `showChart()`'s `series`, `distribution` and `scatter` branches now compute a real distinct-subject count the same way `coverage` always has, and withhold figures (counts, min/max, the aggregate `values` block) whenever that count is under 5 — even if the row or point count alone would have cleared the floor.
- **What this does not close:** a `WHERE subject_id = …` filter that never selects that column in free SQL still can't be detected from the result alone — that residual limitation is unchanged and is the honest boundary of what a result-shape check can catch without parsing the SQL itself.

**Why longitudinal data raises the stakes beyond this specific bug:**

- A long, well-sampled per-subject time series can itself be a fingerprint, independent of any demographic attached to it — published work on free-living accelerometer and heart-rate traces has shown individuals re-identifiable from the dynamics alone. No text filter can catch this, because the identifying signal is in the shape of the numbers, not in a string the model is shown.
- A small pilot cohort compounds ordinary aggregate disclosure: someone who already knows "this is the diabetes study at Site X, 12 participants" needs only one more quasi-identifying attribute (age band, sex, enrollment month) from an "aggregate" answer to pick out a specific person.

**What already limits the remaining risk:**

- The dedicated aggregate tools strip per-subject arrays.
- Every SQL tool call is scoped read-only to the project's linked datasets, audited, and capped at 15 seconds / 1,000 displayed rows — this limits blast radius per call, not the disclosure risk of one well-chosen query.
- A person still has to ask the identifying question and read the answer; nothing leaves on its own.

**TODO (W4H team):** no automated test yet covers this path end-to-end (ADR-034 §8 already flags this class of gap for CI); add one for the fixed subject-count gate specifically. Also worth naming the general quasi-identifier/longitudinal re-identification limitation to USC's IRB/Privacy Board — the row-vs-subject bug is fixed, but no filter closes the fingerprinting risk described above.

---

## W4H is open source

All W4H code is public on GitHub under the MIT license: `USC-InfoLab/w4h-api`, `w4h-app`, `w4h-docs`, `w4h-docker`, and the importers and analyses in the catalog. Everything in this document can be checked against the code, including the PHI filter and its tests (`w4h-api/lib/ai/phi.js`, `phi.test.js`), the agent's tools (`lib/ai/tools.js`) and the scoped SQL role (`lib/sql-scope.js`). The pilot images are built from these repositories.

The site's security team is welcome to review the code, scan it with its own tools, or use AI tools to look for vulnerabilities. We would welcome any findings.

**What we run ourselves.** Since 2026-12-13, every current W4H repository has GitHub's security features turned on:

- **CodeQL code scanning:** static analysis of the JavaScript/TypeScript and Python code on every change;
- **Dependabot:** alerts and fix pull requests for vulnerable dependencies;
- **Secret scanning with push protection:** blocks committed keys;
- **Private vulnerability reporting.**

The first scan's findings are being triaged. Fixes ship in the normal releases, and confirmed vulnerabilities get a public advisory. Details are in the [security monitoring runbook](security-monitoring.md).

**How to report a vulnerability** ([ADR-038](ADR-038-bug-and-vulnerability-reporting.md); user page [Report a bug or a vulnerability](../guide/report-a-bug.md)):

- **Report it privately first** if it could expose participant data or accounts on installs that have not updated yet. Use GitHub's **Report a vulnerability** on the repository, or email us. Other bugs can go in public issues.
- **Include what you checked:** the steps to reproduce it, the version or commit, and what you could not confirm.
- **Say if AI helped,** and name the tool and model. A suggested fix is welcome.
- **What we do:** we confirm the issue, fix it, credit the reporter, and publish an advisory with the release that fixes it.

**TODO (W4H team):**

- Create the organization `.github` repository and copy `w4h-docs/.github/SECURITY.md` into it (ADR-038 §6).
- ~~Turn on private vulnerability reporting, secret scanning, Dependabot and CodeQL.~~ Done 2026-12-13 for the 17 current repositories. Seven older repositories remain.
- Revoke the AWS key that secret scanning found in `w4h-api/aws-config.json` (committed 2022, unused), then close the two alerts as **Revoked**. ~~Delete the file.~~ Done 2026-12-13 (`w4h-api` commit `2ea39cd`, branch `luciano/docker-pilot-install`, not yet pushed); the key is still in the repository history until it is revoked or the history is rewritten.
- Triage the first scan before sending this document, starting with the two critical CodeQL alerts (`contribution-runner.js`, `contributions-manifest.js`) and the Dependabot `tar` / `cross-spawn` updates. Reviewers who run their own scan will see the same alerts.
- Name the student triager, give them the Security manager role, and publish a security email address.
- Add a `LICENSE` to `w4h-docker`, which has none.

---

## Test data and update safety

**Is a dataset with id, kcals, METs, step counts and activity level enough?** Almost. W4H also needs a **timestamp** column, because every signal is a time series of subject × time × values. Useful to add:

- `timestamp`, with a fixed epoch length (for example 60 s) and the time zone convention, either local wall-clock or UTC;
- device and placement (for example wrist or hip), and the sampling rate of the raw data if available;
- the activity level codes and what they mean (for example 0 = sedentary, 1 = light, …);
- some realistic messiness: non-wear gaps, a few days per subject, one subject with a short record, duplicate timestamps. Wear-compliance and coverage checks depend on these;
- a synthetic id format that matches the real one (for example `A001`), so the importer mapping is the same.

**How data gets into W4H.** There are two ways, and a PI can use either:

1. **Fetch directly from the vendor's cloud.** W4H reads the data where the vendor stores it, so there are no files to export by hand.
   - **Empatica EmbracePlus:** per-minute biomarkers from the Empatica Health Monitoring Platform, using the cloud storage access that Empatica gives the study.
   - **REDCap:** study records over the REDCap API, with the PI's own API token ([Connect REDCap](../guide/connect-redcap.md)).
2. **Import files exported from the vendor's software.** The PI picks the files in **Import…**. The importer reads their headers, proposes a mapping that the PI reviews, and loads them. Importers we have today:

   | Device or software | Files |
   |---|---|
   | Fitbit | CSV files from the Fitbit data export |
   | Dexcom Clarity, Abbott FreeStyle Libre | Glucose CSV, or the Libre reader's `.txt` |
   | Empatica E4 | E4 Connect session ZIPs and research CSVs |
   | activPAL | Events CSV from PALAnalysis / PALbatch. Built, not yet in the catalog |

**For the accelerometer data**, tell us the device and the software it is exported from:

- If it is one of the above, the importer exists.
- If not, a CSV with the columns listed earlier needs a small importer. We wrote the activPAL one this way, starting from the header line only, with no data rows.

Synthetic files in the same layout as the real export are the best test, because they go through the same importer. Our Fitbit sample package (synthetic heart rate, calories and weight) is a quick first run before that.

**Can update safety be tested with synthetic data first?** Yes. That is the right order. Each update follows ADR-031 §9: it backs up the database, applies ordered migrations, and stops before the new version starts if anything fails. Original imported tables are never rewritten, and derived signals cannot overwrite them. A test would go like this:

1. Install the current pilot release and import the synthetic accelerometer dataset.
2. Record row counts and a checksum per signal table (we can provide a script).
3. Update to the next release with the same command.
4. Re-run the counts and checksums and compare; check that a backup was written.
5. Only then load real accelerometer data and test the analyses.

**TODO:** write the counts and checksum script (one `SELECT` per `ds_*` table) and run this on a release before offering it.
