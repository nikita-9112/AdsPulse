# AdsPulse --- Requirements Specification

**Version:** 1.0\
**Status:** Initial project specification\
**Product:** Advertising Campaign Analytics & Optimization Platform

## 1. Purpose

AdsPulse is a web application that helps an authorized advertiser
understand Google Ads campaign performance in one place. It will
retrieve campaign data (after approved Google Ads API access), calculate
useful performance indicators, display trends, and generate explainable,
rule-based observations.

AdsPulse is an analytics and reporting companion. It is **not** a
replacement for Google Ads and will not automatically change, pause, or
create live campaigns.

## 2. Goals

1.  Connect a user's Google account and separately authorize access to
    Google Ads data.
2.  Display ad accounts and campaigns the user is authorized to access.
3.  Present campaign performance through clear KPI cards, tables, and
    charts.
4.  Calculate metrics consistently and handle missing/zero values
    safely.
5.  Provide transparent, rule-based insights with the reason behind each
    insight.
6.  Allow users to filter data and export reports.
7.  Provide reliable synchronization, useful error messages, and secure
    credential handling.
8.  Demonstrate practical skills in TypeScript, REST APIs, OAuth 2.0,
    SQL, testing, and cloud deployment.

## 3. Out of scope for the initial release

-   Automatically editing bids, budgets, targeting, or campaign status.
-   Creating or launching campaigns.
-   AI-generated recommendations that cannot be explained or verified.
-   Supporting every advertising platform.
-   Guaranteed access to production Google Ads data before API access is
    approved.
-   Billing, invoicing, or payment processing.

## 4. Users and roles

### Advertiser

-   Signs in.
-   Connects an eligible Google Ads account.
-   Views authorized accounts, campaigns, metrics, and reports.
-   Starts or reviews synchronization.
-   Exports reports.

### Application administrator (future / limited MVP)

-   Reviews service health and operational logs.
-   Does not gain access to a user's advertising data merely by being an
    administrator.
-   Uses least-privilege operational access.

## 5. Functional requirements

### FR-01 --- Authentication

-   Provide secure application sign-in.
-   Support Google Sign-In only as an identity/sign-in option if
    implemented.
-   Keep Google Sign-In distinct from Google Ads OAuth authorization.
-   Protect private routes and API endpoints.
-   Provide sign-out and session/token expiry handling.

### FR-02 --- Google Ads connection

-   Explain the permissions requested before redirecting the user.
-   Use OAuth 2.0 authorization-code flow with a validated `state`
    value.
-   Request only the scopes required for the product.
-   Store refresh tokens securely on the server; never expose them to
    the browser.
-   Show connection status and allow disconnection.
-   Handle revoked consent, expired access tokens, and missing
    permissions gracefully.

### FR-03 --- Account selection

-   Retrieve only accounts available to the authorized user.
-   Display account/customer identifiers and descriptive names where
    available.
-   Support manager-account relationships where the API response and
    access level permit.
-   Never allow a user to query an account they are not authorized to
    access.

### FR-04 --- Campaign data

-   Retrieve campaign identity, status, channel/type where available,
    and supported metrics.
-   Support date-range filtering.
-   Normalize API responses before persistence or display.
-   Record data source and synchronization time.
-   Distinguish live API data from demo/sample data.

### FR-05 --- Analytics

Calculate supported metrics: - CTR = clicks / impressions × 100 -
Average CPC = cost / clicks - Conversion rate = conversions / clicks ×
100 - CPA = cost / conversions - ROAS = conversion value / cost

For every formula: - Avoid division by zero. - Represent unavailable
metrics as `null`/"---", not misleading zeroes. - Respect account
currency and reporting timezone. - Convert Google Ads `cost_micros` to
currency units using 1,000,000 micros per unit. - Document metric
definitions and attribution caveats.

### FR-06 --- Dashboard

-   Show account and selected date range.
-   Show KPI cards.
-   Show trends over time.
-   Provide loading, empty, error, and stale-data states.
-   Label demo data clearly.

### FR-07 --- Campaign views

-   List campaigns with search, sorting, filters, and pagination.
-   Show campaign detail and date-range metrics.
-   Make unsupported or unavailable fields explicit.

### FR-08 --- Insights

-   Generate deterministic, rule-based observations.
-   Include the metric, threshold/rule, affected period, and reason.
-   Avoid presenting correlation as causation.
-   Do not automatically modify live campaigns.
-   Allow users to dismiss or mark an insight as reviewed only if that
    workflow is implemented.

### FR-09 --- Reports

-   Generate account-level and campaign-level reports.
-   Support CSV first; PDF may follow.
-   Include date range, currency, generation time, and data freshness.
-   Ensure exported values match the UI and API calculations.

### FR-10 --- Synchronization

-   Provide a manual sync action in the MVP.
-   Record start/end time, status, account, and safe error summary.
-   Prevent duplicate concurrent syncs for the same account where
    practical.
-   Make retries safe and bounded.
-   Do not silently overwrite newer data with older results.

## 6. Non-functional requirements

-   **Security:** HTTPS in deployment, secure OAuth state validation,
    server-side secrets, least privilege, input validation, ownership
    checks.
-   **Privacy:** collect only necessary data; provide
    disconnect/data-deletion behavior according to the implemented
    policy.
-   **Reliability:** bounded retries, useful logs, clear sync status,
    health endpoint.
-   **Performance:** paginate lists; query only required fields; index
    common filters.
-   **Maintainability:** TypeScript, modular services, documented API
    contracts, migrations.
-   **Accessibility:** semantic HTML, keyboard-friendly controls,
    readable contrast and labels.
-   **Usability:** responsive layout and understandable error/empty
    states.
-   **Observability:** request IDs, structured logs, sync records, and
    service health checks.

## 7. Data-source modes

### Demo mode

-   Uses clearly labelled seeded/sample data.
-   Must never imply sample metrics came from a real Google Ads account.
-   Useful while API access or OAuth setup is pending.

### Connected mode

-   Uses data retrieved through an authorized Google Ads API connection.
-   Shows account identity, data source, last successful sync, currency,
    and timezone where available.
-   Handles API access-level and quota restrictions.

## 8. MVP acceptance criteria

The MVP is acceptable when: 1. A user can sign in and access only their
own application records. 2. Demo mode is clearly labelled and works
without Google Ads API credentials. 3. Campaigns and metrics render with
date filters and useful empty/error states. 4. KPI calculations pass
unit tests, including zero denominators and missing values. 5. API
endpoints validate inputs and enforce ownership. 6. CSV export matches
the displayed data. 7. Sync status and errors are visible. 8. Secrets
are not committed or sent to the frontend. 9. Setup, environment
variables, architecture, and known limitations are documented. 10.
Automated tests cover critical calculations, authorization, and API
behavior.

## 9. Risks and assumptions

-   Google Ads API access requires Google approval and a developer
    token; access levels and capabilities can restrict use.
-   Test accounts do not provide ordinary live-serving campaign
    performance. Demo data must remain separate from test-account or
    production data.
-   API fields, reporting rules, quotas, and policy requirements can
    change; verify against current official Google Ads API documentation
    during implementation.
-   The initial backend is planned in Node.js/TypeScript. Use the REST
    interface unless a supported client library is deliberately selected
    and evaluated.

## 10. Release priorities

-   **Must:** secure app foundation, demo mode, campaign data model, KPI
    engine, dashboard, campaign list, CSV export, tests, documentation.
-   **Should:** Google Ads OAuth/API connection, manual sync,
    explainable insights, campaign detail.
-   **Could:** scheduled reports, PDF export, advanced comparisons,
    multiple ad platforms.
