# Docs Index

Structural map of `w4h-docs` for agents and humans. **Index only** — not a substitute for reading ADRs/MVP.

- Regenerate: `node scripts/generate-docs-index.mjs`
- Generated: 2026-12-27
- Do not hand-edit the lists below; change docs, then re-run the script.

## Orientation

| Need | Start here |
|------|------------|
| Requirements / impl status | `dev/mvp.md` |
| Architecture | `dev/architecture.md` |
| ADR index | `dev/ADR-README.md` |
| Roles / ACL | `dev/ADR-004-acl-roles.md` |
| Quick start (users) | `quick-start.md` |
| Docs screenshots / fake users | `dev/docs-fixtures.md` |
| Guides | `guide/` |

ADRs in tree: **43**. Prefer MVP + relevant ADR before inventing product rules.

## Root

| File | Title |
|------|-------|
| `ADR-005-connection-pooling.md` | ADR-005-connection-pooling |
| `home.md` | Welcome to W4H |
| `quick-start.md` | ⚡️ Quick Start |
| `README.md` | W4H Docs |
| `TODO.md` | TODO |
| `whats-new.md` | 🆕 What's New! |

## `dev/`

| File | Title |
|------|-------|
| `dev/ADR-001-schema-per-trial.md` | ADR-001 — Schema-per-trial isolation |
| `dev/ADR-002-cross-trial-sharing.md` | ADR-002 — Cross-trial dataset sharing via w4h_global |
| `dev/ADR-003-dataset-table-model.md` | ADR-003 — Physical signal tables + platform mapping registry |
| `dev/ADR-004-acl-roles.md` | ADR-004 — Three-tier access control model |
| `dev/ADR-005-connection-pooling.md` | ADR-005 — PgBouncer transaction-mode pooling |
| `dev/ADR-006-trusted-research-environment.md` | ADR-006 — Deployment modes: Flexible and TRE |
| `dev/ADR-007-authentication-model.md` | ADR-007 — Authentication model |
| `dev/ADR-008-geomts-data-model.md` | ADR-008 — GeoMTS as the unifying wearable data abstraction |
| `dev/ADR-009-redcap-integration.md` | ADR-009 — REDCap as the primary data integration target for MVP |
| `dev/ADR-010-soft-delete-no-hard-deletion.md` | ADR-010 — Soft-delete only: no hard deletion of users, teams, or datasets |
| `dev/ADR-011-hipaa-audit-logging.md` | ADR-011 — HIPAA audit logging model |
| `dev/ADR-012-project-dataset-linking.md` | ADR-012 — Project–dataset linking and shared-dataset projects |
| `dev/ADR-013-brand-theming-white-label.md` | ADR-013 — Brand theming: CSS tokens now, white-label later |
| `dev/ADR-014-ai-assistant-claude.md` | ADR-014 — PHI-safe AI chat (Claude), lab keys |
| `dev/ADR-015-docker-deployment-packaging.md` | ADR-015 — Docker deployment packaging (standalone, non-Spark) |
| `dev/ADR-016-paired-sample-importer-repos.md` | ADR-016 — Paired sample and importer repositories |
| `dev/ADR-017-community-package-registry.md` | ADR-017 — Community package registry |
| `dev/ADR-018-contributions-catalog.md` | ADR-018 — Contributions catalog; no project notebook registry |
| `dev/ADR-019-mets-wear-compliance-analytics.md` | ADR-019 — METs and wear-compliance analytics (contributions + cohort dashboards) |
| `dev/ADR-020-basic-dataset-stats-dashboard.md` | ADR-020 — Basic dataset statistics dashboard (Admin & User parity) |
| `dev/ADR-021-cohort-control-group-comparison.md` | ADR-021 — Cohort control-group comparison analytics |
| `dev/ADR-022-in-app-contribution-run-trigger.md` | ADR-022 — In-app run trigger for runnable catalog contributions |
| `dev/ADR-023-sql-analytics-contributions.md` | ADR-023 — SQL analytics contributions (YAML-bound SQL via the API) |
| `dev/ADR-024-ingest-assistant.md` | ADR-024 — Ingest assistant: obscured file profiles, csv-batch, generated runnable package |
| `dev/ADR-025-phi-safe-agent-tools.md` | ADR-025 — PHI-safe agent tools |
| `dev/ADR-026-multi-provider-llm.md` | ADR-026 — Multi-provider LLM (post-MVP) |
| `dev/ADR-027-cross-org-project-collaboration.md` | ADR-027 — Project membership is the collaboration unit |
| `dev/ADR-028-platform-access-requests.md` | ADR-028 — Platform access requests |
| `dev/ADR-029-visualization-component-and-reports.md` | ADR-029 — Generic visualization component and published reports |
| `dev/ADR-030-project-report-drafts-rich-text.md` | ADR-030 — Project report drafts in a rich-text editor; platform Help edited in git only |
| `dev/ADR-031-builtin-database-install-mode.md` | ADR-031 — Built-in database install mode for single-computer pilots |
| `dev/ADR-032-project-analyses-add-extend-export.md` | ADR-032 — Project analyses: add what you use, extend, export, AI-drafted statistics |
| `dev/ADR-033-redcap-connection.md` | ADR-033 — REDCap connection: any instance, mapped fields, sync into a dataset; write-back later |
| `dev/ADR-034-agentic-ai-sql-agent.md` | ADR-034 — Agentic AI: tool loop, SQL agent on a scoped database role, derived signals, drafted contributions |
| `dev/ADR-035-signal-provenance-registry.md` | ADR-035 — Signal provenance registry, measures and per-signal visibility |
| `dev/ADR-036-labs.md` | ADR-036 — Labs: the group of teams an Admin runs |
| `dev/ADR-037-team-sql-modules.md` | ADR-037 — Team contribution drafts (any catalog kind) |
| `dev/ADR-038-bug-and-vulnerability-reporting.md` | ADR-038 — Bug and vulnerability reporting |
| `dev/ADR-039-study-timeline-and-endpoints.md` | ADR-039 — Study timeline and endpoints: per-subject day 0, periods, visits and events; endpoints compared by group |
| `dev/ADR-040-agent-skills.md` | ADR-040 — Agent skills: instructions and reference files the agent loads on demand |
| `dev/ADR-041-team-importers-spec-fixtures-dry-run.md` | ADR-041 — Team importers: import spec, synthetic fixtures, dry run, load |
| `dev/ADR-042-importer-versions-git-and-editors.md` | ADR-042 — Importer versions, git and working in an editor |
| `dev/ADR-README.md` | ADR Readme |
| `dev/agentic-ai-roadmap.md` | Agentic AI roadmap (post-MVP) |
| `dev/analytics-contributions.md` | Analytics contributions — RA handoff (METs & wear compliance) |
| `dev/analytics-sql-engine-options.md` | Analytics SQL engine — options memo |
| `dev/architecture.md` | Architecture |
| `dev/august-2026-release-plan.md` | August 2026 release plan — 0.3.0 Peña Roja |
| `dev/builtin-install-implementation-plan.md` | Built-in install: implementation plan |
| `dev/core-team-workflow.md` | Core team workflow |
| `dev/developer-setup.md` | Install browsers for the first run |
| `dev/docs-fixtures.md` | Local docs fixtures |
| `dev/mvp.md` | MVP |
| `dev/notes.md` | notes |
| `dev/onboarding-report.md` | Onboarding report |
| `dev/pilot-mail-relay-runbook.md` | Pilot mail relay runbook |
| `dev/pilot-security-questions.md` | Pilot security questions — draft answers |
| `dev/presentation-agentic-ai-outline.md` | Presentation/paper outline: agentic AI and W4H platform features |
| `dev/proposals/agentic-ai-proposal.md` | Proposal — Agentic AI first release and the SQL question |
| `dev/sc-ctsi-pilot-facilitator-guide.md` | SC-CTSI pilot facilitator guide |
| `dev/sc-ctsi-pilot-plan.md` | SC-CTSI pilot plan |
| `dev/security-monitoring.md` | Security monitoring runbook |

## `guide/`

| File | Title |
|------|-------|
| `guide/ai-chat.md` | PHI-safe AI chat |
| `guide/charts-and-reports.md` | Charts and Reports |
| `guide/connect-redcap.md` | Connect your REDCap project |
| `guide/contribute-a-module.md` | Contribute a module |
| `guide/docker-deployment.md` | Docker Deployment |
| `guide/hipaa-compliance.md` | HIPAA Compliance |
| `guide/install-on-your-computer.md` | Install W4H on your computer |
| `guide/report-a-bug.md` | Report a bug or a vulnerability |
| `guide/sample-packages.md` | Contributions |
| `guide/sc-ctsi-pilot-information.md` | SC-CTSI pilot information sheet |
| `guide/sc-ctsi-pilot-readiness.md` | SC-CTSI pilot readiness for research assistants |
| `guide/sc-ctsi-pilot-tasks.md` | SC-CTSI pilot tasks |
| `guide/setting-up-projects.md` | Setting Up Projects |
| `guide/smpt-configuration.md` | SMPT Configuration |
| `guide/submit-a-contribution.md` | Share with the W4H community |
| `guide/team-importers.md` | Build an importer for your files |
| `guide/welcome-admin.md` | Welcome — Admin |
| `guide/welcome-super-admin.md` | Welcome — Super admin |
| `guide/welcome-user.md` | Welcome — User |

## `faq/`

| File | Title |
|------|-------|
| `faq/faq.md` | Frequently Asked Questions |

## `releases/`

| File | Title |
|------|-------|
| `releases/2026-06.md` | Release notes — June 2026 |
| `releases/2026-07.md` | Release notes — July 2026 |
| `releases/2026-08.md` | Release notes — August 2026 |
| `releases/2026-09.md` | Release notes — September 2026 |
| `releases/2026-10.md` | Release notes — October 2026 |
| `releases/archive.md` | Release notes archive |
| `releases/earlier-2026.md` | Release notes — earlier 2026 |
