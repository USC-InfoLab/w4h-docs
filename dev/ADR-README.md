---
title: ADR Readme
description: ""
updated_by: nocera@usc.edu
updated_at: 2026-08-25T00:00:00.000Z
sort_order: 4
---

This directory contains ADRs for the W4H wearables toolkit. Each file captures the context, decision, and consequences for one significant architectural choice.

| ID | Title | Status |
|---|---|---|
| [ADR-001](ADR-001-schema-per-trial.md) | Schema-per-trial isolation | Accepted |
| [ADR-002](ADR-002-cross-trial-sharing.md) | Cross-trial / cross-team dataset sharing via w4h_global | Accepted |
| [ADR-003](ADR-003-dataset-table-model.md) | Physical signal tables + platform mapping registry (`w4h`) | Accepted |
| [ADR-004](ADR-004-acl-roles.md) | Three-tier access control model (Super / Team / Project user) | Accepted |
| [ADR-005](ADR-005-connection-pooling.md) | PgBouncer transaction-mode pooling | Draft |
| [ADR-006](ADR-006-trusted-research-environment.md) | Trusted Research Environment (TRE) model | Draft |
| [ADR-007](ADR-007-authentication-model.md) | Authentication model: human users and service accounts | Accepted |
| [ADR-008](ADR-008-geomts-data-model.md) | GeoMTS as the unifying wearable data abstraction (roles via mapping) | Accepted |
| [ADR-009](ADR-009-redcap-integration.md) | REDCap as the primary data integration target for MVP | Draft |
| [ADR-010](ADR-010-soft-delete-no-hard-deletion.md) | Soft-delete only: no hard deletion of users, teams, or datasets | Accepted |
| [ADR-011](ADR-011-hipaa-audit-logging.md) | HIPAA audit logging model | Draft |
| [ADR-012](ADR-012-project-dataset-linking.md) | Project–dataset linking and shared-dataset projects | Accepted |
| [ADR-013](ADR-013-brand-theming-white-label.md) | Brand theming: CSS tokens now, white-label / multi-brand later | Accepted |
| [ADR-014](ADR-014-ai-assistant-claude.md) | PHI-safe AI chat (Claude): team keys, Cursor-like UX, always-on egress filter | Accepted |
| [ADR-015](ADR-015-docker-deployment-packaging.md) | Docker deployment packaging (standalone, non-Spark) | Draft |
| [ADR-016](ADR-016-paired-sample-importer-repos.md) | Paired sample and importer git repositories | Draft |
| [ADR-017](ADR-017-community-package-registry.md) | Community package registry (Samples sandbox) | Draft |
| [ADR-018](ADR-018-contributions-catalog.md) | Contributions catalog; no project notebook registry | Accepted |
| [ADR-019](ADR-019-mets-wear-compliance-analytics.md) | METs and wear-compliance analytics (contributions + cohort dashboards) | Draft |
| [ADR-020](ADR-020-basic-dataset-stats-dashboard.md) | Basic dataset statistics dashboard (Admin & User parity) | Draft |
| [ADR-021](ADR-021-cohort-control-group-comparison.md) | Cohort control-group comparison analytics | Draft |
| [ADR-022](ADR-022-in-app-contribution-run-trigger.md) | In-app run trigger for runnable catalog contributions | Draft |
| [ADR-023](ADR-023-sql-analytics-contributions.md) | SQL analytics contributions (YAML-bound SQL via the API) | Accepted |
| [ADR-024](ADR-024-ingest-assistant.md) | Ingest assistant: obscured profiles, csv-batch, generated runnable package | Draft |
| [ADR-025](ADR-025-phi-safe-agent-tools.md) | PHI-safe agent tools: post-MVP tool loop, agent roles, AI-drafted contributions, MVP data-readiness proof of concept | Draft |
| [ADR-026](ADR-026-multi-provider-llm.md) | Multi-provider LLM (post-MVP) | Draft |
| [ADR-027](ADR-027-cross-org-project-collaboration.md) | Project membership is the collaboration unit (collaborating teams retracted) | Accepted |
| [ADR-028](ADR-028-platform-access-requests.md) | Platform access requests (USC-verified) | Accepted |
| [ADR-029](ADR-029-visualization-component-and-reports.md) | Generic visualization component and published reports | Accepted |
| [ADR-030](ADR-030-project-report-drafts-rich-text.md) | Project report drafts in a rich-text editor; platform Help edited in git only | Accepted |
| [ADR-031](ADR-031-builtin-database-install-mode.md) | Built-in database pilot package with one-command install and update (amends ADR-015, ADR-028) | Draft |
| [ADR-032](ADR-032-project-analyses-add-extend-export.md) | Project analyses: add what you use, producers, duplicate & customize, notebook export, AI-drafted statistics (amends ADR-019, ADR-022) | Draft |
| [ADR-033](ADR-033-redcap-connection.md) | REDCap connection: any instance, mapped fields, sync into a dataset; write-back later (amends ADR-009) | Draft |
| [ADR-034](ADR-034-agentic-ai-sql-agent.md) | Agentic AI: tool loop, SQL agent on a scoped database role (replaces "no free SQL"), derived signals, drafted contributions (consolidates ADR-025, the agentic proposal, ADR-032 §3/§4/§7); amendment A1 (Draft): optional local model server | Accepted |
| [ADR-035](ADR-035-signal-provenance-registry.md) | Signal provenance registry: producer, measure and review status per signal; saved query results project-only until validated and shared; catalog first by measure (amends ADR-034 §6) | Accepted |
| [ADR-036](ADR-036-labs.md) | Labs: a lab holds one or more teams and is run by its Admins; lab logo or wordmark, AI keys and usage (amends ADR-004, ADR-014, ADR-026, ADR-028, ADR-031) | Accepted |
| [ADR-037](ADR-037-team-sql-modules.md) | Team contribution drafts: any catalog kind stored on the team, not the public catalog; A1: Share with the W4H community (repository link, Submit to W4H, Super admin submissions list) | Draft |
| [ADR-038](ADR-038-bug-and-vulnerability-reporting.md) | Bug and vulnerability reporting: public issues for bugs; coordinated disclosure through GitHub private reporting for vulnerabilities; rules for AI-assisted reports; never PHI | Draft |
| [ADR-039](ADR-039-study-timeline-and-endpoints.md) | Study timeline and endpoints: a subject roster with or without REDCap; per-subject day 0, periods, visits and events drafted from REDCap; declared endpoints compared by arm or group; study-day axis; agent tools; lock and blinding later (amends ADR-021, ADR-033) | Draft |
| [ADR-040](ADR-040-agent-skills.md) | Agent skills: text instructions and reference files the agent loads on demand; built in, catalog (kind `skill`) or team drafts; no new tools or data access; recorded in provenance (amends ADR-018, ADR-034, ADR-037) | Draft |
| [ADR-041](ADR-041-team-importers-spec-fixtures-dry-run.md) | Team importers: a declarative import spec the browser runs (default); only untouched vendor exports load (custom formats for experimental devices); fixtures from public vendor samples, else synthetic, plus files that must be refused; Test on fixtures, a dry run that uploads nothing, load through `csv-batch`; code packages only when needed (amends ADR-024, ADR-037, ADR-040) | Draft |
| [ADR-042](ADR-042-importer-versions-git-and-editors.md) | Importer versions, git and editors: every save is a version that loads cite; Publish to GitHub with history and tags; RAs work in VS Code and import versions back; remote RAs need a managed instance, not a pilot (amends ADR-037, ADR-041) | Draft |

## What is an ADR?

An ADR records a decision that was made, why it was made, what alternatives were considered, and what consequences it has. Once accepted, an ADR is not edited — if the decision changes, a new ADR is written that supersedes it. This preserves the history of why things are the way they are.

## Status values

- **Draft** — under discussion
- **Accepted** — decision made and in effect
- **Superseded by ADR-XXX** — replaced by a later decision
- **Deprecated** — no longer relevant
