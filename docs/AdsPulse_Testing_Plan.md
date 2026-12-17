# AdsPulse — Complete Testing Plan

**Document type:** QA / Testing Checklist  
**Project:** AdsPulse — Advertising Campaign Analytics & Optimization Platform  
**Version:** 1.0  
**Status:** In progress  
**Last updated:** 16 December 2026

---

## 1. Purpose

This document defines the manual and automated testing plan for AdsPulse. The goal is to verify that the implemented application behaves correctly, protects user and account data, handles errors safely, and is ready for deployment.

This is a test plan, not a claim that every test has already passed. Record the actual result and evidence for each test while executing it.

## 2. Testing scope

The testing scope covers:

- Application startup and configuration
- Registration, login, session handling, and logout
- Google Ads OAuth and account connection
- Account ownership and provider separation
- Campaign listing, details, and metrics
- KPI calculations and dashboard visualizations
- Campaign insight generation and status updates
- CSV/PDF report generation, history, and downloads
- Date validation and responsive UI
- API validation, error handling, security, and reliability
- Automated tests and production-readiness checks

## 3. Test result conventions

Use one of these values in the **Result** column:

- **Not Run** — test has not been executed.
- **Pass** — actual result matches the expected result.
- **Fail** — actual result differs from the expected result.
- **Blocked** — test cannot be completed because a dependency or access is unavailable.
- **N/A** — test does not apply.

For every failure, record the steps, expected result, actual result, error message (if any), and a screenshot or log with secrets removed.

Do not place passwords, OAuth tokens, refresh tokens, JWTs, API keys, encryption keys, or complete `.env` values in this document or in screenshots.

## 4. Test environment

| Item | Current setup |
|---|---|
| Frontend | React + TypeScript + Vite |
| Backend | Node.js + Express + TypeScript |
| Database | PostgreSQL on Neon |
| ORM | Prisma |
| Google Ads integration | OAuth 2.0 and Google Ads API |
| Demo data | Separate demo user and demo ad account |
| Browser | Record browser and version when testing |
| Environment | Local development |

Record the actual versions and environment used when executing a test. Use demo data for repeatable analytics/report testing. Clearly distinguish demo/test-account results from production Google Ads data.

## 5. Test execution summary

Update this table as testing progresses.

| Test area | Total tests | Passed | Failed | Blocked | Not run |
|---|---:|---:|---:|---:|---:|
| Startup and configuration | 3 | 1 | 0 | 0 | 2 |
| Authentication | 8 | 0 | 0 | 0 | 8 |
| Google Ads OAuth and accounts | 8 | 0 | 0 | 0 | 8 |
| Account isolation and authorization | 6 | 0 | 0 | 0 | 6 |
| Campaigns and metrics | 8 | 0 | 0 | 0 | 8 |
| Dashboard and KPI calculations | 8 | 0 | 0 | 0 | 8 |
| Campaign insights | 7 | 0 | 0 | 0 | 7 |
| Reports and exports | 10 | 0 | 0 | 0 | 10 |
| UI, dates, and responsiveness | 8 | 0 | 0 | 0 | 8 |
| API, security, and reliability | 10 | 0 | 0 | 0 | 10 |
| Automated tests and deployment | 8 | 0 | 0 | 0 | 8 |
| **Total** | **84** | **1** | **0** | **0** | **83** |

The startup test marked as passed reflects the current local check: both frontend and backend started without errors. All other tests remain unverified until executed.

---

# 6. Detailed test cases

## A. Application startup and configuration

| ID | Test | Steps | Expected result | Result |
|---|---|---|---|---|
| START-01 | Backend startup | Run `npm run dev` from `server`. | Database connection succeeds and Express server starts without errors. | Pass |
| START-02 | Frontend startup | Run `npm run dev` from `client`. | Vite starts and the app opens in the browser. | Pass |
| START-03 | Browser console | Open DevTools Console and inspect initial page load. | No uncaught exceptions or recurring critical errors. | Pass |

## B. Authentication

Use a normal test user. Do not use the demo user's credentials for tests that are intended to verify normal-user behaviour.

| ID | Test | Steps | Expected result | Result |
|---|---|---|---|---|
| AUTH-01 | User registration | Register with valid name, email, and password. | Account is created and the expected success/navigation behaviour occurs. Password is not stored as plain text. | pass |
| AUTH-02 | Duplicate registration | Register again using an existing email. | Request is rejected with a clear validation message; no duplicate user is created. | Pass|
| AUTH-03 | Invalid registration | Submit missing or invalid fields and a weak/invalid password where applicable. | Validation error is returned; no user is created. | pass|
| AUTH-04 | Successful login | Log in with valid credentials. | User is authenticated and reaches the protected application. | pass |
| AUTH-05 | Incorrect password | Log in with a valid email and incorrect password. | Login is rejected without exposing sensitive account details. | pass |
| AUTH-06 | Protected route | While logged out, open a protected route directly. | Access is denied or redirected to login. | pass |
| AUTH-07 | Session persistence | Refresh the page after login. | Authentication state is restored according to the app's cookie/session design. |pass |
| AUTH-08 | Logout | Log out, then try opening a protected route. | Session/token cookie is cleared or invalidated and protected access is denied. | pass |

## C. Google Ads OAuth and account connection

Run these tests only with the configured Google OAuth test setup. A Google Ads test account may not provide serving metrics.

| ID | Test | Steps | Expected result | Result |
|---|---|---|---|---|
| OAUTH-01 | Start OAuth | Click Connect Google Ads. | Backend returns an authorization URL and the consent flow opens. | Not Run |
| OAUTH-02 | Complete consent | Complete the Google consent flow using the configured test user. | Callback completes and the app handles the result correctly. | Not Run |
| OAUTH-03 | Cancel consent | Cancel or deny consent. | User receives a safe, understandable failure/cancellation outcome. | Not Run |
| OAUTH-04 | OAuth state validation | Attempt a callback with a missing, invalid, or mismatched state in a safe test environment. | Callback is rejected; no account connection is created. | Not Run |
| OAUTH-05 | Token persistence | Complete OAuth and inspect the database record without exposing its value. | Refresh token is stored encrypted; plaintext token is not persisted. | Not Run |
| OAUTH-06 | Accessible customers | Load accessible Google Ads customers. | Only customers accessible to the authorized Google identity are returned. | Not Run |
| OAUTH-07 | Manager/client accounts | Load manager client accounts. | Correct client accounts are returned and saved without duplicates. | Not Run |
| OAUTH-08 | Reconnect/expired authorization | Test a revoked or expired authorization using a controlled test account. | App handles authorization failure safely and communicates that reconnection is needed. | Not Run |

## D. Account isolation and authorization

Use two separate normal test users where possible. Never use another user's real account or data without permission.

| ID | Test | Steps | Expected result | Result |
|---|---|---|---|---|
| ACCESS-01 | Own account visibility | Log in as User A and open the account selector. | Only accounts belonging to User A are shown. | Not Run |
| ACCESS-02 | Cross-user account access | As User A, request an account ID owned by User B. | Request is rejected; no User B data is returned. | Not Run |
| ACCESS-03 | Cross-user campaign access | Request a campaign belonging to another user's account. | Request is rejected or returns not found without leaking data. | Not Run |
| ACCESS-04 | Cross-user report access | Request another user's report download. | Download is denied. | Not Run |
| ACCESS-05 | Provider separation | Switch between a demo account and a Google Ads account. | Data is filtered by the correct provider/source; demo records are not mixed with Google Ads records. | Not Run |
| ACCESS-06 | Manager account restriction | Try using a manager account where a client account is required. | Manager account is not treated as a client campaign account. | Not Run |

## E. Campaigns and metrics

| ID | Test | Steps | Expected result | Result |
|---|---|---|---|---|
| CAMP-01 | Campaign list | Select an account and open the campaign list. | Only campaigns for the selected account and source are displayed. | Not Run |
| CAMP-02 | Campaign details | Open a campaign from the list. | Correct campaign name, status, and details are displayed. | Not Run |
| CAMP-03 | Empty campaign state | Select an account with no campaigns. | A clear empty state appears; the page does not crash. | Not Run |
| CAMP-04 | Metrics sync for Google Ads | Trigger metric sync on an eligible Google Ads account. | Sync completes or returns a clear API/authorization error; no duplicate metric rows are created. | Not Run |
| CAMP-05 | Demo sync restriction | Try triggering Google Ads metric sync for a demo account. | Demo data is not sent to the Google Ads API; the action is disabled or rejected safely. | Not Run |
| CAMP-06 | Metrics date range | Inspect metrics for the supported date range. | Returned dates and values match the requested range and source. | Not Run |
| CAMP-07 | No metrics state | Open a campaign with no available metrics. | Empty/zero-data state is clear and does not show fabricated performance. | Not Run |
| CAMP-08 | Repeat sync | Run the same sync again. | Existing metric records are updated/upserted according to the unique key; duplicate rows are not created. | Not Run |

## F. Dashboard and KPI calculations

Verify calculations against known demo records or independently calculated examples.

| ID | Test | Steps | Expected result | Result |
|---|---|---|---|---|
| KPI-01 | Impressions | Compare dashboard total with the sum of daily campaign impressions. | Totals match the source records. | Not Run |
| KPI-02 | Clicks | Compare dashboard total with the sum of daily campaign clicks. | Totals match the source records. | Not Run |
| KPI-03 | CTR | Calculate clicks / impressions × 100. | Displayed CTR matches, with sensible precision. | Not Run |
| KPI-04 | Average CPC | Calculate cost / clicks. | Displayed average CPC matches and uses the account currency. | Not Run |
| KPI-05 | Conversion rate | Calculate conversions / clicks × 100. | Displayed conversion rate matches when inputs are available. | Not Run |
| KPI-06 | CPA and ROAS | Calculate cost / conversions and conversion value / cost. | Values match when denominators and source values are available. | Not Run |
| KPI-07 | Zero denominators | Test zero impressions, clicks, conversions, or cost. | Undefined metrics display as unavailable (for example, `—`), not misleading infinity or fabricated values. | Not Run |
| KPI-08 | Responsive charts/cards | Inspect dashboard at mobile, tablet, and desktop widths. | KPI cards and charts fit the viewport without overlap or unusable horizontal overflow. | Not Run |

Formula reference:

- CTR = clicks / impressions × 100
- Average CPC = cost / clicks
- Conversion rate = conversions / clicks × 100
- CPA = cost / conversions
- ROAS = conversion value / cost
- Google Ads cost in currency units = cost_micros / 1,000,000

For any zero denominator or unavailable source value, the corresponding metric should be unavailable rather than misleadingly calculated as zero. Confirm currency and account time zone are respected.

## G. Campaign insights

Use the seeded demo campaigns to make the rules reproducible. The low-performing demo campaign is expected to trigger the configured rules; the good demo campaign may not trigger them.

| ID | Test | Steps | Expected result | Result |
|---|---|---|---|---|
| INS-01 | Generate insights | Generate insights for the low-performing demo campaign. | Applicable rule-based insights are created with explanation and evidence. | Not Run |
| INS-02 | No unnecessary insight | Generate insights for the good demo campaign. | No insight is created when no rule condition is met. | Not Run |
| INS-03 | Evidence | Open a generated insight. | Evidence values and reporting period are visible and consistent with the source metrics. | Not Run |
| INS-04 | Review insight | Mark an active insight as reviewed. | Status changes to REVIEWED and remains visible as reviewed. | Not Run |
| INS-05 | Dismiss insight | Dismiss an active insight. | Status changes to DISMISSED. | Not Run |
| INS-06 | Duplicate generation | Generate insights again for the same campaign, rule version, and period. | Duplicate insight records are not created; existing reviewed/dismissed status is preserved. | Not Run |
| INS-07 | Account isolation | Attempt to retrieve or update an insight outside the user's account. | Access is denied. | Not Run |

## H. Reports and exports

Use demo account data for repeatable report testing. Check the downloaded file itself, not just the success notification.

| ID | Test | Steps | Expected result | Result |
|---|---|---|---|---|
| REP-01 | Account CSV | Generate an account-level CSV report for a valid date range. | CSV downloads/opens and contains the expected account campaign metrics. | Not Run |
| REP-02 | Account PDF | Generate an account-level PDF report. | PDF opens and contains the expected report data. | Not Run |
| REP-03 | Campaign CSV | Generate a campaign-level CSV report for a selected campaign. | CSV contains only the selected campaign's data for the chosen period. | Not Run |
| REP-04 | Campaign PDF | Generate a campaign-level PDF report. | PDF opens and contains the selected campaign's report data. | Not Run |
| REP-05 | Missing account | Try generating a report without an account selected. | Clear validation message; no report request is sent. | Not Run |
| REP-06 | Missing dates | Leave one or both dates empty and submit. | Clear validation message; no report is generated. | Not Run |
| REP-07 | Reversed dates | Set Start Date later than End Date and submit. | Request is blocked with a clear validation message. | Not Run |
| REP-08 | Future dates | Try selecting dates after today. | Future dates are disabled by the date picker and invalid requests are rejected by the backend. | Not Run |
| REP-09 | Report history | Generate reports and refresh the history list. | Correct report metadata, status, date range, and format appear. | Not Run |
| REP-10 | Download authorization | Download an owned report, then test an invalid or another user's report ID. | Owned report downloads; unauthorized or invalid report download is denied. | Not Run |

Also inspect CSV contents for correct escaping and verify that spreadsheet formula-like user-controlled text cannot execute as a formula when opened in spreadsheet software. Verify PDF readability for long reports and multiple pages.

## I. UI, date selection, and responsiveness

| ID | Test | Steps | Expected result | Result |
|---|---|---|---|---|
| UI-01 | Start date picker | Open Start Date calendar. | Dates after today are disabled. | Not Run |
| UI-02 | End date picker | Open End Date calendar. | Dates before Start Date and after today are disabled. | Not Run |
| UI-03 | Start date adjustment | Select an End Date, then move Start Date after it. | End Date is automatically adjusted to the new Start Date. | Not Run |
| UI-04 | Account context | Change selected account on Reports page. | Report context displays the currently selected account. | Not Run |
| UI-05 | Campaign context | Navigate from campaign details using Generate Campaign Report. | Reports page opens with Campaign Report selected and the correct campaign preselected. | Not Run |
| UI-06 | Mobile layout | Test key pages at a narrow mobile viewport. | No clipped controls, overlapping content, or unusable navigation. | Not Run |
| UI-07 | Tablet layout | Test at a tablet viewport. | Layout adapts correctly. | Not Run |
| UI-08 | Loading/error/empty states | Inspect slow loading, API failure, and empty data states where safely reproducible. | Clear feedback is shown; no indefinite spinner or blank broken page. | Not Run |

## J. API, security, and reliability

Perform negative/security tests only against the local or an authorized test environment.

| ID | Test | Steps | Expected result | Result |
|---|---|---|---|---|
| SEC-01 | Input validation | Send malformed IDs, invalid dates, unsupported enum values, and missing fields to relevant endpoints. | Requests are rejected with safe 4xx responses. | Not Run |
| SEC-02 | Authentication required | Call protected endpoints without a valid session/token. | Request is rejected with 401/appropriate auth response. | Not Run |
| SEC-03 | Authorization required | Use a valid user session to request resources owned by another user. | Request is rejected without leaking resource existence or data. | Not Run |
| SEC-04 | Token encryption | Verify refresh token persistence is encrypted and decryption works only through the application utility. | No plaintext refresh token is stored or logged. | Not Run |
| SEC-05 | Secret hygiene | Review Git status, tracked files, logs, and screenshots. | `.env`, secrets, tokens, and generated private credentials are not committed or exposed. | Not Run |
| SEC-06 | Error response safety | Trigger a controlled server/API error. | Client receives a safe message; response does not expose stack traces, secrets, or internal configuration. | Not Run |
| SEC-07 | Rate limiting | Exercise configured authentication rate limits in a controlled test. | Excessive requests are throttled as configured. | Not Run |
| SEC-08 | CORS and cookies | Verify allowed frontend origin, credentialed requests, and cookie flags in the target environment. | Only intended origins are allowed; production cookies use appropriate secure settings. | Not Run |
| SEC-09 | OAuth key handling | Review encryption key configuration and rotation procedure. | Key is supplied via secret configuration, not source control; key version/rotation approach is documented. | Not Run |
| SEC-10 | Read-only product behaviour | Review implemented Google Ads API operations and UI actions. | AdsPulse reads and analyses campaign data; it does not create, edit, pause, or otherwise modify live campaigns. | Not Run |

## K. Automated tests and deployment readiness

| ID | Test | Steps | Expected result | Result |
|---|---|---|---|---|
| AUTO-01 | Backend build | Run `npm run build` in `server`. | TypeScript compilation succeeds. | Not Run |
| AUTO-02 | Frontend build | Run `npm run build` in `client`. | Vite production build succeeds. Review warnings separately. | Not Run |
| AUTO-03 | KPI unit tests | Add/run tests for formulas, rounding, null values, and zero denominators. | All expected cases pass. | Not Run |
| AUTO-04 | Insight rule tests | Add/run tests for each insight threshold, boundary, and duplicate period. | Rules behave as specified and do not duplicate insights. | Not Run |
| AUTO-05 | API integration tests | Add/run Supertest tests for authentication, account ownership, campaigns, and reports. | Expected success and failure responses are verified. | Not Run |
| AUTO-06 | Frontend component tests | Add/run tests for key forms, loading/error states, and account/report context. | Components render and respond correctly. | Not Run |
| AUTO-07 | Production environment | Configure production secrets, CORS, cookies, database URLs, and persistent report storage. | Production configuration is secure and complete; no local-only assumptions remain. | Not Run |
| AUTO-08 | Deployed smoke test | After deployment, test login, account selection, campaign view, insights, and report download. | Critical user journeys work on the deployed application. | Not Run |

---

## 7. Defect log

Record each issue found during testing.

| Bug ID | Test ID | Issue description | Steps to reproduce | Severity | Status | Fix / notes |
|---|---|---|---|---|---|---|
| BUG-001 | — | — | — | — | Open | — |

Suggested severity:

- **Critical:** security breach, cross-user data exposure, or application unusable.
- **High:** major user journey or important data is incorrect.
- **Medium:** feature works incorrectly but a workaround exists.
- **Low:** minor visual or usability issue.

## 8. Test evidence

For important tests, record:

- Test ID and execution date
- Browser/device or API tool used
- Test account type (normal, demo, or Google Ads test account)
- Expected result and actual result
- Screenshot or sanitized log reference
- Related bug ID, if failed

Never attach secrets, personal access tokens, refresh tokens, encryption keys, passwords, or full environment files.

## 9. Completion criteria

The testing phase can be considered complete when:

1. All applicable critical user journeys pass.
2. No open Critical or High severity defects remain.
3. Account ownership and authorization checks pass.
4. KPI calculations match independently verified results.
5. Insight generation is repeatable and does not create duplicates.
6. CSV/PDF files are valid and contain the expected data.
7. Date restrictions and responsive layouts work as intended.
8. Frontend and backend production builds succeed.
9. Security and production configuration have been reviewed.
10. Deployment smoke tests pass after release.

Tests that cannot be performed because production Google Ads access, serving data, or deployment credentials are unavailable must be marked **Blocked**, with the reason documented. Do not mark them as passed based only on demo data.

## 10. Current progress note

As of 16 December 2026, the developer has confirmed that the local backend and frontend both start without errors. This verifies the startup smoke test only. The remaining tests in this document must be executed and their results recorded before claiming full QA completion.
