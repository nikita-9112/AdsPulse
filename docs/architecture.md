# AdsPulse — System Architecture

**Version:** 1.0  
**Status:** Implemented MVP architecture  
**Architecture style:** Modular monolith

## 1. Overview

AdsPulse is a full-stack advertising campaign analytics and reporting application.

It uses a React and TypeScript frontend, a Node.js and Express backend, and a PostgreSQL database accessed through Prisma ORM.

The backend manages application authentication, Google Ads OAuth, account access, campaign data retrieval, metric synchronization, rule-based insights, and report generation.

Google Ads API communication is handled server-side. The frontend communicates with the AdsPulse REST API rather than directly accessing Google Ads.

The application supports both authorized Google Ads accounts and clearly identified demo data.

```text
Browser
   |
   | HTTPS / JSON REST
   v
React + TypeScript Frontend
   |
   | Axios (credentials enabled)
   v
Node.js + Express Backend
   |
   |---- Authentication and Authorization
   |---- Google Ads OAuth
   |---- Google Ads API Service
   |---- Campaign Services
   |---- Campaign Metrics Services
   |---- Campaign Insights Services
   |---- Report Services
   |
   |---- Prisma ORM
   |         |
   |         v
   |     PostgreSQL (Neon)
   |
   |---- Local Report Storage
   |
   v
Google OAuth / Google Ads API
```

## 2. Implemented technology stack

| Layer | Technology | Responsibility |
|---|---|---|
| Frontend | React, TypeScript, Vite | User interface |
| Styling | Tailwind CSS v4 | Responsive UI and styling |
| Routing | React Router | Client-side navigation |
| Charts | Recharts | Campaign analytics visualization |
| HTTP client | Axios | Backend API communication |
| Backend | Node.js, Express, TypeScript | REST API and business logic |
| Database | PostgreSQL (Neon) | Persistent application data |
| ORM | Prisma 7 | Database access and schema management |
| Authentication | JWT, bcrypt, HttpOnly cookies | Application authentication |
| Ads authorization | Google OAuth 2.0 | Google Ads account authorization |
| Provider integration | Google Ads REST API, GAQL | Campaign and performance data retrieval |
| Validation | Zod | Request data validation |
| Security | Helmet, CORS, cookie-parser, express-session, rate limiting | Backend security |
| Testing | Vitest, Supertest, React Testing Library | Automated tests |
| Version control | Git, GitHub | Source control |
| Planned hosting | Vercel, Google Cloud Run, managed PostgreSQL | Deployment target |

## 3. Architectural principles

1. Keep the application as a modular monolith rather than introducing unnecessary microservices.
2. Keep Google Ads OAuth credentials and provider communication on the backend.
3. Never expose refresh tokens, encryption keys, or developer tokens to the frontend.
4. Separate application authentication from Google Ads authorization.
5. Use internal AdsPulse database identifiers for application-level relationships.
6. Keep provider-specific API communication in backend services.
7. Store demo data separately from real Google Ads account data and identify its source.
8. Verify account ownership before accessing account-specific resources.
9. Keep campaign insights explainable through explicit rules and supporting metric evidence.
10. Do not automatically create, edit, pause, or optimize live advertising campaigns.

## 4. Repository structure

The project is organized into separate frontend and backend applications, with documentation maintained in `docs/`.

```text
AdsPulse/
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── types/
│   │   └── test/
│   ├── package.json
│   └── vite.config.ts
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middlewares/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── generated/
│   │   ├── app.ts
│   │   └── server.ts
│   ├── prisma/
│   ├── tests/
│   └── package.json
│
├── docs/
│   ├── requirements.md
│   ├── architecture.md
│   ├── database-schema.md
│   ├── api-documentation.md
│   ├── development-roadmap.md
│   └── AdsPulse_Testing_Plan.md
│
├── README.md
└── package.json
```

This is a simplified representation of the project structure. Individual files and generated artifacts are maintained within their respective application directories.

## 5. Backend request lifecycle

A typical private API request follows this flow:

1. The frontend sends an HTTP request to the AdsPulse backend using Axios.
2. The request includes the authentication cookie through credential-enabled requests.
3. Express middleware processes security headers, cookies, CORS, sessions, and request parsing.
4. Authentication middleware validates the application user.
5. The corresponding route forwards the request to its controller.
6. The controller validates inputs and obtains the authenticated user context.
7. The controller or associated service verifies account and resource ownership.
8. Prisma retrieves or updates the relevant PostgreSQL records.
9. When provider data is required, the backend communicates with Google Ads through its service layer.
10. The backend returns a JSON response.
11. The frontend updates the relevant interface.

The application uses centralized error-handling middleware to return safe error responses.

## 6. Authentication and authorization

AdsPulse has two separate authentication and authorization flows.

### 6.1 Application authentication

Application authentication identifies the user accessing AdsPulse.

Implemented functionality includes:

- User registration and login.
- Password hashing using bcrypt.
- JWT-based authentication.
- HttpOnly cookie named `adspulse.token`.
- Bearer token support for backward compatibility.
- Authenticated user profile retrieval.
- Logout and authentication cookie clearing.
- Authentication rate limiting.

The login response returns user information, while the JWT is issued through the HttpOnly cookie rather than being exposed in the JSON response.

### 6.2 Google Ads authorization

Google Ads authorization grants AdsPulse permission to retrieve advertising account information.

The flow uses Google OAuth 2.0 authorization-code handling.

Backend responsibilities include:

- Generating the Google authorization URL.
- Handling the OAuth callback.
- Exchanging the authorization code server-side.
- Obtaining and refreshing access tokens.
- Encrypting stored refresh tokens using AES-256-GCM.
- Retrieving accessible Google Ads accounts.
- Retrieving manager client accounts where applicable.

Google Sign-In and Google Ads authorization are separate concepts. Application login alone does not grant Google Ads API access.

## 7. Google Ads integration

The backend uses a dedicated Google Ads API service to communicate with Google's REST API.

The integration uses Google Ads Query Language (GAQL) to retrieve the required data.

Implemented provider operations include:

- Listing accessible customers.
- Listing manager client accounts.
- Retrieving campaign information.
- Retrieving campaign performance metrics.

Provider data is mapped into AdsPulse application records before being used by the frontend.

### Read-only integration boundary

AdsPulse is an analytics and reporting companion.

It retrieves campaign information and performance metrics but does not perform live campaign modifications.

The application does not automatically:

- Create advertising campaigns.
- Edit campaign settings.
- Pause or enable campaigns.
- Change budgets or bids.
- Apply optimization recommendations to Google Ads.

## 8. Database and data flow

PostgreSQL is the persistent database, hosted through Neon. Prisma 7 provides typed database access.

The database stores application users, advertising accounts, campaign information, daily performance metrics, campaign insights, and report metadata.

### Google Ads data flow

1. The user authorizes a Google Ads account.
2. AdsPulse retrieves accessible account information.
3. The user selects an account.
4. The backend retrieves campaign information from Google Ads.
5. Campaign records are stored in PostgreSQL.
6. Metric synchronization retrieves the required performance data.
7. Daily metrics are stored in the database.
8. Dashboard and reporting workflows read the stored records.

### Demo data flow

AdsPulse also includes seeded demo data.

- Demo account records use a separate demo provider identifier.
- Demo campaigns and daily metrics are stored in PostgreSQL.
- Demo records are identifiable through their data source.
- Demo data does not represent actual Google Ads performance.

The demo seed process is designed to be idempotent so that repeated executions do not unnecessarily duplicate seeded records.


### 8.1 Database Entity Relationship Diagram (ERD)

The following diagram represents the database structure of AdsPulse, including its eight models and their relationships.

![AdsPulse Database Entity Relationship Diagram](./entity-relationship-diagram.png)

The ERD illustrates the relationships between users, advertising accounts, OAuth credentials, campaigns, campaign metrics, synchronization logs, generated reports, and campaign insights.

For the complete model definitions, refer to `docs/database-schema.md`.

## 9. Analytics and insights architecture

Campaign performance metrics are retrieved and stored by the backend.

AdsPulse calculates and displays performance indicators such as:

| Metric | Calculation |
|---|---|
| CTR | Clicks / Impressions × 100 |
| Average CPC | Cost / Clicks |
| Conversion Rate | Conversions / Clicks × 100 |
| CPA | Cost / Conversions |
| ROAS | Conversion Value / Cost |

Unavailable values and zero denominators are handled without presenting misleading calculations.

### Rule-based insights

Insights are generated through deterministic backend rules.

Current insight rules include:

- `LOW_CTR`
- `NO_CONVERSIONS`
- `LOW_CONVERSION_RATE`

Each generated insight contains a title, explanation, severity, relevant period, rule version, and structured metric evidence.

Insight status can be updated to `REVIEWED` or `DISMISSED`.

Insights are informational recommendations and do not execute campaign changes.

## 10. Report generation architecture

Report generation is handled by the backend.

The implemented report workflow is:

1. The user selects an account or campaign.
2. The user chooses a date range and report format.
3. The backend validates the request and checks ownership.
4. Campaign metrics are retrieved from PostgreSQL.
5. The backend generates a CSV or PDF report.
6. Report metadata is stored in PostgreSQL.
7. The generated report is made available through an authenticated download endpoint.

CSV files are generated with daily performance data and calculated KPIs.

PDF files use a formatted landscape A4 layout.

### Current storage limitation

Generated report files are currently stored on the backend's local filesystem under `server/storage/reports/`.

Local filesystem storage may be ephemeral on managed container platforms such as Google Cloud Run.

Persistent object storage, such as Google Cloud Storage, should be configured before relying on generated reports in a production deployment.

## 11. API and error handling

The frontend communicates with the backend through the AdsPulse REST API under the `/api` base path.

The backend uses JSON responses and centralized error handling.

Security-sensitive values such as passwords, OAuth tokens, refresh tokens, encryption keys, and authorization codes must not be returned to clients or written into logs.

Account-scoped resources are protected through authenticated user context and ownership validation.

The implemented API routes are documented in `docs/api-documentation.md`.

## 12. Security architecture

Implemented security measures include:

- Helmet security headers.
- CORS configured for the frontend origin with credentials.
- Cookie parsing and session middleware.
- JWT authentication using HttpOnly cookies.
- bcrypt password hashing.
- AES-256-GCM encryption for Google Ads refresh tokens.
- Zod validation on supported request inputs.
- Authentication rate limiting.
- JSON request body size limits.
- Ownership checks for account-scoped resources.
- Safe error handling.

Production deployment must additionally configure secure cookie settings, HTTPS, trusted origins, and managed secret storage.

## 13. Deployment topology

The following deployment topology is the intended production target, not a claim that the application is already deployed.

| Component | Intended hosting |
|---|---|
| Frontend | Vercel |
| Backend | Google Cloud Run |
| Database | Managed PostgreSQL (Neon) |
| Secrets | Hosting environment configuration or secret manager |
| Persistent report storage | Cloud object storage |

Production deployment requires:

- Configuring production environment variables.
- Registering the production Google OAuth redirect URI.
- Configuring HTTPS and secure cookie behavior.
- Restricting CORS to trusted frontend origins.
- Configuring persistent report storage.
- Verifying database connectivity and production migrations.
- Reviewing logs to ensure sensitive values are redacted.

## 14. Current architectural limitations and future considerations

The implemented MVP has the following known limitations and possible future improvements:

- Generated reports currently use local filesystem storage.
- A background queue is not currently part of the implemented synchronization workflow.
- Scheduled account synchronization is not implemented.
- Separate analytics summary, trends, and breakdown API endpoints are not implemented.
- The health endpoint provides a basic API response rather than comprehensive infrastructure monitoring.
- Production deployment and production OAuth configuration remain separate deployment tasks.

These are potential future improvements and deployment considerations, not claims that the current MVP already includes them.

