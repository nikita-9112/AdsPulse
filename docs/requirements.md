# AdsPulse — Requirements Specification

**Version:** 2.0  
**Status:** Implemented MVP with documented limitations  
**Product:** Advertising Campaign Analytics & Optimization Platform

## 1. Purpose

AdsPulse is a web application that helps authorized advertisers understand their Google Ads campaign performance in one place.

The application supports application authentication, Google Ads account authorization, campaign data retrieval, KPI calculations, performance visualization, explainable rule-based insights, and report generation.

AdsPulse is an analytics and reporting companion. It is **not** a replacement for Google Ads and does not automatically edit, pause, create, or optimize live advertising campaigns.

The application supports two data-source modes:

- **Demo mode:** Uses clearly labelled seeded sample data.
- **Connected mode:** Uses data retrieved through an authorized Google Ads API connection, subject to the user's available access permissions.

## 2. Goals

The project aims to:

1. Provide secure application authentication.
2. Allow users to authorize Google Ads access separately from application sign-in.
3. Display advertising accounts and campaigns available to the authorized user.
4. Present campaign performance through KPI cards, tables, and charts.
5. Calculate performance metrics consistently and handle missing or zero values safely.
6. Generate transparent, rule-based insights with supporting evidence.
7. Allow users to filter campaign data and export reports.
8. Protect OAuth credentials and application user data.
9. Demonstrate practical skills in TypeScript, REST APIs, OAuth 2.0, SQL, testing, and application architecture.

## 3. Product boundaries

### Included

- Application registration and login.
- Google Ads OAuth authorization.
- Google Ads account discovery.
- Demo account and campaign data.
- Campaign and performance metric retrieval.
- KPI analytics and visualizations.
- Rule-based campaign insights.
- Insight review and dismissal.
- CSV and PDF report generation.
- Report history and downloads.
- Account-level authorization and data isolation.

### Out of scope

- Automatically editing bids, budgets, targeting, or campaign status.
- Creating or launching live advertising campaigns.
- AI-generated recommendations that cannot be explained or verified.
- Supporting every advertising platform.
- Guaranteed access to production Google Ads data before the required API access is available.
- Billing, invoicing, or payment processing.
- Automated campaign optimization.

## 4. Users and roles

### Advertiser

An advertiser can:

- Register and sign in.
- Authorize a Google Ads connection.
- View accessible advertising accounts.
- Select an account.
- Explore campaign performance and KPIs.
- Generate and review campaign insights.
- Generate and download reports.
- Access only records they are authorized to access.

### Application administrator

An application administrator role is a future consideration.

The current application does not claim to provide a complete administrative dashboard or privileged access to users' advertising data.

## 5. Functional requirements

Status definitions:

| Status | Meaning |
|---|---|
| Completed | Implemented and verified through available tests or manual checks. |
| Partially completed | Core functionality exists, but some requirements or verification remain. |
| Not implemented | Not currently available as an implemented feature. |

### FR-01 — Application authentication

**Status: Completed**

Requirements:

- Provide secure application registration and login.
- Hash passwords before storing them.
- Protect private frontend routes and backend endpoints.
- Provide logout functionality.
- Provide a current-user endpoint.
- Enforce account ownership for private resources.
- Store authentication JWTs in an HttpOnly cookie.
- Avoid exposing authentication tokens in normal login JSON responses.

Implementation:

- Registration and login endpoints.
- bcrypt password hashing.
- JWT-based authentication.
- HttpOnly cookie authentication.
- Authentication middleware.
- Ownership validation.
- Authentication rate limiting.

Google Ads OAuth is a separate authorization flow and is not the same as application authentication.

### FR-02 — Google Ads connection

**Status: Partially completed**

Requirements:

- Use OAuth 2.0 authorization-code flow.
- Implement server-side authorization-code exchange.
- Validate the OAuth state value.
- Request the required Google Ads authorization scope.
- Store refresh tokens securely on the backend.
- Encrypt refresh tokens before database storage.
- Handle authorization and API errors.
- Keep credentials out of frontend responses and logs.

Implemented:

- OAuth start and callback routes.
- Server-side token exchange.
- AES-256-GCM refresh-token encryption.
- Encrypted credential storage.
- Google Ads account discovery.
- Manager and client account handling.

Not currently claimed as completed:

- A standalone user-facing disconnect endpoint and complete credential-revocation workflow.
- Verified production Google Ads access.
- Full production token-revocation and recovery workflows.

### FR-03 — Account selection

**Status: Completed for implemented account-discovery workflows**

Requirements:

- Retrieve advertising accounts available through the authorized Google Ads connection.
- Display account identifiers and descriptive names where available.
- Support manager and client account discovery where permissions allow.
- Associate advertising accounts with application users.
- Prevent unauthorized cross-user account access.

Implementation:

- Google Ads accessible-customer discovery.
- Manager/client account discovery.
- Account selection in the frontend.
- Database ownership relationships.
- Account ownership validation.

The availability of individual accounts depends on the permissions and access level of the connected Google account.

### FR-04 — Campaign data

**Status: Completed**

Requirements:

- Retrieve campaign identifiers and names.
- Retrieve campaign status and advertising channel information where available.
- Retrieve supported campaign performance metrics.
- Normalize provider responses before persistence.
- Distinguish demo data from Google Ads data.
- Preserve internal application identifiers separately from external provider identifiers.

Implementation:

- Campaign listing and detail APIs.
- Google Ads campaign retrieval using GAQL.
- Campaign metric retrieval.
- PostgreSQL persistence using Prisma.
- Internal UUID campaign identifiers.
- External `providerCampaignId` fields.
- `DEMO` and `GOOGLE_ADS` source identification.

Production data availability remains subject to Google Ads API access permissions.

### FR-05 — Analytics

**Status: Completed**

AdsPulse calculates the following metrics:

| Metric | Formula |
|---|---|
| CTR | Clicks / Impressions × 100 |
| Average CPC | Cost / Clicks |
| Conversion Rate | Conversions / Clicks × 100 |
| CPA | Cost / Conversions |
| ROAS | Conversion Value / Cost |

Requirements:

- Avoid division by zero.
- Represent unavailable metrics as `null` rather than misleading zeroes.
- Handle missing source values safely.
- Convert Google Ads `cost_micros` into currency units using 1,000,000 micros per unit.
- Preserve currency information.
- Use appropriate date and reporting-period information.

Implementation:

- Reusable KPI calculation functions.
- Null handling for unavailable values.
- Google Ads cost-micros conversion.
- Currency metadata.
- Automated KPI tests.

**Verification:** Nine frontend tests passed for KPI calculations.

### FR-06 — Dashboard

**Status: Completed**

Requirements:

- Show the selected advertising account.
- Display campaign performance KPIs.
- Visualize performance data.
- Provide campaign exploration.
- Display loading and error states.
- Clearly identify demo data.

Implementation:

- Advertising account selector.
- KPI cards.
- Performance charts.
- Campaign performance views.
- Loading and error handling.
- Responsive dashboard layouts.

### FR-07 — Campaign views

**Status: Completed**

Requirements:

- Display campaign lists.
- Provide campaign search and filtering.
- Show campaign details.
- Display campaign performance information.
- Use the correct internal campaign identifier for application routes and related resources.

Implementation:

- Campaign listing.
- Campaign detail pages.
- Search and filtering.
- Campaign metrics integration.
- Internal UUID-based campaign references.

Advanced server-side pagination and sorting are not claimed as implemented requirements unless separately verified.

### FR-08 — Rule-based insights

**Status: Completed**

Requirements:

- Generate deterministic rule-based insights.
- Explain why an insight was generated.
- Store insight severity and supporting evidence.
- Track the affected reporting period.
- Support review and dismissal.
- Prevent duplicate insights for the same rule and reporting period.
- Never automatically modify live campaigns.

Implemented insight rules include:

| Insight type | Trigger condition |
|---|---|
| `LOW_CTR` | Impressions are at least 100 and CTR is below 2%. |
| `NO_CONVERSIONS` | Clicks are at least 100 and conversions equal zero. |
| `LOW_CONVERSION_RATE` | Conversions are greater than zero, clicks are at least 100, and conversion rate is below 1%. |

Implementation:

- Rule-based insight generation.
- INFO and WARNING severity levels.
- Rule versioning.
- Supporting metric evidence.
- ACTIVE, REVIEWED, and DISMISSED statuses.
- Database uniqueness constraints.
- Automated insight tests.

Insights are informational and do not execute changes in Google Ads.

### FR-09 — Reports

**Status: Completed**

Requirements:

- Generate account-level and campaign-level reports.
- Support CSV and PDF formats.
- Store report metadata.
- Enforce user and account ownership.
- Validate requested date ranges.
- Provide report history and downloads.

Implementation:

- CSV report generation.
- PDF report generation.
- Report metadata in PostgreSQL.
- Report history retrieval.
- Report download endpoint.
- Local backend filesystem storage.

Known limitations:

- Generated files currently use local filesystem storage.
- Persistent cloud object storage is not yet implemented.
- CSV formula-injection protection and advanced PDF formatting remain potential improvements.
- PDF and CSV layouts do not necessarily contain identical columns.

### FR-10 — Synchronization

**Status: Partially completed**

Requirements:

- Retrieve campaign and metric information through the available synchronization workflow.
- Associate synchronization data with the correct account.
- Persist metric records.
- Prevent duplicate daily metric records.
- Maintain synchronization metadata.

Implemented:

- Campaign and metric synchronization functionality.
- Account synchronization metadata.
- `SyncLog` database model and status enum.
- Unique metric constraints.
- Metric persistence.

Remaining considerations:

- Verify complete synchronization status transitions.
- Verify bounded retry and recovery behavior.
- Review concurrent synchronization handling.
- Improve stale-data indicators and operational diagnostics.

Scheduled synchronization and background job orchestration are not claimed as implemented features.

## 6. Non-functional requirements

### Security

**Status: Core controls implemented; production review pending**

- bcrypt password hashing.
- JWT authentication.
- HttpOnly authentication cookies.
- AES-256-GCM OAuth refresh-token encryption.
- Helmet security middleware.
- CORS configuration.
- Authentication rate limiting.
- Request validation.
- Account ownership checks.
- Environment-based secret configuration.

Production HTTPS, cookie configuration, encryption-key rotation, and complete security verification remain deployment considerations.

### Privacy

**Status: Core ownership protections implemented**

- Associate accounts and application resources with users.
- Prevent unauthorized access to another user's records.
- Keep OAuth credentials server-side.
- Avoid exposing refresh tokens to the frontend.

A complete user-facing disconnect and data-deletion workflow remains future work.

### Reliability

**Status: Partially completed**

- Database connectivity verification.
- Health endpoint.
- Centralized error handling.
- Synchronization data model.
- Database uniqueness constraints.

Advanced retry orchestration, structured observability, and complete failure-recovery workflows remain considerations.

### Performance

**Status: Core implementation completed; further optimization possible**

- Use database indexes for common query patterns.
- Use appropriate numeric types for campaign metrics.
- Retrieve only required Google Ads fields.
- Keep frontend and backend responsibilities separated.

Further performance optimization and production load testing remain future work.

### Maintainability

**Status: Core implementation completed**

- TypeScript frontend and backend.
- Modular backend routes, controllers, and services.
- Prisma database schema.
- API documentation.
- Centralized application configuration.
- Automated tests.

### Accessibility

**Status: Basic responsive UI implemented; formal accessibility audit pending**

- Responsive layouts.
- Readable visual hierarchy.
- Standard form controls and navigation.

A complete keyboard-navigation and accessibility audit has not been claimed.

### Usability

**Status: Completed for core workflows**

- Responsive interface.
- Clear account selection.
- Loading and error states.
- Demo data identification.
- Campaign and report workflows.

### Observability

**Status: Partially completed**

- Health endpoint.
- Database connection verification.
- Sync-related database model.
- Centralized error handling.

Advanced structured logging, request-ID tracing, and production monitoring remain future considerations.

## 7. Data-source modes

### Demo mode

**Status: Completed**

Requirements:

- Provide sample advertising accounts and campaigns.
- Clearly label demo records.
- Keep demo data separate from connected Google Ads data.
- Allow users to explore the application without production Google Ads access.

Implementation:

- Seeded demo user.
- Demo advertising account.
- Sample campaigns.
- Daily demo metrics.
- Demo source identification.

Demo metrics are synthetic and must never be represented as actual Google Ads performance.

### Connected mode

**Status: Integration implemented; production verification pending**

Requirements:

- Use authorized Google Ads API connections.
- Discover accessible accounts.
- Retrieve campaigns and supported metrics.
- Store normalized records.
- Preserve data-source and currency information.

Implementation:

- OAuth authorization.
- Google Ads account discovery.
- Campaign and metric retrieval.
- Google Ads data-source identification.
- Database persistence.

Production live-data access has not been claimed as verified.

## 8. MVP acceptance criteria

| Acceptance criterion | Current status |
|---|---|
| A user can register, sign in, and access their own application records. | Completed |
| Demo mode works without production Google Ads credentials. | Completed |
| Demo data is clearly labelled. | Completed |
| Campaigns and metrics can be explored through the application. | Completed |
| KPI calculations handle zero denominators and missing values. | Completed |
| Backend APIs validate requests and enforce ownership. | Completed |
| CSV report generation and downloads work. | Completed |
| PDF report generation and downloads work. | Completed |
| Insight generation and review workflows work. | Completed |
| Google Ads OAuth and provider integration are implemented. | Completed, production verification pending |
| Synchronization reliability and recovery are fully verified. | Partially completed |
| Secrets are excluded from frontend responses and source control. | Core controls implemented |
| Automated tests cover critical calculations and backend workflows. | Completed for current test scope |
| Complete automated end-to-end testing exists. | Not implemented |
| Production deployment is available and verified. | Pending |
| Documentation describes implementation and known limitations. | In progress |

### Automated testing evidence

- Frontend: 1 test file, 9 tests passed.
- Backend: 5 test files, 35 tests passed.
- Total: 6 test files and 44 passing tests.

Manual browser verification was also performed for core application workflows. This does not mean every case in the separate testing plan has been marked as passed.

## 9. Risks and assumptions

### Google Ads access

- Google Ads API access depends on developer-token access levels and account permissions.
- Test accounts do not provide ordinary live-serving campaign performance.
- Production access must be verified separately.
- API fields, quotas, and policies can change.

### OAuth and credential security

- OAuth credentials must remain server-side.
- Refresh tokens must be encrypted before database storage.
- Encryption keys must remain outside source control.
- Key rotation and production secret management require careful handling.

### Demo data

- Demo data is synthetic.
- Demo and Google Ads records must remain distinguishable.
- Test-account information must not be confused with production customer information.

### Deployment and storage

- The backend currently stores generated report files on its local filesystem.
- Ephemeral deployment storage requires a persistent storage solution.
- Production environment variables and OAuth redirect URIs must be configured separately.

### Technology assumptions

- Frontend: React, TypeScript, Vite, Tailwind CSS.
- Backend: Node.js, Express, TypeScript.
- Database: PostgreSQL.
- ORM: Prisma 7.
- External integration: Google Ads REST API and GAQL.
- Authentication: JWT and bcrypt.
- Testing: Vitest, React Testing Library, and Supertest.

## 10. Release priorities

| Priority | Features | Status |
|---|---|---|
| Must | Authentication, demo mode, campaign data, KPI engine, dashboard, insights, CSV/PDF reports, core tests, documentation | Core MVP implemented |
| Should | Google Ads OAuth/API integration, account discovery, manual synchronization, explainable insights | Implemented with production verification and reliability limitations |
| Could | Scheduled reports, persistent cloud report storage, advanced comparisons, additional advertising platforms | Future work |

## 11. Deployment status

The intended deployment architecture is:

- Frontend: Vercel.
- Backend: Google Cloud Run.
- Database: Managed PostgreSQL.
- Report files: Persistent cloud object storage.

Deployment and production configuration are not yet claimed as completed.

## 12. Project success criteria

AdsPulse is successful when a reviewer can:

1. Understand the advertising analytics problem and product boundaries.
2. Run the application using documented instructions.
3. Explore clearly labelled demo data.
4. Inspect campaign performance and KPI calculations.
5. Understand the reasoning behind generated insights.
6. Verify application authentication and ownership protections.
7. Understand how Google Ads OAuth and API integration work.
8. Distinguish test-account integration from production live-data access.
9. Generate and download campaign reports.
10. Review automated tests, architecture, database design, and known limitations.