# AdsPulse — Complete Testing Plan

**Document type:** QA / Testing Checklist
**Project:** AdsPulse — Advertising Campaign Analytics & Optimization Platform
**Version:** 2.0
**Status:** Core testing completed; additional QA and deployment checks pending
**Last updated:** 17 December 2026

---

## 1. Purpose

This document records the testing scope, test cases, actual testing progress, and remaining quality-assurance checks for AdsPulse.

The purpose is to verify that the application behaves correctly, protects user and account data, handles errors safely, and meets the expected functional requirements.

This document distinguishes between:

- Automated tests that have passed.
- Application workflows manually verified in the browser.
- Tests that remain pending or require production access.

Passing selected tests does not imply that every test case in this document has passed.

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

- **Pass** — actual result matches the expected result.
- **Fail** — actual result differs from the expected result.
- **Blocked** — test cannot be completed because a dependency or access is unavailable.
- **Not Run** — test has not been executed.
- **N/A** — test does not apply.

For every failure, record the steps, expected result, actual result, error message (if any), and a screenshot or log with secrets removed.

Do not place passwords, OAuth tokens, refresh tokens, JWTs, API keys, encryption keys, or complete `.env` values in this document or in screenshots.

## 4. Test environment

| Item                   | Setup                                    |
| ---------------------- | ---------------------------------------- |
| Frontend               | React + TypeScript + Vite                |
| Backend                | Node.js + Express + TypeScript           |
| Database               | PostgreSQL on Neon                       |
| ORM                    | Prisma 7                                 |
| Google Ads integration | OAuth 2.0 and Google Ads API             |
| Demo data              | Separate demo user and demo ad account   |
| Testing framework      | Vitest, React Testing Library, Supertest |
| Environment            | Local development                        |
| Browser                | Chrome                                   |

Demo data is used for repeatable analytics and report testing. Demo/test-account results must be distinguished from production Google Ads data.

## 5. Test execution summary

### 5.1 Automated test results

| Test suite               | Test files | Passed | Failed |
| ------------------------ | ---------: | -----: | -----: |
| Backend automated tests  |          5 |     35 |      0 |
| Frontend automated tests |          1 |      9 |      0 |
| **Total**                |      **6** | **44** |  **0** |

Backend test coverage includes:

- Campaign insight rules
- OAuth token encryption utility
- JWT utility
- Application health endpoint
- Authentication integration

Frontend automated tests cover KPI calculations.

### 5.2 Build verification

| Build                     | Result |
| ------------------------- | ------ |
| Backend TypeScript build  | Pass   |
| Frontend production build | Pass   |

The frontend build produced a bundle-size warning. It did not prevent the production build from completing successfully.

### 5.3 Manual verification

The developer manually verified important application workflows in the browser, including:

- Registration and authentication workflows
- Google Ads OAuth connection and account selection
- Account ownership and data separation
- Campaign listing and details
- Campaign insight generation and status handling
- CSV/PDF report generation and downloads
- Report date validation
- Responsive application layout
- Internal campaign UUID handling across related workflows
- Important application security behaviours

These are manual workflow confirmations, not a claim that every individual test case in Section 6 has been executed.

### 5.4 Overall status

Core application functionality, automated tests, and production builds have been verified. Additional security review, broader negative testing, and deployment-specific checks remain part of the QA checklist.

---

# 6. Detailed test cases

## A. Application startup and configuration

| ID       | Test             | Expected result                                                        | Result  |
| -------- | ---------------- | ---------------------------------------------------------------------- | ------- |
| START-01 | Backend startup  | Database connection succeeds and Express server starts without errors. | Pass    |
| START-02 | Frontend startup | Vite starts and the app opens in the browser.                          | Pass    |
| START-03 | Browser console  | No uncaught exceptions or recurring critical errors.                   | Not Run |

## B. Authentication

Use a normal test user. Do not use demo credentials for tests intended to verify normal-user behaviour.

| ID      | Test                   | Expected result                                                              | Result |
| ------- | ---------------------- | ---------------------------------------------------------------------------- | ------ |
| AUTH-01 | User registration      | Account is created and password is not stored as plain text.                 | Pass   |
| AUTH-02 | Duplicate registration | Duplicate email registration is rejected.                                    | Pass   |
| AUTH-03 | Invalid registration   | Invalid input is rejected with a validation message.                         | Pass   |
| AUTH-04 | Successful login       | User is authenticated and reaches the protected application.                 | Pass   |
| AUTH-05 | Incorrect password     | Login is rejected without exposing sensitive account details.                | Pass   |
| AUTH-06 | Protected route        | Logged-out users cannot access protected routes.                             | Pass   |
| AUTH-07 | Session persistence    | Authentication state is restored after refreshing the page.                  | Pass   |
| AUTH-08 | Logout                 | Authentication cookie/session is invalidated and protected access is denied. | Pass   |

## C. Google Ads OAuth and account connection

Tests use the configured Google OAuth test setup. Google Ads test accounts may not provide serving campaign metrics.

| ID       | Test                            | Expected result                                                      | Result  |
| -------- | ------------------------------- | -------------------------------------------------------------------- | ------- |
| OAUTH-01 | Start OAuth                     | Backend returns an authorization URL and consent flow opens.         | Pass    |
| OAUTH-02 | Complete consent                | Callback completes and the app handles the result correctly.         | Pass    |
| OAUTH-03 | Cancel consent                  | User receives a safe cancellation outcome.                           | Not Run |
| OAUTH-04 | OAuth state validation          | Missing, invalid, or mismatched state is rejected.                   | Not Run |
| OAUTH-05 | Token persistence               | Refresh token is stored encrypted, not as plaintext.                 | Not Run |
| OAUTH-06 | Accessible customers            | Accessible Google Ads customers are returned.                        | Pass    |
| OAUTH-07 | Manager/client accounts         | Correct client accounts are returned and handled without duplicates. | Pass    |
| OAUTH-08 | Reconnect/expired authorization | Expired or revoked authorization is handled safely.                  | Not Run |

## D. Account isolation and authorization

Use separate test users where possible. Never use another user's real account or data without permission.

| ID        | Test                        | Expected result                                               | Result |
| --------- | --------------------------- | ------------------------------------------------------------- | ------ |
| ACCESS-01 | Own account visibility      | Only accounts belonging to the logged-in user are shown.      | Pass   |
| ACCESS-02 | Cross-user account access   | Access to another user's account is rejected.                 | Pass   |
| ACCESS-03 | Cross-user campaign access  | Another user's campaign data is not exposed.                  | Pass   |
| ACCESS-04 | Cross-user report access    | Another user's report download is denied.                     | Pass   |
| ACCESS-05 | Provider separation         | Demo and Google Ads records remain separate.                  | Pass   |
| ACCESS-06 | Manager account restriction | Manager accounts are not treated as client campaign accounts. | Pass   |

## E. Campaigns and metrics

| ID      | Test                        | Expected result                                                   | Result  |
| ------- | --------------------------- | ----------------------------------------------------------------- | ------- |
| CAMP-01 | Campaign list               | Only campaigns for the selected account and source are displayed. | Pass    |
| CAMP-02 | Campaign details            | Correct campaign name, status, and details are displayed.         | Pass    |
| CAMP-03 | Empty campaign state        | A clear empty state appears without crashing.                     | Not Run |
| CAMP-04 | Metrics sync for Google Ads | Sync completes or returns a clear API/authorization error.        | Not Run |
| CAMP-05 | Demo sync restriction       | Demo data is not sent to the Google Ads API.                      | Not Run |
| CAMP-06 | Metrics date range          | Returned dates and values match the requested range and source.   | Not Run |
| CAMP-07 | No metrics state            | Missing metrics do not produce fabricated performance values.     | Not Run |
| CAMP-08 | Repeat sync                 | Repeated sync does not create duplicate metric records.           | Not Run |

## F. Dashboard and KPI calculations

Verify calculations against known demo records or independently calculated examples.

| ID     | Test                    | Expected result                                                                                    | Result |
| ------ | ----------------------- | -------------------------------------------------------------------------------------------------- | ------ |
| KPI-01 | Impressions             | Dashboard total matches daily campaign impressions.                                                | Pass   |
| KPI-02 | Clicks                  | Dashboard total matches daily campaign clicks.                                                     | Pass   |
| KPI-03 | CTR                     | Clicks / impressions × 100 is calculated correctly.                                                | Pass   |
| KPI-04 | Average CPC             | Cost / clicks is calculated correctly.                                                             | Pass   |
| KPI-05 | Conversion rate         | Conversions / clicks × 100 is calculated correctly.                                                | Pass   |
| KPI-06 | CPA and ROAS            | Cost / conversions and conversion value / cost are calculated correctly when inputs are available. | Pass   |
| KPI-07 | Zero denominators       | Undefined metrics display as unavailable, not infinity or misleading zero.                         | Pass   |
| KPI-08 | Responsive charts/cards | Dashboard cards and charts adapt to supported screen sizes.                                        | Pass   |

### Formula reference

- CTR = clicks / impressions × 100
- Average CPC = cost / clicks
- Conversion rate = conversions / clicks × 100
- CPA = cost / conversions
- ROAS = conversion value / cost
- Google Ads cost in currency units = cost_micros / 1,000,000

For zero denominators or unavailable source values, the corresponding metric should be unavailable rather than misleadingly calculated as zero. Currency and account time zone must be respected.

## G. Campaign insights

Use seeded demo campaigns to make the rules reproducible.

| ID     | Test                   | Expected result                                                            | Result |
| ------ | ---------------------- | -------------------------------------------------------------------------- | ------ |
| INS-01 | Generate insights      | Applicable rule-based insights are created with explanation and evidence.  | Pass   |
| INS-02 | No unnecessary insight | No insight is created when no rule condition is met.                       | Pass   |
| INS-03 | Evidence               | Evidence values and reporting period match source metrics.                 | Pass   |
| INS-04 | Review insight         | Status changes to REVIEWED and remains visible as reviewed.                | Pass   |
| INS-05 | Dismiss insight        | Status changes to DISMISSED.                                               | Pass   |
| INS-06 | Duplicate generation   | Duplicate records are not created; reviewed/dismissed status is preserved. | Pass   |
| INS-07 | Account isolation      | Access to another user's insight is denied.                                | Pass   |

Automated insight tests also verify the configured rule behaviour.

## H. Reports and exports

Use demo account data for repeatable report testing. Check the downloaded file itself, not just the success notification.

| ID     | Test                   | Expected result                                                         | Result |
| ------ | ---------------------- | ----------------------------------------------------------------------- | ------ |
| REP-01 | Account CSV            | CSV contains expected account campaign metrics.                         | Pass   |
| REP-02 | Account PDF            | PDF opens and contains expected report data.                            | Pass   |
| REP-03 | Campaign CSV           | CSV contains only the selected campaign's data.                         | Pass   |
| REP-04 | Campaign PDF           | PDF opens and contains selected campaign report data.                   | Pass   |
| REP-05 | Missing account        | Clear validation message; no invalid report is generated.               | Pass   |
| REP-06 | Missing dates          | Missing dates are rejected with a clear validation message.             | Pass   |
| REP-07 | Reversed dates         | Start Date later than End Date is rejected.                             | Pass   |
| REP-08 | Future dates           | Future dates are restricted by validation.                              | Pass   |
| REP-09 | Report history         | Correct report metadata, status, date range, and format appear.         | Pass   |
| REP-10 | Download authorization | Owned reports download correctly and unauthorized downloads are denied. | Pass   |

Additional review items:

- Inspect CSV escaping and verify that spreadsheet formula-like user-controlled text cannot execute as a formula.
- Verify PDF readability for long reports and multiple pages.

These additional review items have not been independently confirmed as completed.

## I. UI, date selection, and responsiveness

| ID    | Test                       | Expected result                                                          | Result |
| ----- | -------------------------- | ------------------------------------------------------------------------ | ------ |
| UI-01 | Start date picker          | Dates after today are disabled.                                          | Pass   |
| UI-02 | End date picker            | Dates before Start Date and after today are disabled.                    | Pass   |
| UI-03 | Start date adjustment      | End Date adjusts when Start Date moves beyond it.                        | Pass   |
| UI-04 | Account context            | Reports page displays the currently selected account.                    | Pass   |
| UI-05 | Campaign context           | Campaign report navigation selects the correct campaign and report type. | Pass   |
| UI-06 | Mobile layout              | No clipped controls or overlapping content.                              | Pass   |
| UI-07 | Tablet layout              | Layout adapts correctly.                                                 | Pass   |
| UI-08 | Loading/error/empty states | Clear feedback is shown for loading, API failures, and empty data.       | Pass   |

## J. API, security, and reliability

Perform negative/security tests only against the local or an authorized test environment.

| ID     | Test                        | Expected result                                                                                 | Result  |
| ------ | --------------------------- | ----------------------------------------------------------------------------------------------- | ------- |
| SEC-01 | Input validation            | Malformed IDs, invalid dates, unsupported values, and missing fields are rejected.              | Not Run |
| SEC-02 | Authentication required     | Protected endpoints reject unauthenticated requests.                                            | Pass    |
| SEC-03 | Authorization required      | Resources owned by another user cannot be accessed.                                             | Pass    |
| SEC-04 | Token encryption            | Refresh token encryption/decryption works through the application utility.                      | Pass    |
| SEC-05 | Secret hygiene              | Secrets, tokens, and private credentials are not committed or exposed.                          | Not Run |
| SEC-06 | Error response safety       | Responses do not expose stack traces, secrets, or internal configuration.                       | Not Run |
| SEC-07 | Rate limiting               | Excessive authentication requests are throttled as configured.                                  | Not Run |
| SEC-08 | CORS and cookies            | Allowed origins and appropriate cookie flags are configured for the target environment.         | Not Run |
| SEC-09 | OAuth key handling          | Encryption key is supplied through secret configuration and has a documented rotation approach. | Not Run |
| SEC-10 | Read-only product behaviour | AdsPulse reads and analyses campaign data without modifying live campaigns.                     | Pass    |

Automated JWT and token-encryption tests passed. This does not replace a complete production security audit.

## K. Automated tests and deployment readiness

| ID      | Test                     | Expected result                                                                                 | Result  |
| ------- | ------------------------ | ----------------------------------------------------------------------------------------------- | ------- |
| AUTO-01 | Backend build            | TypeScript compilation succeeds.                                                                | Pass    |
| AUTO-02 | Frontend build           | Vite production build succeeds.                                                                 | Pass    |
| AUTO-03 | KPI unit tests           | Formula, rounding, null, and zero-denominator cases pass.                                       | Pass    |
| AUTO-04 | Insight rule tests       | Configured insight rules and duplicate handling behave as expected.                             | Pass    |
| AUTO-05 | API integration tests    | Authentication integration tests verify expected responses.                                     | Pass    |
| AUTO-06 | Frontend component tests | Key forms, loading/error states, and account/report context are tested.                         | Not Run |
| AUTO-07 | Production environment   | Production secrets, CORS, cookies, database URLs, and persistent report storage are configured. | Not Run |
| AUTO-08 | Deployed smoke test      | Critical user journeys work on the deployed application.                                        | Not Run |

### Automated test coverage details

The completed automated test suites include:

- Campaign insight rule tests
- Token encryption tests
- JWT utility tests
- Application health endpoint tests
- Authentication integration tests
- Frontend KPI calculation tests

Total: **44 automated tests passed across 6 test files.**

No claim is made that automated end-to-end browser tests have been implemented.

---

## 7. Defect log

Record each issue found during testing.

| Bug ID | Test ID | Issue description                                   | Steps to reproduce | Severity | Status | Fix / notes |
| ------ | ------- | --------------------------------------------------- | ------------------ | -------- | ------ | ----------- |
| —      | —       | No confirmed open defect recorded in this document. | —                  | —        | —      | —           |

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

As of 17 December 2026:

- 44 automated tests have passed across 6 test files.
- Backend and frontend production builds have completed successfully.
- Core application workflows have been manually verified.
- The project has not yet completed its full production security review or deployment smoke testing.
- Additional negative testing and deployment-specific checks remain pending.

AdsPulse has completed its core application testing, but this document does not claim that every planned QA test case has passed.
