---
title: "ADR-010 — Soft-delete only: no hard deletion of users, teams, or datasets"
description: ""
updated_by: nocera@usc.edu
updated_at: 2026-12-26T00:00:00.000Z
---
**Status:** Accepted  
**Date:** 2026-07-04  
**Deciders:** W4H architecture team  
**References:**
- W4H MVP Requirements §4 (User Management, U-01, U-08, U-09, U-10, U-11)
- W4H MVP Requirements §3 (Multi-Tenancy, T-04, T-12)
- W4H MVP Requirements §8 (HIPAA Compliance, H-01, H-02, H-03)
- W4H MVP Requirements §16 (Out of Scope: hard user deletion / GDPR-style erasure)
- HIPAA Security Rule 45 CFR §164.312(b) — Audit controls
- HIPAA Security Rule 45 CFR §164.316(b)(2)(i) — 6-year retention of policies and records

---

## Context

W4H handles Protected Health Information (PHI) from clinical trials. Multiple categories of records — users, teams, datasets, audit log entries, project memberships — could in principle be deleted when no longer needed. The question is whether hard deletion (permanent removal from the database) is ever permissible, and if not, what the correct lifecycle model is.

Three regulatory and operational pressures bear on this decision:

**HIPAA retention requirements.** The HIPAA Security Rule requires covered entities to retain documentation of security policies and procedures for a minimum of 6 years. The audit log — which records who accessed what PHI and when — is the primary artefact of HIPAA compliance. Deleting audit log entries, or deleting the user records they reference, breaks the audit trail and creates a compliance gap.

**IRB data integrity obligations.** IRB-approved clinical trial protocols specify how data will be managed, retained, and disposed of. Premature or uncontrolled deletion of trial data — including metadata about who contributed or accessed it — may violate the approved protocol.

**Operational reversibility.** Researchers step away from projects temporarily (internships, leave, sabbaticals) and return. A student removed from a project mid-trial and re-added later should have continuity of their prior contribution record. Hard deletion makes this impossible and risks data integrity if their prior annotations, model runs, or ingestion events are orphaned.

## Decision

**No record that is, or could ever hold, PHI or a PHI-access audit trail is ever hard-deleted.** All lifecycle transitions on those entities use status fields instead. This applies to:

| Entity | Active status | Inactive status | Who can change |
|---|---|---|---|
| User | `active` | `discontinued` | Super admin (any user); Team admin (own team) |
| Team | `active` | `deactivated` | Super admin only |
| Lab | `active` | `deactivated` | Lab Admin (own lab, blocked if it would leave an Admin with zero active labs); Super admin (any) ([ADR-036](ADR-036-labs.md) §8) — cascades to deactivate the lab's teams. An account Admins at most one lab, ever ([ADR-036](ADR-036-labs.md) §2a) |
| Dataset | `active` | `archived` | Team admin, Super admin |
| Project | `active` | `archived` | Project owner, Team admin, Super admin |
| API key | `active` | `revoked` | Key owner, Team admin, Super admin |
| Sharing agreement | `active` | `revoked` | Team admin (own datasets), Super admin |
| Audit log entry | — | — | **Never modified or deleted by anyone** |

**One narrow, structural exception: an empty lab** ([ADR-036](ADR-036-labs.md) §8). A lab is pure organizational scaffolding above the team — it carries no PHI itself, and `teams.lab_id … ON DELETE RESTRICT` means the database refuses to delete one while any team still references it, so a hard delete can never reach a team, project or dataset. A lab with **zero teams** has therefore never carried any PHI-bearing work, and its own lab Admin may hard-delete it (the row, `lab_members`, `lab_branding` and `lab_ai_settings` are gone; the preceding `lab.create`/`lab.update` audit entries, and a final `lab.delete` entry carrying a snapshot of its name and Admins, are kept forever like every other audit entry). This is the only entity in this ADR for which "delete" means anything other than a status flip.

### User lifecycle in detail

The user lifecycle reflects the most common operational case — a researcher who steps away temporarily and returns:

```
invited → active → discontinued → active (resumed)
```

- **Discontinued** (replaces "removed" or "deactivated"): the user cannot authenticate or access data. All their active JWTs are immediately invalidated. All their personal API keys are immediately revoked. Their team and project memberships are preserved. Their historical record (audit trail entries, annotations, ingestion events) is fully intact.
- **Resumed**: login is restored. The user must issue new API keys (old revoked keys are not reinstated). Prior team and project memberships are immediately active again — no re-invitation required.
- **Never hard-deleted**: a user record persists indefinitely. If a user must be permanently excluded (e.g. data breach investigation), the account is discontinued and flagged — the record is retained for audit purposes.

### Audit log is append-only and immutable

The `w4h_app.audit_log` table is the most strictly protected:

```sql
-- No UPDATE or DELETE privileges granted to any role, including w4h_superadmin
-- Insert is permitted only via the application layer (w4h_platform role)
-- Rows are retained for a minimum of 6 years per HIPAA 45 CFR §164.316(b)(2)(i)
REVOKE UPDATE, DELETE ON w4h_app.audit_log FROM w4h_superadmin;
REVOKE UPDATE, DELETE ON w4h_app.audit_log FROM w4h_platform;
```

**As built (w4h-api `data/schema.sql`):** the current schema is `w4h.audit_log`, and the database enforces append-only with triggers: any `UPDATE`, `DELETE` or `TRUNCATE` on it fails, whoever runs it. The role-level `REVOKE` above is the target layout and is not applied yet. Because users are never hard-deleted, the `user_id … ON DELETE SET NULL` reference never has to rewrite an entry.

Retention enforcement: the trigger prevents deletion. Long-term, audit log rows older than the active window can be moved to cold storage (e.g. S3 Glacier with object lock) but must remain retrievable for the 6-year period.

### What "archived" means for datasets and projects

Archiving a dataset or project makes it invisible in the default UI and prevents new data ingestion or analysis runs. It does not delete data. Sharing agreements on archived datasets are automatically revoked.

The audit trail does not depend on a dataset's tables. IRB access reports read `w4h.audit_log` and the catalog (`w4h.datasets`, `w4h.project_datasets`), never the imported `ds_*` tables. Whether a study's tables may be cleared is set by its IRB protocol (retention and destruction schedule), not by audit needs. A project's IRB report keeps every dataset the project ever linked (from link, unlink and dataset-set audit entries), including datasets later deleted: the `dataset.delete` entry records the dataset's name, owning team and linked projects, so the report can still name it.

Archiving a **project** does not cascade to its datasets: `project_datasets` links and any `dataset_shares` scoped to that project stay exactly as they were. Unarchiving the project restores it with no further action needed. This is the opposite direction from the dataset-archive case above (a dataset archiving revokes *that dataset's own* shares) — the two are independent, and a project archiving never touches dataset or share records.

### Clearing imported tables is not catalog deletion

Researchers often need to throw away a botched ingest and load again. **`POST /datasets/:id/clear-data`** drops that dataset's exclusive `ds_*` schemas and deletes `w4h.tables` / `w4h.signal_provenance` rows for it. The **catalog row stays** (`w4h.datasets`), along with shares, `project_datasets` links, `contribution_runs`, and the append-only audit log (`dataset.clear_data`).

**Deleting a dataset.** The owning team's Admin can delete a dataset that is not a platform sample, whether active or archived. If it still has tables, `DELETE /datasets/:id` requires `delete_data: true` and the typed name (`confirm_name`): it clears the tables as above (logged `dataset.clear_data`, `reason: dataset.delete`), then removes the catalog row, its shares and project links (logged `dataset.delete` with the name, owning team and linked projects). Imports and Start over stay refused on archived datasets.

This is allowed because it is the same write as ingest (replace the physical tables), not destruction of the dataset identity:

- Same ACL as ingest (`assertCanIngestDataset`): owning-team Admin, or project owner of the owning team. Super admin does not clear PI data. `read_only` samples and archived datasets are refused.
- Body must send `confirm: true` and `confirm_name` matching `datasets.name` exactly.
- Only schemas matching `^ds_[a-z0-9_]+$` that no other dataset lists in `w4h.tables` are dropped.
- After a clear, the empty catalog row can still be deleted (existing empty-row exception), or the researcher can **Import…** again.

Full re-import (D-33) remains the path when the same files should be reloaded in place. Clear is for starting from an empty dataset without archiving.

## Consequences

**Positive:**
- Full, unbroken audit trail — every user who ever accessed PHI remains in the record, permanently linked to their access events
- HIPAA 6-year retention satisfied by design — deletion is not possible, so retention cannot be accidentally violated
- IRB compliance — trial data integrity is preserved regardless of staff turnover
- Operational reversibility — researchers who step away and return have seamless continuity
- No orphaned foreign keys — audit log entries, annotations, and ingestion events always have a resolvable `user_id`

**Negative / risks:**
- Database size grows indefinitely — discontinued users, archived datasets, and old audit entries accumulate. Requires a cold storage / archival strategy for audit logs older than the active query window
- GDPR-style erasure is not supported in MVP — if W4H is deployed in the EU or with EU-resident subjects, the right to erasure under GDPR Article 17 conflicts with this model. This is explicitly out of scope for MVP (§16) and requires a dedicated legal and technical solution (pseudonymisation, erasure of identifying fields while retaining the audit skeleton) before any EU deployment
- UI complexity — every list view (users, datasets, projects) must support filtering by status; default views should show only active records but admins need access to the full history

## Alternatives not chosen

- **Hard deletion of users on request:** Rejected — breaks the audit trail, orphans audit log entries, and violates HIPAA retention requirements. A discontinued user's identity must remain resolvable for 6 years minimum.
- **Hard deletion of old audit log entries after retention period:** Rejected for MVP — the 6-year minimum is a floor, not a ceiling. Deleting audit entries after 6 years requires a controlled, logged, IRB-reviewed process. This is post-MVP scope.
- **Anonymisation in place (replace PII fields with a hash):** A viable GDPR compliance technique for post-MVP. Rejected for MVP because it requires careful scoping of which fields constitute PII in the clinical research context, and must be reviewed against the IRB-approved data management plan before implementation.
