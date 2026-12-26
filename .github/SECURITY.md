# Security policy

W4H (Wearables for Health) is open source under the MIT license. We welcome security research on the code, including research done with AI tools. This policy applies to every repository in `USC-InfoLab` that is part of W4H.

> Source: `w4h-docs/.github/SECURITY.md`. Decision: [ADR-038](https://github.com/USC-InfoLab/w4h-docs/blob/main/dev/ADR-038-bug-and-vulnerability-reporting.md). Copy this file to the organization's `.github` repository so that GitHub shows it on every repository.

## Supported versions

| Version | Security fixes |
|---|---|
| Latest pilot release (`pilot` images) and `main` | Yes |
| Anything older | No: update to the latest release |

## Reporting a vulnerability

**Please do not open a public issue for a vulnerability.**

1. On the affected repository, open **Security → Report a vulnerability** (GitHub private vulnerability reporting). If you can't use GitHub, email **TODO: the maintainer's university email for now; a role address later (ADR-038 §8). Never the pilot mail account**.
2. Include:
   - steps to reproduce on your own installation;
   - the version, image tag or commit;
   - the impact, meaning what an attacker could read or do;
   - anything you could not confirm.
3. **Never include real participant data (PHI), real accounts, passwords or keys,** even in a private report. Use the synthetic sample packages.

### AI-assisted reports

They are welcome on these conditions:

- Say which tool and model helped.
- A person must have reproduced the problem and must send the report themselves. We close reports that were not reproduced, or that were sent by an automated agent.
- A suggested fix, ideally with a test, is welcome.

## What to expect

| Step | Target |
|---|---|
| Acknowledgement | 3 working days |
| Confirmed or declined, with severity | 10 working days |
| Fix released (high and critical) | 30 days |
| Public advisory, crediting you unless you decline | When the fix is released |
| Disclosure deadline if there is no fix | 90 days after the report |

If the details are already public, we fix the problem in the open without an embargo.

Fixed vulnerabilities are published as GitHub Security Advisories on the affected repository, with a CVE when warranted.

## Scope

**In scope:**

- code in the W4H repositories;
- the published Docker images and the pilot Compose file;
- the W4H mail relay code.

**Out of scope:**

- vendors' services (Empatica, Fitbit, REDCap instances, Anthropic): report to them;
- the configuration of a site's own servers or databases;
- social engineering;
- denial of service;
- scanner output without a demonstrated impact.

## Safe harbor

We will not pursue or support legal action against good-faith research that:

- follows this policy;
- tests only your own installation, with synthetic data;
- does not access, change or keep other people's data;
- gives us reasonable time to fix the problem before you disclose it.

Do not test installations you don't own, the W4H team's mail account, or the live mail relay beyond normal use.

## Bugs that are not vulnerabilities

Open an issue on the repository, or use **Report an issue** in the app. See [Report a bug or a vulnerability](https://github.com/USC-InfoLab/w4h-docs/blob/main/guide/report-a-bug.md).
