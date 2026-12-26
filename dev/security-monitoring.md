---
title: Security monitoring runbook
description: For the W4H team and the security triager. Which GitHub security features are on for the W4H repositories, where to look, how to triage reports and alerts, the gh commands that enable them, and the state of alerts when they were turned on.
updated_by: nocera@usc.edu
updated_at: 2026-12-13T00:00:00.000Z
---

**Policy:** [ADR-038](ADR-038-bug-and-vulnerability-reporting.md). **User page:** [Report a bug or a vulnerability](../guide/report-a-bug.md).

## What is on, and where

Enabled with `gh` on 2026-12-13 for the 17 current W4H repositories (list below):

| Feature | What it does | Where to look |
|---|---|---|
| **Private vulnerability reporting** | Outsiders report a vulnerability privately. Each report becomes a draft security advisory | Repo → **Security** → **Advisories**. Also by email to admins and security managers |
| **Dependabot alerts** | A dependency has a known vulnerability | Repo → **Security** → **Dependabot** |
| **Dependabot security updates** | Opens pull requests that upgrade those dependencies | Repo → **Pull requests**, author `dependabot` |
| **Secret scanning + push protection** | Finds committed keys and blocks pushes that contain new ones | Repo → **Security** → **Secret scanning** |
| **CodeQL code scanning (default setup)** | Static analysis of our code on every push and pull request, and weekly | Repo → **Security** → **Code scanning**. Results also appear on pull requests |

**One place for all repositories:** `https://github.com/orgs/USC-InfoLab/security`, the organization's **Security** tab. It lists alerts across repositories, filterable by repository (for example `repo:w4h-api`), tool and severity. Only organization owners and **security managers** see it.

Per repository: `https://github.com/USC-InfoLab/<repo>/security`.

**Repositories (17):**

- `w4h-api`, `w4h-app`, `w4h-docs`, `w4h-docker`;
- `w4h-data-recorder-csv-file-importer`, `w4h-embraceplus-csv-file-importer`, `w4h-fitbit-csv-file-importer`, `w4h-glucose-monitor-csv-file-importer`;
- `w4h-sample-fitbit-csv`, `w4h-sample-fitbit-csv-importer`, `w4h-sample-icde-demo-csv`, `w4h-sample-icde-demo-csv-importer`;
- `w4h-sql-compute-mets`, `w4h-hr-anomaly`, `fft_approximate`, `w4h-demo-approximate-queries`, `w4h-icde-demo`.

**Not yet enabled** (older repositories): `W4H-ImportHub`, `w4h-datasets`, `w4h-db`, `w4h-documentation`, `w4h-integrated-toolkit`, `w4h-lib`, `w4h-load-json`.

**Where CodeQL scans:**

- JavaScript/TypeScript in the four platform repositories.
- Python in the importers.
- Nothing yet in the C extension, the SQL contribution, `w4h-hr-anomaly`, the sample CSV repositories or the demos: default setup found no language it can scan there without extra configuration.

## Triage routine (triager, weekly, and within 3 working days of a report)

1. **Private reports first:** **Security → Advisories**, or the organization Security tab. Acknowledge in the advisory thread within 3 working days.
   - Reproduce it on your own install with sample data.
   - Propose a severity (CVSS) and a fix.
   - The maintainer decides and publishes (ADR-038 §2, §8).
2. **Secret scanning:** every open alert is urgent.
   - Revoke the key with its provider, then close the alert as **Revoked**.
   - Removing the file from the repository is not enough: the key stays in git history.
3. **Dependabot:**
   - Merge the security-update pull requests whose tests pass.
   - For alerts without a pull request, check whether the vulnerable code path is used. Upgrade, or dismiss with a reason ("vulnerable code not used").
4. **CodeQL:** an alert is a pattern that *might* be a flaw, not a confirmed vulnerability.
   - For each one, decide **fix**, or **dismiss** as false positive / used in tests / won't fix, with a one-line reason.
   - Start with **critical** and **high**.
   - A real flaw found this way is handled like a private report: draft an advisory from the alert, with no public issue.
5. **Never put PHI or secrets** in alert comments, advisories or pull requests.

## State when enabled (2026-12-13)

These are the first findings: a backlog, not a list of confirmed vulnerabilities.

**Secret scanning: `w4h-api`, 2 open alerts.**

- **What:** an AWS access key ID and its secret key, in `aws-config.json`, committed in 2022 (`1af58a5`). No current code uses the file. GitHub could not tell whether the key is still valid.
- **Action (maintainer):**
  1. In the AWS console, check the key's last use, then deactivate and delete it.
  2. Close both alerts as **Revoked**.
  3. ~~Delete the file and add it to `.gitignore`.~~ Done 2026-12-13 (`2ea39cd` on `luciano/docker-pilot-install`, not yet pushed). The key stays in the history, so steps 1 and 2 still matter.

**Dependabot: `w4h-api`, 15 high.** These are in `tar` (13) and `cross-spawn` (2). Review and merge the update pull requests.

**CodeQL:**

| Repository | Open | Main rules |
|---|---|---|
| `w4h-api` | 197 (2 critical, 195 high) | `js/missing-rate-limiting` 166, `js/path-injection` 9, `js/sql-injection` 7, `js/polynomial-redos` 6, `js/insufficient-password-hash` 3, `js/clear-text-logging` 3 |
| `w4h-app` | 5 high | `js/insecure-randomness` 3, `js/xss-through-dom` 2 |
| `w4h-docs` | 1 high | `js/incomplete-sanitization` |

**Look at first:**

1. The two **critical** alerts in `w4h-api`:
   - `js/command-line-injection` in `lib/contribution-runner.js`, which spawns `run.sh`;
   - `js/request-forgery` in `lib/contributions-manifest.js`, which fetches from GitHub.
2. The `sql-injection` and `path-injection` alerts.

Many are likely false positives where identifiers are already validated (`lib/sql-ident.js`, catalog slugs), but each needs a decision.

**`js/missing-rate-limiting`** (166 alerts) is one decision, not 166: whether the API adds rate limiting, at least on sign-in, sign-in codes and AI chat. Pilot installs listen on `127.0.0.1` only, which lowers the risk there but not on server installs.

## How it was enabled (repeat for a new repository)

```bash
O=USC-InfoLab
for r in <repo> ...; do
  gh api -X PUT repos/$O/$r/private-vulnerability-reporting
  gh api -X PUT repos/$O/$r/vulnerability-alerts            # Dependabot alerts (turns on the dependency graph)
  gh api -X PUT repos/$O/$r/automated-security-fixes        # Dependabot security updates
  echo '{"security_and_analysis":{"secret_scanning":{"status":"enabled"},"secret_scanning_push_protection":{"status":"enabled"}}}' \
    | gh api -X PATCH repos/$O/$r --input -
  gh api -X PATCH repos/$O/$r/code-scanning/default-setup -f state=configured
done
```

In zsh, put the repository names in an array (`REPOS=(a b c)`, then `"${REPOS[@]}"`): a plain string is not split.

**Check the result:**

```bash
gh api repos/$O/<repo>/private-vulnerability-reporting -q .enabled
gh api repos/$O/<repo> -q .security_and_analysis
gh api repos/$O/<repo>/code-scanning/default-setup -q '.state + " " + (.languages|join(","))'
```

Organization owners can instead apply **Settings → Advanced Security → Configurations → GitHub recommended** to selected repositories.

## Access

| Who | GitHub access | Sees |
|---|---|---|
| Maintainer | Organization owner | Everything |
| Triager (student) | Organization role **Security manager**, under Settings → Roles. **TODO:** assign | Every alert and private report. No code or settings rights |
