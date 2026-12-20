# Testing report

Verified during source preparation (20 December 2026 user-local date).

| Check | Result | Detail |
|---|---|---|
| npm install | PASS | Workspace dependencies installed; lockfile generated |
| Backend unit tests | PASS 9/9 | Client input, project dates/progress/status, payment amount/method, integer paise, balance calculations and overpayment |
| Frontend helper tests | PASS 3/3 | Rupee conversion, invalid amounts, remaining days and search |
| Production build | PASS | Vite transformed 50 modules |
| Live MongoDB integration | PASS 1/1 | Actual MongoDB 7.0.16 + Express + Mongoose; create/read/update/delete all resources; populate; balances; dashboard; blocked deletion and budget conflicts; invalid ID and input; simultaneous overpayment check; cleanup |
| Browser smoke | PASS | Actual React + API + MongoDB; add/edit client, create project, filter project, record payment, reject overpayment, refresh and persistence, edit/delete payment, remove project and client; no page errors |
| Layout | PASS (spot-check) | Desktop 1280px and mobile 390px. Added mobile labels and reran browser test |
| Dependency audit | PASS at build time | npm audit returned 0 known vulnerabilities after explicitly updating Mongoose to 9.13.6-compatible version; this reflects the audit at preparation time, not a guarantee of future security |

Tests run on Linux using Node.js 24, temporary local-only MongoDB and Chromium. Browser smoke tooling was temporary and is not included in runtime dependencies. Default and integration automated tests are included.

Debugging: Initial MongoDB model dependency audit found two critical alerts (Mongoose/MongoDB driver). Updated Mongoose, reran audit, all automated tests, build, and browser checks. Initial browser locator for progress was ambiguous because a select option contained "Progress"; refined the test selector and reran. Improved mobile dashboard table labels. Payment maximum limit is consistent between browser and API (₹1 crore).

## Verify locally before submission

Windows setup, MongoDB service or Atlas credentials, Postman collection execution, other browsers, Code0 extension use and your own modifications remain to be verified on your machine. The app is a local single-user demonstration, not a production payment system.

| Manual task | Expected | Actual / result |
|---|---|---|
| Start API/React and DB | Health connected, dashboard loads | |
| Create client with valid details | Client listed | |
| Invalid client email | Rejected | |
| Create project with valid client | Related data displayed | |
| Invalid date or progress | Rejected | |
| Edit client/project | Saved, refresh persists | |
| Search and filter | Matching records only | |
| Record partial payment | Outstanding balance decreases | |
| Attempt overpayment | Error, no extra record created | |
| Edit payment | Totals recalculate | |
| Complete a project | Progress 100%, completed count increases | |
| Overdue project | Flag appears, count increases | |
| Attempt client deletion with project | Blocked | |
| Attempt project deletion with payment | Blocked | |
| Delete payments, project, client | All deleted in safe order | |
| Reload page | Data persists | |
| MongoDB Compass | Three collections, correct references | |
| Backend stopped / retry | Friendly error and retry | |
| Mobile UI | Controls visible | |
| Postman collection | Expected responses | |
| Code0 activity evidence | 3–5 real activities documented | |
