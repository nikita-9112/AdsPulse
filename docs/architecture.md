# AdsPulse --- Architecture

**Version:** 1.0\
**Architecture style:** Modular monolith for the MVP

## 1. Overview

AdsPulse uses a React frontend, a Node.js/Express TypeScript backend,
and PostgreSQL. The backend owns authentication, authorization, Google
Ads API communication, data normalization, analytics, and report
generation.

``` text
Browser
  |
  | HTTPS / JSON REST
  v
React + TypeScript frontend
  |
  v
Node.js + Express API
  |---- Authentication / Authorization
  |---- Google Ads OAuth service
  |---- Google Ads API adapter
  |---- Campaign / Analytics services
  |---- Insights / Reports services
  |---- Sync orchestration
  |
  +--------------------> Google OAuth / Google Ads API
  |
  v
PostgreSQL
```

## 2. Technology choices

  -----------------------------------------------------------------------
  Layer                   Planned technology      Purpose
  ----------------------- ----------------------- -----------------------
  Frontend                React, TypeScript, Vite User interface

  Styling                 Tailwind CSS            Responsive design
                                                  system

  Routing                 React Router            Client-side navigation

  Charts                  Recharts                KPI and trend
                                                  visualization

  HTTP                    Axios or Fetch          API communication

  Backend                 Node.js, Express,       REST API and business
                          TypeScript              logic

  Database                PostgreSQL              Persistent relational
                                                  data

  ORM                     Prisma                  Schema, migrations,
                                                  typed queries

  Authentication          Secure session or       App user authentication
                          short-lived JWT         
                          strategy                

  Ads authorization       Google OAuth 2.0        Consent for Google Ads
                                                  data

  Testing                 Vitest, Supertest,      Quality assurance
                          React Testing Library;  
                          Playwright later        

  Deployment              Vercel + Cloud Run +    Hosting
                          managed PostgreSQL      
  -----------------------------------------------------------------------

Technology choices may be revised before implementation, but changes
must be recorded.

## 3. Architectural principles

1.  Keep the MVP a modular monolith; do not introduce microservices
    prematurely.
2.  The browser never receives Google Ads refresh tokens or developer
    tokens.
3.  The frontend talks only to the AdsPulse backend for private
    application data.
4.  Keep Google Ads API-specific logic behind an adapter.
5.  Separate raw provider responses from normalized application models.
6.  Keep analytics calculations in a shared backend domain/service
    layer.
7.  Make demo data an explicit provider, not a disguised production API
    response.
8.  Every account-scoped query must verify ownership/authorization.
9.  Treat external API calls as unreliable: timeout, validate, log
    safely, and retry selectively.

## 4. Suggested repository structure

``` text
adspulse/
├── client/
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   ├── features/
│   │   │   ├── auth/
│   │   │   ├── dashboard/
│   │   │   ├── accounts/
│   │   │   ├── campaigns/
│   │   │   ├── insights/
│   │   │   └── reports/
│   │   ├── hooks/
│   │   ├── lib/
│   │   ├── services/
│   │   ├── types/
│   │   └── main.tsx
│   └── package.json
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── middleware/
│   │   ├── modules/
│   │   │   ├── auth/
│   │   │   ├── ads-oauth/
│   │   │   ├── accounts/
│   │   │   ├── campaigns/
│   │   │   ├── analytics/
│   │   │   ├── insights/
│   │   │   ├── reports/
│   │   │   └── sync/
│   │   ├── providers/
│   │   │   ├── google-ads/
│   │   │   └── demo/
│   │   ├── database/
│   │   ├── utils/
│   │   └── app.ts
│   └── package.json
├── docs/
├── .gitignore
├── README.md
└── package.json
```

## 5. Request lifecycle

1.  Browser sends HTTPS request with application session/authorization.
2.  Express middleware validates authentication.
3.  Route validates path, query, and body.
4.  Service verifies that the requested account belongs to or is
    accessible by the user.
5.  Repository loads/stores application data.
6.  If provider data is needed, provider adapter calls Google Ads API or
    demo provider.
7.  Service normalizes values and applies business rules.
8.  API returns a consistent response shape.
9.  Frontend renders loading, success, empty, stale, or error state.

## 6. Authentication and authorization boundaries

There are two separate concepts:

### Application authentication

Proves who is using AdsPulse. It can use email/password or Google
Sign-In. The application session is managed by AdsPulse.

### Google Ads authorization

Grants AdsPulse permission to access Google Ads data. Use the
appropriate Google OAuth scope and authorization-code flow. Google
Sign-In alone does not grant Google Ads API access.

Backend responsibilities: - Generate and validate OAuth `state`. -
Exchange authorization code on the server. - Store refresh token
encrypted at rest. - Refresh access tokens server-side. - Never log
tokens or authorization codes. - Verify the user/account relationship on
every account-scoped request. - Support disconnect/revocation handling.

## 7. Google Ads provider adapter

Define a provider boundary such as: - `listAccessibleAccounts(userId)` -
`listCampaigns(accountId, dateRange)` -
`getCampaignMetrics(accountId, campaignId, dateRange)` -
`syncAccount(accountId, dateRange)`

Implementations: - `GoogleAdsProvider`: calls Google Ads API using GAQL
and maps provider responses. - `DemoAdsProvider`: returns deterministic
seeded data with explicit `source = "demo"`.

Do not let UI components or generic business services depend directly on
raw Google Ads response shapes.

## 8. Data flow and synchronization

1.  User selects an authorized account and date range.
2.  Backend creates a sync log.
3.  Sync service requests only required fields from Google Ads.
4.  Adapter validates and normalizes the response.
5.  Database upserts records using stable provider identifiers and date
    dimensions.
6.  Sync log is marked success or failure with a safe summary.
7.  Dashboard reads normalized database records.
8.  UI displays the last successful sync timestamp and source.

Retries: - Retry transient network errors, rate limits, and eligible
server errors with bounded exponential backoff. - Do not retry invalid
queries, permission failures, or malformed requests blindly. - Use
idempotent upserts and avoid duplicate metric rows.

## 9. API and error conventions

Use JSON responses. Example success:

``` json
{
  "data": {},
  "meta": {
    "requestId": "request-id"
  }
}
```

Example error:

``` json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "The date range is invalid.",
    "requestId": "request-id"
  }
}
```

Never return stack traces, secrets, provider tokens, or internal
database details to clients.

## 10. Deployment topology

-   Frontend: Vercel or equivalent static/frontend hosting.
-   Backend: Google Cloud Run or equivalent managed container service.
-   Database: managed PostgreSQL.
-   Secrets: hosting secret manager/environment configuration, not
    source control.
-   Logging: structured application logs with sensitive values redacted.
-   OAuth: register exact production and local redirect URIs.
-   Enforce HTTPS in production and configure CORS to trusted frontend
    origins.

## 11. Architecture decisions to record

Create an ADR (Architecture Decision Record) when deciding: - Session vs
JWT strategy. - Whether Google Sign-In is included in MVP. - ORM and
migration strategy. - Data retention and deletion behavior. - Sync
scheduling approach. - Deployment provider. - Whether/when to add a
background queue.

## 12. Known constraints

Google Ads API developer-token approval, access level, account
permissions, quotas, and current API requirements can affect
integration. Build and test demo mode first. Verify current official
documentation before implementing provider-specific requests.
