# AdsPulse — API Documentation

**Version:** 1.0  
**Status:** Implemented  
**Base path:** `/api`  
**Format:** JSON over HTTPS

This document describes the currently implemented AdsPulse backend REST API. It reflects the application's existing routes, authentication behavior, request validation, and response structure.

## 1. API conventions

### Base URL

Local development:

`http://localhost:5000/api`

Production: Use the deployed backend URL followed by `/api`.

### Authentication

Private endpoints require an authenticated AdsPulse user.

- Authentication uses a JWT stored in the `adspulse.token` HttpOnly cookie.
- The frontend sends requests with credentials enabled.
- Bearer token authentication is also supported for backward compatibility.
- Google Ads OAuth credentials are handled by the backend and are not exposed to the browser.
- Users can access only their own authorized ad accounts and associated resources.

### Response structure

Responses use a JSON structure based on the individual controller.

Successful responses commonly contain:

```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {}
}
```

Some successful responses omit `message` or return additional fields inside `data`.

Error responses commonly contain:

```json
{
  "success": false,
  "message": "A descriptive error message"
}
```

The API does not currently use a universal `meta.requestId` response envelope.

### Common HTTP status codes

| Status | Meaning |
|---|---|
| `200` | Successful request |
| `201` | Resource created, where applicable |
| `400` | Invalid input or request |
| `401` | Authentication required or invalid |
| `403` | Forbidden, where applicable |
| `404` | Resource not found |
| `500` | Internal server error |

Exact status codes depend on the endpoint and its validation logic.

## 2. Authentication endpoints

Base route: `/api/users`

| Method | Endpoint | Purpose | Authentication |
|---|---|---|---|
| POST | `/api/users` | Register a new user | Public |
| POST | `/api/users/login` | Log in | Public |
| GET | `/api/users/me` | Retrieve the logged-in user's profile | Required |
| POST | `/api/users/logout` | Log out | Required |

### Registration

`POST /api/users`

Creates a local AdsPulse user account. Request validation is performed using the user registration schema.

### Login

`POST /api/users/login`

Example request:

```json
{
  "email": "user@example.com",
  "password": "your-password"
}
```

On successful login, the server sets the authentication JWT in an HttpOnly cookie. The response returns user information; the JWT is not returned in the JSON response.

### Current user

`GET /api/users/me`

Returns the authenticated user's profile.

### Logout

`POST /api/users/logout`

Logs out the authenticated user and clears the authentication cookie.

## 3. Google Ads OAuth and account endpoints

Base route: `/api/google-ads`

| Method | Endpoint | Purpose | Authentication |
|---|---|---|---|
| POST | `/api/google-ads/oauth/start` | Start Google Ads OAuth authorization | Required |
| GET | `/api/google-ads/oauth/callback` | Handle Google's OAuth callback | OAuth flow |
| GET | `/api/google-ads/customers` | Retrieve accessible Google Ads customers | Required |
| GET | `/api/google-ads/manager/clients` | Retrieve client accounts under a manager account | Required |
| GET | `/api/google-ads/accounts` | Retrieve saved Google Ads accounts | Required |

### OAuth flow

1. An authenticated user initiates the OAuth flow.
2. AdsPulse generates the Google authorization URL.
3. The user authorizes the requested Google Ads access.
4. Google redirects to the backend callback endpoint.
5. The backend handles the authorization response and securely stores the refresh token in encrypted form.
6. The user can retrieve accessible accounts through the account endpoints.

OAuth refresh tokens are protected using AES-256-GCM encryption.

Google Ads API operations are implemented as read-only integrations. AdsPulse does not modify live Google Ads campaigns.

## 4. Campaign endpoints

| Method | Endpoint | Purpose | Authentication |
|---|---|---|---|
| GET | `/api/accounts/:accountId/campaigns` | Retrieve campaigns for an ad account | Required |
| GET | `/api/accounts/:accountId/campaigns/:campaignId` | Retrieve campaign details and recent metrics | Required |

### Campaign list

`GET /api/accounts/:accountId/campaigns`

Returns campaign information for the selected Google Ads or demo account.

Example response structure:

```json
{
  "success": true,
  "data": {
    "accountId": "account-uuid",
    "customerId": "1234567890",
    "totalCampaigns": 1,
    "campaigns": [
      {
        "id": "campaign-uuid",
        "providerCampaignId": "123456789",
        "name": "Example Campaign",
        "status": "ENABLED",
        "advertisingChannelType": "SEARCH",
        "startDate": null,
        "endDate": null
      }
    ]
  }
}
```

**Important ID distinction:**

- `id` is the internal AdsPulse campaign UUID.
- `providerCampaignId` is the campaign identifier assigned by the external provider.

The internal UUID is used for AdsPulse routes and database relationships.

### Campaign details

`GET /api/accounts/:accountId/campaigns/:campaignId`

Returns campaign information and up to 30 recent metric records.

The response includes campaign information, account currency, and available daily metrics.

## 5. Campaign metrics endpoints

| Method | Endpoint | Purpose | Authentication |
|---|---|---|---|
| POST | `/api/accounts/:accountId/metrics/sync` | Synchronize Google Ads campaign metrics | Required |
| GET | `/api/accounts/:accountId/metrics` | Retrieve stored campaign metrics | Required |

### Synchronize metrics

`POST /api/accounts/:accountId/metrics/sync`

Fetches campaign performance metrics from Google Ads and stores the returned daily records in the database.

The response includes the account ID, total records fetched, and total records saved.

Demo account metrics are already available through seeded data, so external synchronization is not required for demo accounts.

### Retrieve metrics

`GET /api/accounts/:accountId/metrics`

Returns stored daily metrics for the selected account, covering the most recent 30-day period.

The response includes campaign identifiers, campaign names, dates, impressions, clicks, cost, conversions, and related metric information where available.

## 6. Campaign insights endpoints

| Method | Endpoint | Purpose | Authentication |
|---|---|---|---|
| POST | `/api/accounts/:accountId/campaigns/:campaignId/insights/generate` | Generate campaign insights | Required |
| GET | `/api/accounts/:accountId/campaigns/:campaignId/insights` | Retrieve campaign insights | Required |
| PATCH | `/api/accounts/:accountId/campaigns/:campaignId/insights/:insightId/status` | Update insight status | Required |

### Generate insights

`POST /api/accounts/:accountId/campaigns/:campaignId/insights/generate`

Analyzes stored campaign metrics and generates rule-based insights.

The current rules include:

- `LOW_CTR`: Detects a low click-through rate when the campaign has sufficient impressions.
- `NO_CONVERSIONS`: Detects campaigns with sufficient clicks but no recorded conversions.
- `LOW_CONVERSION_RATE`: Detects a low conversion rate when sufficient click and conversion data is available.

Insights include severity, title, explanation, structured evidence, period information, and rule version.

### Retrieve insights

`GET /api/accounts/:accountId/campaigns/:campaignId/insights`

Returns generated insights for the selected campaign.

### Update insight status

`PATCH /api/accounts/:accountId/campaigns/:campaignId/insights/:insightId/status`

Example request:

```json
{
  "status": "REVIEWED"
}
```

Supported statuses:

- `REVIEWED`
- `DISMISSED`

Insight status updates are validated using a Zod schema.

**Important:** Insights are recommendations for analysis. They do not automatically modify, pause, or optimize live campaigns.

## 7. Report endpoints

| Method | Endpoint | Purpose | Authentication |
|---|---|---|---|
| POST | `/api/accounts/:accountId/reports` | Generate an account or campaign report | Required |
| GET | `/api/accounts/:accountId/reports` | Retrieve report history for an account | Required |
| GET | `/api/accounts/:accountId/reports/:reportId/download` | Download a generated report | Required |

### Generate report

`POST /api/accounts/:accountId/reports`

Example account report request:

```json
{
  "reportType": "ACCOUNT",
  "format": "CSV",
  "dateFrom": "2026-12-01",
  "dateTo": "2026-12-15"
}
```

Example campaign report request:

```json
{
  "reportType": "CAMPAIGN",
  "format": "PDF",
  "dateFrom": "2026-12-01",
  "dateTo": "2026-12-15",
  "campaignId": "campaign-uuid"
}
```

Supported values:

- `reportType`: `ACCOUNT`, `CAMPAIGN`
- `format`: `CSV`, `PDF`
- `dateFrom` and `dateTo`: `YYYY-MM-DD`
- `campaignId`: Required for campaign reports and must be an internal AdsPulse campaign UUID.

The backend validates the account, campaign ownership, report format, date format, and date range. A report can only be generated when matching campaign metrics are available.

### Report history

`GET /api/accounts/:accountId/reports`

Returns generated report records belonging to the authenticated user and selected account.

### Download report

`GET /api/accounts/:accountId/reports/:reportId/download`

Downloads the requested generated report after checking access to the associated account and report.

### Report formats

- CSV reports contain daily campaign performance data and calculated KPIs.
- PDF reports provide a formatted performance summary.

Generated reports are currently stored using the backend's local report storage directory, with report metadata stored in the database.

For production deployment on ephemeral infrastructure, persistent object storage should be configured.

## 8. Health endpoint

| Method | Endpoint | Purpose | Authentication |
|---|---|---|---|
| GET | `/api/health` | Check whether the API service is responding | Public |

Example response:

```json
{
  "success": true,
  "message": "AdsPulse API is running!"
}
```

This endpoint provides a basic service health response. It does not expose database credentials, tokens, or other sensitive configuration.

## 9. Validation and security

The implemented backend includes the following security and validation measures:

- JWT-based authentication using an HttpOnly cookie.
- Password hashing using bcrypt.
- Request validation using Zod for supported validated routes.
- Authentication rate limiting on registration, login, and Google Ads OAuth initiation.
- Helmet security headers.
- CORS configuration with credentials support.
- JSON request body size limit.
- Account ownership checks before accessing account-specific resources.
- Campaign and report access scoped to the authenticated user's account.
- AES-256-GCM encryption for stored Google Ads OAuth refresh tokens.
- Safe error responses that avoid returning sensitive implementation details.
- Internal AdsPulse campaign UUIDs for application-level resource relationships.

Google Ads API requests are made by the backend. Google Ads refresh tokens and encryption keys must never be exposed in frontend code, public repositories, or logs.

## 10. Google Ads API integration

AdsPulse's `/api` endpoints are its own backend REST API. They are separate from the external Google Ads API.

The backend communicates with Google Ads through its REST API integration and uses GAQL (Google Ads Query Language) to retrieve supported account, campaign, and performance data.

The integration currently focuses on read-only operations.

Google Ads API credentials, developer-token access, OAuth configuration, quotas, and supported API fields are managed separately from the AdsPulse application API.

## 11. Implementation scope

The following capabilities are currently outside the implemented API scope:

- Automatic campaign creation, editing, pausing, or optimization.
- Generic account synchronization job queues and sync-history endpoints.
- Separate analytics summary, trends, and breakdown endpoints.
- A standalone Google Ads connection deletion endpoint.
- Generic report status polling endpoints.

The frontend dashboard and reporting workflows use the implemented campaign, metrics, insights, and report endpoints.

