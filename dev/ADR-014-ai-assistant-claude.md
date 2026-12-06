---
title: "ADR-014 — PHI-safe AI chat (Claude), lab keys"
description: Cursor-like multi-chat; per-lab Anthropic keys; platform admin key; PHI-safe mode by default
updated_by: nocera@usc.edu
updated_at: 2026-11-28T00:00:00.000Z
---
# ADR-014 — PHI-safe AI chat (Claude): lab-paid keys, context, egress filter

**Status:** Accepted  
**Date:** 2026-07-22  
**Deciders:** W4H architecture team  
**Relates to:** ADR-004 (roles), ADR-007 (auth), ADR-011 (audit vs usage), MVP §13  
**References:**
- MVP AI-01…AI-16
- SC CTSI Pilot — Knowledge Transfer / Usability assessments
- Anthropic Claude API (Messages)

---

## Context

MVP §13 already requires an embedded, context-aware chat helper (AI-01…AI-04) plus IRB and research tools (AI-05…AI-12). Those rows do not decide:

- Which model provider and how API keys are paid for
- How chat UX works (multi-thread, history, pin/rename)
- What “context-aware” means across Platform Admin vs app shell vs Help docs
- How to prevent **PHI / ePHI egress** to a third-party LLM

For the **SC CTSI pilot**, the assistant is also a knowledge-transfer and usability surface: faster onboarding, doc-assisted tasks, and operator help — if and only if teams can fund usage themselves and PHI does not leave the platform by accident.

Researchers expect a **Cursor-like** experience: persistent threads, tabs, context chips, streaming answers — not a single disposable modal.

Product name in the UI: **PHI-safe AI chat** (badge / mode label when the egress filter is active — the default).

## Decision

### 1. Provider and key ownership (team-paid + optional platform key)

| Key scope | Who configures | Who pays | Used when |
|-----------|----------------|----------|-----------|
| **Lab Claude key** | Admin → Lab settings; Super admin → Settings (quota only) | That lab / PI | Chat from app shell while acting in that lab context |
| **Platform Claude key** | Super admin (Platform Admin → Settings) | Institution / platform ops (optional) | Platform Admin shell only (ops, docs authoring help, deployment Q&A) |

- Keys are stored **server-side only** (encrypted or secrets store); UI shows prefix/last-four, never plaintext after save.
- No global shared “W4H project” Anthropic key for end-user trial traffic in MVP — avoids surprise bills and clarifies BAA / data-processing responsibility per team.
- If neither lab nor platform key is configured for the active context, chat shows a clear empty state (Admin: Lab settings; Super admin: Settings); the rest of the app keeps working. Per-member chat usage is on Project people.
- Model id (e.g. Claude Sonnet/Opus family) is configurable per key scope with a safe default; each message stores `model` + prompt-pack version for reproducibility (pilot reporting).

**CTSI pilot reflection:** Lab-scoped keys match how CTSI-affiliated labs already buy cloud AI: each trial tenancy opts in and pays. The optional Super admin key lets platform operators use the same UX for admin tasks without charging a PI’s key. Pilot evaluation (M8) can treat assistant-assisted task time as a Knowledge Transfer / Usability measure without requiring a central LLM budget.

### 2. UX — Cursor-like multi-chat (per user)

- **Docked assistant** available from any authenticated page (both shells), plus optional **Open in tab** full-page route (`/assistant` or `/admin/assistant`).
- **Multi-chat:** sidebar or tab strip of threads owned by the current user.
- Per thread: **rename**, **pin**, **delete**, resume history, streaming replies.
- **Context pills** (visible, removable before send): page, project, current Help page or contribution. Shell, role and team are always sent and are **not** pills: they select the role rules and the API key, so a user cannot remove them.
- **No PHI-safe badge or toggle.** The filter is mandatory, so there is no state to show.
- **Topics, no topic picker:** one assistant covers using W4H, importing, IRB drafting and analysis (AI-03…AI-08) and infers the topic from the question. Research tools AI-09…AI-12 attach as guided flows later, not separate apps.
- **Agent vs Ask** (not a topic picker): **Agent** runs the ADR-034 tool loop in the app shell; **Ask** is Q&A only (`POST /ai/chat` with `agent: false`). Default is Agent. Composer menus for mode, model and effort are unboxed text, like the + menu.
- Chats are **private to the user** (no share-thread in MVP).

### 3. Context packing (docs / domain / shell aware)

Server builds a **context pack** for each turn:

1. System + domain primer (W4H, GeoMTS, trials vocabulary)  
2. User role + shell + route  
3. Active team/project/dataset **metadata** (never raw signal rows by default)  
4. Retrieved **platform Help** chunks (and project-doc titles/summaries when in a project) with citations  

Answers should cite Help / project doc slugs where possible (“open in Help”).

### 4. PHI-safe AI chat — egress filter (always on)

**Product label:** PHI-safe AI chat.  
**Goal:** No identifiable health data or raw wearable rows leave W4H toward Anthropic. No role or setting relaxes this. Clear identifiers are blocked; unclear matches need the user's decision (below).

**One policy for every team and the platform.** The former `ai_phi_filter` columns remain in the schema but are neither read nor written.

| Layer | Behavior |
|-------|----------|
| **Allowlist context** | Route, role, non-PHI metadata (dataset name, schema column names/types, subject **counts**, date ranges as aggregates), Help/docs text, user question |
| **Blocklist / redact** | Subject IDs, emails, MRNs, free-text that looks like identifiers, GPS tracks, raw timeseries samples, query result cells, images, PDFs and data files. **Allowed attachments:** `.txt` / `.md` only, scanned like typed text, refused when they look like rows, not stored |
| **Tools** | Default tools cannot `SELECT`/`export` row data into the prompt. Schema/catalog introspection only. |
| **User paste** | The server scans user turns and attachments before calling Claude and shows the user what matched. **Clear** identifiers (email, SSN, MRN, subject ID, coordinates): **blocked**. **Unclear** (long numbers, phrases such as “raw timeseries”): the user **edits or confirms**, per message; confirmation is audited (`ai.chat_phi_confirmed`, reasons only). Clear identifiers in earlier assistant turns are redacted before replay instead of blocking the chat |
| **Audit / usage** | `usage_events`: `ai.chat`, `ai.chat_blocked` (adoption). Chat transcripts are **not** the audit ledger. |

The filter is heuristic and defense-in-depth; it is not a certification that every prompt is PHI-free.

### 5. Security and ops boundaries

- All Claude calls go through **w4h-api** proxy (browser never holds the Anthropic key).
- Rate / token budgets per team (and platform) configurable; soft-fail with message.
- Super admin can disable AI platform-wide.
- TRE / no-egress deployments (ADR-006): assistant disabled or replaced by on-prem model in a later ADR — MVP Flexible mode assumes outbound Claude only when a key exists and filter policy allows.

## Alternatives not chosen

| Option | Why not |
|--------|---------|
| Single platform Anthropic key for all users | Couples billing; unclear who is the data controller for prompts; CTSI labs prefer own spend |
| Per-user BYO key only | Friction for students; harder Team admin governance |
| Local-only LLM for MVP | Ops burden; quality/latency; revisit for TRE |
| Chat history in localStorage only | Lost across devices; no pilot metrics; weaker ACL |
| Auto-include query result rows “for analysis” | Unacceptable PHI egress risk |
| Shared team chat rooms | Cross-user PHI leakage; defer |
| PHI filter as optional opt-in only | Rejected — PHI safety must not depend on a setting |
| Permissive mode (warn and confirm) | Shipped August 2026, removed 2026-11-28: a setting must not let a click-through send clear identifiers to a third party. Per-message confirmation remains for unclear matches only |
| Block every match with no override | Tried 2026-11-28: false positives dead-ended chats, including on the assistant's own wording |

## Consequences

**Positive:**
- Clear cost attribution (team pays for team chat; ops optional)
- Cursor-like UX matches researcher expectations and supports CTSI knowledge-transfer metrics
- **PHI-safe AI chat** is the only mode — defensible for academic HIPAA-aligned pilots
- IRB / research tools reuse one substrate (modes) instead of many UIs

**Negative / risks:**
- Teams must obtain Anthropic access (and possibly a BAA) — document in Help
- Filter is heuristic — not a substitute for institutional review; false negatives remain possible, and a user can wrongly confirm an unclear match
- Prompt/context size and cost need budgets and citation discipline
- Dual keys (lab vs platform) require careful context switching when Super admins also hold lab memberships

## MVP requirement mapping

See MVP §13.1 (AI-01a…AI-02c, AI-13…AI-16). AI-05…AI-12 remain modes/skills on this substrate. **Post-MVP** agent tools and multi-provider LLM: MVP §13.4, [ADR-025](ADR-025-phi-safe-agent-tools.md), [ADR-026](ADR-026-multi-provider-llm.md) — do not change this ADR’s Claude-first MVP decision.

## Changelog

| Date | Change |
|------|--------|
| 2026-08-26 | Post-MVP scope: agent tool loop and multi-provider LLM moved to ADR-025/026 and MVP §13.4. MVP §13.1 (Claude, single-turn chat) unchanged. |
| 2026-07-22 | Initial draft — Claude provider, team + platform keys, Cursor-like multi-chat, strict PHI egress filter, CTSI pilot notes. |
| 2026-07-22 | **Accepted.** Named default **PHI-safe AI chat**; UI badge / settings labels; filter remains default ON. |
| 2026-08-16 | Implementation: team BYOK + Super admin provisioned platform key with **per-team monthly token quota**; Help / Import / IRB / Process modes. Streaming and open-in-tab remain follow-ups (AI-01a). |
| 2026-08-16 | System prompt: **role-based answers** (Super admin · Admin · User) and **Markdown links** to Help / project pages / Contributions from live indexes only. |
| 2026-08-16 | Chat mode **Process** renamed **Analytics** (Help = platform how-to; Analytics = methods/code). |
| 2026-08-25 | Import mode may receive an **app-built, PHI-obscured file profile** (headers, types, sizes, redacted preview cells) as part of the ingest assistant ([ADR-024](ADR-024-ingest-assistant.md)). Claude still has no filesystem access and must not receive unredacted rows. |
| 2026-08-25 | Lab Anthropic key + PHI filter live on **Project → Settings**; per-member chat usage stays on **Project → People**. |
| 2026-12-04 | [ADR-036](ADR-036-labs.md): key ownership and usage scope move from team to **lab** (`lab_ai_settings`). Admin config location is **Lab settings**. |
| 2026-11-28 | Implementation: the app uses **streaming replies** with **Stop**; stopped answers are stored and recorded as `ai.chat` with `stopped: true` and estimated tokens, so Stop cannot bypass the quota. Follow-up suggestion buttons (stripped from history before the PHI scan and the Claude call), per-question context pills, a context-change note (names only, PHI-scanned), and readable provider errors (detail for Super admin). The egress filter is unchanged. File attachments and voice dictation were first held back (see below). |
| 2026-11-28 | **Mode picker removed** (Help · Import · IRB · Analytics). One prompt covers all topics; `mode` is no longer sent to or recorded by `POST /ai/chat`, and every reply has a 4096-token cap. Where ADR-024 and ADR-025 say *Import mode* or *Analytics mode*, read it as chat on that topic. |
| 2026-11-28 | **PHI filter is mandatory.** Permissive mode, `PHI_CONFIRM` / `confirm_no_phi`, both settings controls and the PHI-safe badge are removed; rows previously set to permissive are now filtered strictly. Shell and team pills removed. |
| 2026-11-28 | Project sections are labelled **Project home · datasets · documentation · analytics · people · settings** plus **JupyterLab** (a shared server, not a project section), to separate them from the team catalog, Help and Platform Admin pages of the same name. Older ADR text saying “Analytics tab” or “Project → Settings” means these. |
| 2026-11-28 | **Text attachments and on-device dictation.** Attachments are `.txt`/`.md`, PHI-scanned (name and content) and row-checked **by the server**. Dictation requires on-device recognition (`processLocally`); the browser's cloud recognizer is never used. Both feed the same mandatory filter. |
| 2026-11-28 | **Clear vs unclear matches.** Unclear matches are surfaced with the matched text for an edit-or-send decision (`PHI_REVIEW`, `confirm_not_phi`). Clear identifiers stay blocked with no override. |
| 2026-12-06 | Composer: unboxed **Agent / Ask**, model and effort menus (no form-select boxes). Agent vs Ask is tools on/off ([ADR-034](ADR-034-agentic-ai-sql-agent.md)), not Help · Import · IRB · Analytics. |
| 2026-12-06 | Composer **`/usage`**: local quota/billing card from `GET /ai/status` (no Claude call). Mentions (`@dataset`) and other slash commands are later. |
