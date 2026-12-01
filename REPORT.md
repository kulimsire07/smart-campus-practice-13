# Software Engineering — Practice Work #13 Report
## Team Workflow, Issue Tracking, Rotated Code Review, and Multi-Agent Verification

| Field | Value |
| :--- | :--- |
| **Course & Practice** | Software Engineering — Lesson #13 / Practice Work #13 (Submission Subject: Practice #14) |
| **Class Schedule** | Tuesday, 16:00–19:00 |
| **Scenario** | Smart Campus Room Availability Checker (Fictional Bookings, AC1–AC6) |
| **Public Repository** | `https://github.com/kulimsire07/smart-campus-practice-13` |
| **Live Demo (GitHub Pages)** | `https://kulimsire07.github.io/smart-campus-practice-13/` |
| **Baseline Commit SHA** | `e6f3689` |
| **Final Merged Commit SHA** | `c5a4244` |
| **AI Tool, Version & Model** | Google Gemini (Web Interface, 2026 Free Tier — Read-Only PR Review) |

### Team Members & Rotated Roles
| Student ID | Full Name | Role & Contribution | Authored & Reviewed Links |
| :--- | :--- | :--- | :--- |
| `25B032139` | Tursynkul Eleonora | Repo baseline (Task #01), Issue #1 owner, Author of PR #2 (`fix/duration-feedback`, commit `d348449`), Reviewer of PR #4, AI review verification | PR #2: https://github.com/kulimsire07/smart-campus-practice-13/pull/2 \| Reviewed PR #4: https://github.com/kulimsire07/smart-campus-practice-13/pull/4 |
| `24B050476` | Akylbek Ayanat | Issue #3 owner, Independent Reviewer of PR #2 (2 comments + Approve), Author of PR #4 (`test/duration-121-regression`, commit `af408ac`) | Reviewed PR #2: https://github.com/kulimsire07/smart-campus-practice-13/pull/2 \| PR #4: https://github.com/kulimsire07/smart-campus-practice-13/pull/4 |

---

### 1. Repository Baseline & Issue Tracking (Tasks #01–#02)
The Smart Campus Room Availability Checker was initialized in a public GitHub repository with `README.md`, `.gitignore`, frozen fictional bookings (`src/bookingsData.js`), pure validation logic (`src/availability.js`), static UI (`index.html`), and built-in `node:test` suite (`tests/availability.test.js`). Baseline commit `e6f3689` passed `7/7` tests with zero secrets tracked.

Two cross-referenced issues were created before code changes:
- **Issue #1** (Owner: `@kulimsire07`, Label: `enhancement`): Improve vague `"Invalid duration."` message for requests > 120 minutes without altering booking decisions or fixtures (AC2, AC5, AC6).
- **Issue #3** (Owner: `@aayareina`, Label: `enhancement`, `Depends on #1`): Add automated regression test for 121-minute rejection, clear cap feedback, and booking immutability.

---

### 2. Rotated Branches, Pull Requests & Human Reviews (Tasks #03, #05, #06)
- **PR #2 (`fix/duration-feedback` → `main`, `Closes #1`):** Authored by `@kulimsire07` (commit `d348449`). Updated `src/availability.js` only; before/after UI screenshots attached. Reviewed by `@aayareina` with 2 substantive comments and formal **Approved** decision (no self-approval).
- **PR #4 (`test/duration-121-regression` → `main`):** Authored by `@aayareina` (commit `af408ac`) after PR #2 merge. Added the 121-minute regression test in `tests/availability.test.js`. Reviewed by `@kulimsire07` with 2 substantive comments and formal **Approved** decision; merged at `c5a4244`.

---

### 3. Test Verification Table (Task #04)
Command: `npm test` (`node --test tests/availability.test.js`) — Baseline: `7 passed, 0 failed`; Final: `8 passed, 0 failed`.

| Case | Input (Ref Now = 09:00) | AC | Expected | Observed | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| Past start | `09:00`, 60 min | AC1 | Unavailable (`PAST_START_TIME`) | Unavailable (`PAST_START_TIME`) | PASS |
| Zero duration | `11:00`, **0 min** | AC2, AC6 | Unavailable (`INVALID_DURATION`) | Unavailable (`INVALID_DURATION`) | PASS |
| Upper bound | `11:00`, **120 min** | AC2, AC3 | Available (`AVAILABLE`) | Available (`AVAILABLE`) | PASS |
| Over limit | `11:00`, **121 min** | AC2, AC5, AC6 | Unavailable, 120-min cap & 121-min text, fixtures unchanged | Matches cap & requested value, fixtures unchanged | PASS |
| Overlap | `10:30`, 60 min | AC3 | Unavailable (`BOOKING_OVERLAP`) | Unavailable (`BOOKING_OVERLAP`) | PASS |
| Adjacent | `11:00`, 60 min | AC3 | Available (`AVAILABLE`) | Available (`AVAILABLE`) | PASS |
| Blocked room | `11:00`, 60 min, blocked | AC4 | Unavailable (`ROOM_BLOCKED`) | Unavailable (`ROOM_BLOCKED`) | PASS |
| Immutability | Snapshot before/after | AC5 | Zero mutation of `BK-01`, `BK-02` | Exact JSON match | PASS |

---

### 4. Simulated Read-Only Multi-Agent AI Review Log (Task #07)
PR #2 diff was reviewed in read-only mode by Google Gemini from three perspectives; every finding was independently verified against code:

| ID | Perspective | Severity | File / Line | Finding | Human Verification | Classification |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| AI-1 | Security | Medium | `src/availability.js` L22–28 | Interpolating `durationMinutes` could risk XSS if rendered with `innerHTML` | Verified `index.html`: uses safe `resultBox.textContent` and `Number()` coercion; no XSS path exists | **`unsupported`** |
| AI-2 | Performance | Low | `src/availability.js` L17–28 | Separate `<= 0` and `> 120` checks add constant O(1) cost with no overlap regression | Confirmed by code inspection; zero loop impact | **`confirmed`** *(info)* |
| AI-3 | Tests | Medium | `src/availability.js` L17 | Non-integer durations (e.g., `60.5`) pass `Number.isFinite` and lack explicit tests | Confirmed at L17; logged as backlog item to keep PR scope small | **`confirmed`** *(deferred)* |

---

### 5. Bounded Background-Agent Task Design for Issue #3 (Task #08)
- **Objective & Branch:** Add 121-minute regression test on isolated branch `agent/issue-3-121m-regression`.
- **Allowed Files:** Read-Write `tests/availability.test.js` only; Read-Only `src/availability.js`, `src/bookingsData.js`, `package.json`; forbidden from editing production logic or configs.
- **Allowed Commands & Sandbox:** Only `npm test`, `git status`, `git diff`, `git add tests/availability.test.js`, `git commit`, `git push origin agent/issue-3-121m-regression` inside an ephemeral container with **no internet access**, 5-minute timeout, 1 GB RAM cap, and fictional data only.
- **Hard Prohibitions:** No secrets, no `.env`, no production access, no deployment, no direct push or merge to `main`, no self-approval.
- **Required Output & Human Gate:** Branch name, focused diff, raw `npm test` log, and draft PR (`Closes #3`). Merge requires human diff audit and formal `Approve`.
- **Rollback Plan:** Execute `git revert -m 1 c5a4244`, rerun `npm test`, merge revert PR, reopen Issue #3 with failure logs.

---

### 6. Safe Merge, Evidence Matrix & Reflection (Task #09)
All Review Decision Checklist gates (linked issues, focused diff without secrets, passing tests, resolved comments, independent human approval) passed for both PRs before merging.

| Issue | Owner | Branch | Commit / PR | Reviewer | Test Result | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `#1` | `@kulimsire07` | `fix/duration-feedback` | `d348449` / PR `#2` | `@aayareina` | `7 passed, 0 failed` | **Merged & Closed** |
| `#3` | `@aayareina` | `test/duration-121-regression` | `af408ac` / PR `#4` (`c5a4244`) | `@kulimsire07` | `8 passed, 0 failed` | **Merged & Closed** |

**Short Reflection:** Rotating author and reviewer roles between PR #2 and PR #4 kept each diff tiny and auditable, prevented accidental edits to booking overlap logic or fictional fixtures, and ensured the 121-minute message change was locked in by an independent regression test. Auditing the read-only AI review also showed why human verification is mandatory: we caught a false-positive XSS warning (`unsupported` due to `textContent`) while confirming a genuine non-integer edge case for future backlog work.
