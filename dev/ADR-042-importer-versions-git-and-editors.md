---
title: "ADR-042 — Importer versions, git and working in an editor"
description: Every save of a team importer (spec or code) becomes an immutable version that loads cite. A team connects its GitHub organisation once and publishes an importer to a repo with its full history and a tag per tested version. Research assistants work on that repo in their own editor (VS Code), test on fixtures there, and bring a version back into W4H from a tag or a zip. Code packages run on the RA's computer against the instance's API with their own key; a pilot install on one computer cannot be reached from another, so remote RAs need a managed instance or a shared-network setup.
updated_by: nocera@usc.edu
updated_at: 2026-12-18T00:00:00.000Z
---

**Status:** Draft  
**Date:** 2026-12-18  
**Amends:** [ADR-037](ADR-037-team-sql-modules.md) (a save makes a version instead of overwriting; Export gains git and Publish), [ADR-041](ADR-041-team-importers-spec-fixtures-dry-run.md) §8 (how a tested spec or package reaches git and the catalog).  
**Relates to:** ADR-007 (API keys), ADR-018 (catalog), ADR-027 (project membership), ADR-031 (pilot install), ADR-035 (signal provenance), MVP D-48, D-53–D-59.

---

## Context

PIs delegate: a research assistant (RA) builds and maintains the importer, and the PI approves. RAs expect to open the code in their own editor, keep it in git and review changes. Today:

- **A team draft has no history.** Saving overwrites it (ADR-037), so a load cannot say exactly which code or spec produced a table.
- **Git is manual.** Export is a zip; someone creates a GitHub repo by hand, pushes and tags, then sends the URL to the Super admin.
- **There is no way back.** Changes made in an editor cannot return to W4H except by pasting files into chat.
- **A pilot install is reachable only on its own computer.** It publishes on `127.0.0.1` because its first-run screen has no sign-in (ADR-031). An RA on another laptop cannot call its API, test against it or load through it.

## Decision

### 1. Every save is a version

- **Saving a team importer creates an immutable version**: the files, a content hash, the author, the time, a message and the fixture test result (ADR-041 §4). Nothing is overwritten.
- **A version that passes its tests can be given a version number** (0.1.0, 0.2.0…) with a changelog line the assistant drafts and the person edits. Only numbered versions can load real data (ADR-041 §6).
- **Loads cite the version hash** in each table's provenance (ADR-035). This works with or without GitHub, so traceability does not depend on a publish.
- **History is visible** on the importer's page: versions, who saved them, test results, which datasets were loaded with each, and a diff between any two versions.

### 2. Git: connect once, publish with history

- **A team Admin connects the team's GitHub organisation once**, through a GitHub App installed on that organisation with access to the repositories it creates. W4H stores the installation, never a personal token.
- **Publish** creates the repository on first use (private by default), pushes every version as a commit in order with its author and message, and tags each numbered version (`v0.1.0`). Later publishes push only new versions.
- **Before each publish, W4H checks the files** and refuses when:
  - a fixture has no recorded source (public sample with URL, licence and checksum; synthetic; or team sample with the Admin's confirmation, ADR-041 §3);
  - a file matches the fingerprint of the study's own exports, or exceeds the fixture size limit;
  - a file holds a key, token or `.env`.
- **The catalog still needs a public repo** (ADR-018). A team makes the repo public, or publishes a public copy, when it submits. The Super admin catalogs a tag as today.
- **Without a GitHub connection**, **Download as git** gives a git bundle (or a zip with `.git`) holding the same history, which an RA can clone or push anywhere, such as an institutional GitLab.

### 3. Working in an editor

The repository is where RAs work:

- **Clone** the repo and open it in VS Code or any editor.
- **A spec** (ADR-041 §2) is YAML with a published JSON Schema, so the editor completes and checks fields. `w4h-spec test` (a small command-line tool, also used in CI) runs the same checks as **Test on fixtures**, with the same runner as the browser.
- **A code package** runs `./run.sh test` on its fixtures, as first-party importers do (ADR-022).
- **The repository includes a GitHub Actions workflow** that runs the tests on every push and pull request, so a reviewer sees the result before merging.
- **Bring a version back into W4H** with **Import version**, from a tag of the connected repo or from an uploaded zip. It becomes a new version (§1) and runs its fixture tests in W4H before it can be numbered. W4H never merges: the repo is where branches and reviews happen, and W4H keeps the versions it was given.

### 4. Running on real data from an editor

- **Spec:** an RA does not need to run anything on their computer. They push a version, import it into W4H (§3), and the dry run and load happen in the app (ADR-041 §5, §6), on whichever computer has the study files.
- **Code package:** the RA runs `./run.sh import --dry-run`, then `./run.sh import`, on their computer against the instance's API, with `W4H_API_BASE`, their own personal API key (ADR-007) and `W4H_DATASET_ID`. The key reaches only projects the RA is a member of (ADR-027), so the PI adds the RA to the project first. The study files must be on the RA's computer, which is a study-governance decision (IRB, data use agreement), not a W4H one; the importer page says so.

### 5. Where the instance runs decides what an RA can do

| Install | RA on another computer | What to do |
|---|---|---|
| **Managed instance** (a URL, sign-in) | Can use the app, import versions, run code packages against the API | Nothing extra |
| **Pilot on the PI's computer** (`127.0.0.1`) | Cannot reach it | The RA works in the repo with fixtures (§3). The person at the pilot computer imports the version and runs the dry run and load there. A code package runs on the pilot computer itself. |
| **Pilot shared on a network** | Possible only if the operator publishes it on the network with TLS and sign-in | Out of scope for the pilot package (ADR-031): its first-run screen has no sign-in, so it must not be exposed. A team that needs remote RAs uses a managed instance. |

This is the main reason a study with several people working remotely should not run on a single-computer pilot.

### 6. Who does what

- **RA:** edits in the repo, runs tests, opens pull requests, imports versions, runs dry runs, and loads if they are a project member who can ingest.
- **PI or team Admin:** connects GitHub, approves numbered versions (a version number needs a team Admin), publishes, and submits to the catalog.
- **Super admin:** catalogs a public tag (ADR-018).

### 7. Audit

`importer.version.save`, `importer.version.number`, `importer.publish`, `importer.import_version`, `github.connect` and `github.disconnect` are audited (ADR-011), with the version hash.

## Alternatives considered

- **W4H hosts the git server.** It would avoid GitHub, but W4H would have to run, back up and secure a git host on every install. Rejected; teams already have GitHub or GitLab. **Download as git** covers teams without a GitHub connection.
- **Personal access tokens instead of a GitHub App.** Simpler to set up, but a token belongs to one person, leaves with them, and usually reaches more than it needs. Rejected.
- **A browser editor in W4H (VS Code for the web).** RAs already have editors, and a hosted editor that sees the instance is a larger security surface. Not now.
- **W4H merges branches itself.** Merging belongs in the repo, with review. W4H imports versions.
- **Expose the pilot on the network.** Its first-run screen has no sign-in. Rejected for the pilot package; managed instances exist for that case.

## Consequences

- Every loaded table can be traced to a version hash and, once published, to a commit and tag.
- RAs work with the tools they know; PIs approve version numbers and publishes without reading code.
- W4H depends on a GitHub App for publish and import. Teams without one still have versions and **Download as git**.
- Pilot installs suit one person or one shared computer. Remote collaboration needs a managed instance; the pilot guide must say so.

**Open:**

- Whether the GitHub App also supports GitHub Enterprise and GitLab at launch, or later.
- Whether an importer may stay private in the catalog, visible to some teams only (ADR-018 is public-only).
- An MCP endpoint so an RA's coding assistant in VS Code can call W4H tools (the registry is MCP-shaped, ADR-034 §2), with the same permissions and PHI rules as the in-app chat.

## Phasing

1. **Phase 1:** versions on save, version numbers, loads cite hashes, history and diff; **Download as git** (D-53, D-54, D-57).
2. **Phase 2:** GitHub App connection, Publish with history and tags, the pre-publish check, Import version from a tag or zip, the CI workflow and `w4h-spec test` (D-55, D-56, D-58).
3. **Phase 3:** pilot guide and importer page wording for remote RAs (D-59).
