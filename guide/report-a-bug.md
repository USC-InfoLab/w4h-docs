---
title: Report a bug or a vulnerability
description: How to report a problem in W4H. Bugs go to Report an issue or a public GitHub issue. Security problems go privately to the W4H team through GitHub. Never include participant data.
card_title: Report a problem
is_feature_card: false
sort_order: 10
updated_by: nocera@usc.edu
updated_at: 2026-12-13T00:00:00.000Z
---

W4H is open source: all its code is public on GitHub under the MIT license. Anyone may read it, test it on their own installation, and report what they find, including with the help of AI tools.

## First: never include participant data

Do not put real participant data, real accounts, passwords, API keys or screenshots of study data in any report. This includes private reports. Show the problem with the [sample packages](sample-packages.md) on your own installation instead.

## Is it a bug or a vulnerability?

| | Bug | Vulnerability |
|---|---|---|
| **What it is** | Something doesn't work as it should | Something lets a person see or do what they shouldn't |
| **Examples** | A wrong number, an import that fails, a confusing screen, a mistake in Help | Seeing another project's data, getting around sign-in or roles, getting identifiers past the AI chat's filter, running code through an upload, a leaked password or key |
| **Where to report** | **Report an issue**, or a public GitHub issue | **Privately**, as below |

If you aren't sure, report it privately. We move it to a public issue if it isn't a vulnerability.

## Report a bug

- **In the app:** your account menu (avatar) → **Report an issue**. It emails the people who run your installation (on a pilot installation, the W4H team).
- **On GitHub:** open an issue on the repository it concerns:
  - [w4h-app](https://github.com/USC-InfoLab/w4h-app/issues){target="_blank"}: screens and charts;
  - [w4h-api](https://github.com/USC-InfoLab/w4h-api/issues){target="_blank"}: imports, analyses, sign-in, AI chat;
  - [w4h-docs](https://github.com/USC-InfoLab/w4h-docs/issues){target="_blank"}: Help.

Say what you did, what you expected, what happened, and the W4H version (account menu → **About**).

## Report a vulnerability

1. Open the repository on GitHub, choose the **Security** tab, then **Report a vulnerability**. Only the W4H team and you can see the report.
2. Include:
   - the steps to reproduce it on your own installation;
   - the version or commit;
   - what an attacker could do;
   - anything you could not confirm.
3. If an AI tool helped, say which one and which model. Make sure you reproduced the problem yourself: we close reports that nobody reproduced.
4. A suggested fix is welcome.

**What happens next:**

- We reply within **3 working days**.
- We confirm the problem within **10**.
- For serious problems, we aim to release a fix within **30 days**.
- Then we publish an advisory on GitHub that explains the problem and credits you, unless you'd rather not be named.
- Please keep the details private until then, or for at most 90 days.

**Why private, if the code is public?** Installations, such as the pilot ones on researchers' computers, update only when someone runs the update. A public report before the fix would show attackers how to reach data on every installation that hasn't updated. Every confirmed vulnerability is published once the fix is out.

## Testing safely

- Test only your own installation, with sample data.
- Don't test other people's installations or the W4H mail service. Don't use denial-of-service attacks or social engineering.
- We won't take action against good-faith research that follows this page.

Vendor services such as Empatica, Fitbit, REDCap or Anthropic have their own reporting programs. Report problems in their services to them.

---

**Design:** [ADR-038](../dev/ADR-038-bug-and-vulnerability-reporting.md)
