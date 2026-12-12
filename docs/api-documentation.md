# AdsPulse --- API Documentation

**Version:** 1.0\
**Base path:** `/api/v1`\
**Format:** JSON over HTTPS

This is the planned application API contract. Endpoint behavior and
schemas must be implemented and tested; this document does not imply
that endpoints already exist.

## 1. Conventions

### Authentication

Private endpoints require a valid AdsPulse application session or bearer
token, depending on the chosen auth implementation. Google Ads OAuth
tokens are never sent by the browser.

### Success response

``` json
{
  "data": {},
  "meta": {
    "requestId": "req_123"
  }
}
```

### Error response

``` json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "The date range is invalid.",
    "requestId": "req_123"
  }
}
```

### Common status codes

-   `200` successful read/update
-   `201` resource created
-   `202` accepted asynchronous operation
-   `204` successful operation with no response body
-   `400` invalid request
-   `401` unauthenticated
-   `403` authenticated but not authorized
-   `404` resource not found
-   `409` conflict, duplicate, or operation already running
-   `422` semantically invalid request
-   `429` rate limit
-   `500` unexpected server error
-   `502`/`503` upstream provider unavailable

## 2. Authentication endpoints

  ------------------------------------------------------------------------
  Method            Endpoint           Purpose           Auth
  ----------------- ------------------ ----------------- -----------------
  POST              `/auth/register`   Register local    Public
                                       account, if       
                                       enabled           

  POST              `/auth/login`      Sign in           Public

  POST              `/auth/logout`     End application   Required
                                       session           

  GET               `/auth/me`         Current user      Required
                                       profile           
  ------------------------------------------------------------------------

Example `POST /auth/login` body:

``` json
{
  "email": "user@example.com",
  "password": "example-password"
}
```

Do not use this example password in a real account. Production
authentication must use secure cookie/session settings or a carefully
implemented token strategy.

## 3. Google Ads connection endpoints

  -------------------------------------------------------------------------------
  Method            Endpoint                Purpose             Auth
  ----------------- ----------------------- ------------------- -----------------
  GET               `/ads/oauth/start`      Start Google Ads    Required
                                            OAuth flow          

  GET               `/ads/oauth/callback`   Handle provider     OAuth state + app
                                            redirect            context

  GET               `/ads/connection`       Read connection     Required
                                            status              

  DELETE            `/ads/connection`       Disconnect/revoke   Required
                                            stored connection   
  -------------------------------------------------------------------------------

OAuth start must generate a cryptographically secure `state` bound to
the initiating user/session. Callback must validate it, verify errors,
exchange the code server-side, and store credentials securely.

## 4. Account endpoints

  Method   Endpoint                       Purpose
  -------- ------------------------------ ------------------------------------------
  GET      `/accounts`                    List user's connected/available accounts
  GET      `/accounts/:accountId`         Get account details
  POST     `/accounts/:accountId/sync`    Start manual sync
  GET      `/accounts/:accountId/syncs`   List sync history

Example sync response (`202`):

``` json
{
  "data": {
    "syncId": "sync_uuid",
    "status": "queued"
  },
  "meta": {
    "requestId": "req_123"
  }
}
```

## 5. Campaign endpoints

  ------------------------------------------------------------------------------------------------------
  Method                  Endpoint                                               Purpose
  ----------------------- ------------------------------------------------------ -----------------------
  GET                     `/accounts/:accountId/campaigns`                       List campaigns

  GET                     `/accounts/:accountId/campaigns/:campaignId`           Campaign details

  GET                     `/accounts/:accountId/campaigns/:campaignId/metrics`   Campaign metrics for
                                                                                 date range
  ------------------------------------------------------------------------------------------------------

Supported list query parameters: - `page` --- one-based page number,
default `1` - `pageSize` --- bounded page size, default e.g. `20` -
`search` --- campaign name search - `status` --- supported campaign
status filter - `sortBy` --- allowlisted sort field - `sortOrder` ---
`asc` or `desc` - `dateFrom`, `dateTo` --- ISO `YYYY-MM-DD` where
applicable

Example:

`GET /api/v1/accounts/{accountId}/campaigns?page=1&pageSize=20&status=ENABLED`

Example response:

``` json
{
  "data": [
    {
      "id": "campaign_uuid",
      "providerCampaignId": "123456789",
      "name": "Spring Campaign",
      "status": "ENABLED",
      "source": "demo"
    }
  ],
  "meta": {
    "page": 1,
    "pageSize": 20,
    "total": 1,
    "requestId": "req_123"
  }
}
```

## 6. Analytics endpoints

  Method   Endpoint                                     Purpose
  -------- -------------------------------------------- ---------------------
  GET      `/accounts/:accountId/analytics/summary`     Account KPI summary
  GET      `/accounts/:accountId/analytics/trends`      Time-series data
  GET      `/accounts/:accountId/analytics/breakdown`   Grouped metrics

Common parameters: `dateFrom`, `dateTo`, optional `campaignId`, and
optional supported grouping.

Analytics responses must include: - date range, - currency code when
applicable, - data source (`demo` or `google_ads`), - last successful
sync or freshness metadata, - metric values and clear null/unavailable
semantics.

Example summary:

``` json
{
  "data": {
    "impressions": 12000,
    "clicks": 420,
    "cost": 84.5,
    "currencyCode": "USD",
    "ctr": 3.5,
    "averageCpc": 0.2012,
    "conversions": 18,
    "conversionRate": 4.2857,
    "costPerAcquisition": 4.6944,
    "conversionValue": 210,
    "roas": 2.4852
  },
  "meta": {
    "source": "demo",
    "dateFrom": "2026-01-01",
    "dateTo": "2026-01-30",
    "requestId": "req_123"
  }
}
```

Values are illustrative only. Currency and rounding rules must be
explicit in the implemented API.

## 7. Insights endpoints

  Method   Endpoint                          Purpose
  -------- --------------------------------- -------------------------------------
  GET      `/accounts/:accountId/insights`   List generated insights
  PATCH    `/insights/:insightId`            Mark reviewed/dismissed, if enabled

An insight should include `title`, `explanation`, `severity`,
`periodFrom`, `periodTo`, `ruleVersion`, and structured evidence.
Insights must be explainable and must not trigger live campaign changes.

## 8. Report endpoints

  Method   Endpoint                         Purpose
  -------- -------------------------------- ----------------------------
  POST     `/accounts/:accountId/reports`   Generate report
  GET      `/reports/:reportId`             Report status/details
  GET      `/reports/:reportId/download`    Authorized report download

Example request:

``` json
{
  "reportType": "account",
  "format": "csv",
  "dateFrom": "2026-01-01",
  "dateTo": "2026-01-30"
}
```

Validate account ownership, date order, allowed format, and report size.
Private report files must not be exposed through guessable public URLs.

## 9. Health endpoint

  Method   Endpoint    Purpose
  -------- ----------- ----------------------
  GET      `/health`   Basic service health

Do not expose secrets, database credentials, or sensitive infrastructure
details in health responses.

## 10. Validation and security requirements

-   Validate every path parameter, query parameter, and request body.
-   Use allowlists for sorting/grouping fields; never interpolate user
    input into SQL/GAQL.
-   Enforce ownership checks for every account, campaign, insight, sync,
    and report.
-   Apply rate limits to authentication, OAuth initiation, report
    generation, and expensive provider operations.
-   Use request IDs and structured logs.
-   Redact credentials, authorization codes, personal data, and
    sensitive provider payloads.
-   Return safe error messages; keep stack traces server-side.
-   Use pagination and bounded date ranges.
-   Handle provider rate limits and transient errors without
    uncontrolled retries.

## 11. Google Ads API is not this REST API

The endpoints above are AdsPulse's own backend contract. Google Ads API
requests are a separate upstream integration. GAQL is Google Ads Query
Language, not SQL. Provider query fields, API versions, developer-token
access, and quotas must be verified against current official Google Ads
API documentation during implementation.
