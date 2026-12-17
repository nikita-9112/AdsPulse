# AdsPulse — Database Schema

**Version:** 1.0  
**Status:** Implemented  
**Database:** PostgreSQL (Neon)  
**ORM:** Prisma 7

This document describes the implemented Prisma data model used by AdsPulse. It covers database models, PostgreSQL types, relationships, defaults, indexes, and unique constraints.

The source of truth for the database structure is `server/prisma/schema.prisma`.

## 1. Design goals

- Separate users, advertising accounts, OAuth credentials, campaigns, metrics, reports, sync logs, and insights.
- Enforce referential integrity through foreign-key relationships.
- Associate advertising accounts and application resources with their owners.
- Prevent duplicate campaign and metric records through unique constraints.
- Support repeatable metric synchronization.
- Store Google Ads OAuth refresh tokens in encrypted form.
- Keep demo and Google Ads data distinguishable through explicit data-source values.

## 2. Entity relationship overview

The implemented database contains nine Prisma models:

1. `User`
2. `AdAccount`
3. `OAuthCredential`
4. `Campaign`
5. `CampaignMetric`
6. `SyncLog`
7. `GeneratedReport`
8. `CampaignInsight`

Correction: The list above contains eight models. The Prisma schema currently defines **8 models and 9 enums**.

### Entity relationships

```text
User
 ├── AdAccount (one-to-many)
 │    ├── Campaign (one-to-many)
 │    │    ├── CampaignMetric (one-to-many)
 │    │    └── CampaignInsight (one-to-many)
 │    ├── SyncLog (one-to-many)
 │    └── GeneratedReport (one-to-many)
 ├── OAuthCredential (one-to-many)
 └── GeneratedReport (one-to-many)
```

### Relationship details

| Relationship | Cardinality | Description |
|---|---|---|
| User → AdAccount | One-to-many | A user can own multiple advertising accounts. |
| User → OAuthCredential | One-to-many | A user can have provider credentials. |
| User → GeneratedReport | One-to-many | A user can generate multiple reports. |
| AdAccount → Campaign | One-to-many | An account contains multiple campaigns. |
| AdAccount → SyncLog | One-to-many | An account can have multiple synchronization records. |
| AdAccount → GeneratedReport | One-to-many | An account can have multiple reports. |
| Campaign → CampaignMetric | One-to-many | A campaign has daily performance records. |
| Campaign → CampaignInsight | One-to-many | A campaign can have multiple generated insights. |

OAuth credentials are associated with users, not directly with advertising accounts.

## 3. Enums

The Prisma schema defines nine enums.

| Enum | Values | Purpose |
|---|---|---|
| `AuthProvider` | `LOCAL`, `GOOGLE` | User authentication provider |
| `ConnectionStatus` | `CONNECTED`, `DISCONNECTED`, `ERROR` | Advertising account connection state |
| `DataSource` | `DEMO`, `GOOGLE_ADS` | Origin of campaign and metric data |
| `SyncStatus` | `QUEUED`, `RUNNING`, `SUCCESS`, `FAILED` | Synchronization status |
| `ReportType` | `ACCOUNT`, `CAMPAIGN` | Report scope |
| `ReportFormat` | `CSV`, `PDF` | Generated report format |
| `ReportStatus` | `QUEUED`, `READY`, `FAILED` | Report generation status |
| `InsightSeverity` | `INFO`, `WARNING` | Insight severity |
| `InsightStatus` | `ACTIVE`, `REVIEWED`, `DISMISSED` | Insight review state |

## 4. Database models

### 4.1 User

Table: `users`

Stores AdsPulse application user information.

| Prisma field | PostgreSQL type | Rules |
|---|---|---|
| `id` | UUID | Primary key, generated UUID |
| `email` | VARCHAR(320) | Required, unique |
| `passwordHash` | TEXT | Nullable |
| `displayName` | VARCHAR(160) | Nullable |
| `authProvider` | AuthProvider | Default `LOCAL` |
| `createdAt` | TIMESTAMPTZ(6) | Default current timestamp |
| `updatedAt` | TIMESTAMPTZ(6) | Automatically updated |

Database column mappings use snake_case, such as `password_hash`, `display_name`, and `created_at`.

Relationships:

- One-to-many with `AdAccount`.
- One-to-many with `OAuthCredential`.
- One-to-many with `GeneratedReport`.

Security: Passwords are stored as bcrypt hashes, not plaintext passwords.

### 4.2 AdAccount

Table: `ad_accounts`

Stores connected Google Ads and demo advertising account information.

| Prisma field | PostgreSQL type | Rules |
|---|---|---|
| `id` | UUID | Primary key |
| `userId` | UUID | Foreign key to `users.id` |
| `provider` | VARCHAR(40) | Default `google_ads` |
| `customerId` | VARCHAR(32) | Required |
| `descriptiveName` | VARCHAR(255) | Nullable |
| `currencyCode` | CHAR(3) | Nullable |
| `timeZone` | VARCHAR(80) | Nullable |
| `isManager` | BOOLEAN | Default `false` |
| `managerCustomerId` | VARCHAR(32) | Nullable |
| `googleAdsStatus` | VARCHAR(30) | Nullable |
| `isTestAccount` | BOOLEAN | Default `false` |
| `connectionStatus` | ConnectionStatus | Default `DISCONNECTED` |
| `lastSyncedAt` | TIMESTAMPTZ(6) | Nullable |
| `createdAt` | TIMESTAMPTZ(6) | Default current timestamp |
| `updatedAt` | TIMESTAMPTZ(6) | Automatically updated |

Relationships:

- Many-to-one with `User`.
- One-to-many with `Campaign`.
- One-to-many with `SyncLog`.
- One-to-many with `GeneratedReport`.

Constraints:

- Unique combination of `userId`, `provider`, and `customerId`.
- Index on `[userId, provider]`.
- Index on `[userId, provider, managerCustomerId]`.

The `provider` field distinguishes the account provider. Demo records use the demo provider, while Google Ads records use the Google Ads provider.

### 4.3 OAuthCredential

Table: `oauth_credentials`

Stores encrypted OAuth refresh-token information.

| Prisma field | PostgreSQL type | Rules |
|---|---|---|
| `id` | UUID | Primary key |
| `userId` | UUID | Foreign key to `users.id` |
| `provider` | VARCHAR(40) | Required |
| `encryptedRefreshToken` | TEXT | Required |
| `scopes` | TEXT[] | Default empty array |
| `tokenKeyVersion` | VARCHAR(40) | Nullable |
| `revokedAt` | TIMESTAMPTZ(6) | Nullable |
| `createdAt` | TIMESTAMPTZ(6) | Default current timestamp |
| `updatedAt` | TIMESTAMPTZ(6) | Automatically updated |

Relationship:

- Many-to-one with `User`.

Constraints:

- Unique combination of `userId` and `provider`.

Security:

- Refresh tokens are encrypted using AES-256-GCM before storage.
- The encryption key is maintained separately from the database.
- Plaintext refresh tokens must never be exposed through API responses or logs.
- `tokenKeyVersion` provides a field for tracking encryption-key versions.

### 4.4 Campaign

Table: `campaigns`

Stores normalized advertising campaign information.

| Prisma field | PostgreSQL type | Rules |
|---|---|---|
| `id` | UUID | Primary key |
| `adAccountId` | UUID | Foreign key to `ad_accounts.id` |
| `providerCampaignId` | VARCHAR(64) | Required |
| `name` | VARCHAR(255) | Required |
| `status` | VARCHAR(40) | Nullable |
| `advertisingChannelType` | VARCHAR(60) | Nullable |
| `startDate` | DATE | Nullable |
| `endDate` | DATE | Nullable |
| `source` | DataSource | Required |
| `createdAt` | TIMESTAMPTZ(6) | Default current timestamp |
| `updatedAt` | TIMESTAMPTZ(6) | Automatically updated |

Relationships:

- Many-to-one with `AdAccount`.
- One-to-many with `CampaignMetric`.
- One-to-many with `CampaignInsight`.

Constraints:

- Unique combination of `adAccountId`, `providerCampaignId`, and `source`.

**Important identifier distinction:**

- `id` is the internal AdsPulse UUID.
- `providerCampaignId` is the external campaign identifier.

Application-level routes and database relationships use the internal UUID.

### 4.5 CampaignMetric

Table: `campaign_metrics`

Stores daily campaign performance metrics.

| Prisma field | PostgreSQL type | Rules |
|---|---|---|
| `id` | UUID | Primary key |
| `campaignId` | UUID | Foreign key to `campaigns.id` |
| `reportDate` | DATE | Required |
| `impressions` | BIGINT | Default `0` |
| `clicks` | BIGINT | Default `0` |
| `costMicros` | BIGINT | Nullable |
| `conversions` | DECIMAL(20,6) | Nullable |
| `conversionValue` | DECIMAL(20,6) | Nullable |
| `currencyCode` | CHAR(3) | Nullable |
| `source` | DataSource | Required |
| `fetchedAt` | TIMESTAMPTZ(6) | Default current timestamp |

Relationship:

- Many-to-one with `Campaign`.

Constraints:

- Unique combination of `campaignId`, `reportDate`, and `source`.
- Index on `[campaignId, reportDate]`.
- Index on `[reportDate]`.

Metric storage notes:

- Impressions and clicks use `BIGINT`.
- Monetary cost is stored in micros using `costMicros`.
- Google Ads cost in micros is converted into currency units by dividing by 1,000,000.
- Conversion values use decimal precision.
- The source field distinguishes demo metrics from Google Ads metrics.

### 4.6 SyncLog

Table: `sync_logs`

Stores account-level synchronization records.

| Prisma field | PostgreSQL type | Rules |
|---|---|---|
| `id` | UUID | Primary key |
| `adAccountId` | UUID | Foreign key to `ad_accounts.id` |
| `status` | SyncStatus | Default `QUEUED` |
| `startedAt` | TIMESTAMPTZ(6) | Default current timestamp |
| `finishedAt` | TIMESTAMPTZ(6) | Nullable |
| `recordsProcessed` | INTEGER | Default `0` |
| `errorCode` | VARCHAR(80) | Nullable |
| `errorSummary` | TEXT | Nullable |
| `requestId` | VARCHAR(80) | Nullable |

Relationship:

- Many-to-one with `AdAccount`.

Indexes:

- `[adAccountId, startedAt]`
- `[status, startedAt]`

Security: Sensitive OAuth credentials, access tokens, refresh tokens, and authorization codes must not be stored in synchronization logs.

### 4.7 GeneratedReport

Table: `generated_reports`

Stores metadata for generated account and campaign reports.

| Prisma field | PostgreSQL type | Rules |
|---|---|---|
| `id` | UUID | Primary key |
| `userId` | UUID | Foreign key to `users.id` |
| `adAccountId` | UUID | Foreign key to `ad_accounts.id` |
| `reportType` | ReportType | Required |
| `format` | ReportFormat | Required |
| `dateFrom` | DATE | Required |
| `dateTo` | DATE | Required |
| `storageKey` | TEXT | Nullable |
| `status` | ReportStatus | Default `QUEUED` |
| `createdAt` | TIMESTAMPTZ(6) | Default current timestamp |
| `expiresAt` | TIMESTAMPTZ(6) | Nullable |

Relationships:

- Many-to-one with `User`.
- Many-to-one with `AdAccount`.

Index:

- `[userId, createdAt]`

The model stores report metadata and a nullable storage key. Generated report files are currently stored on the backend's local filesystem.

The database model does not contain a separate `campaignId` field for campaign reports. Campaign-specific report generation uses the campaign relationship and request validation in the backend.

### 4.8 CampaignInsight

Table: `campaign_insights`

Stores generated rule-based campaign insights.

| Prisma field | PostgreSQL type | Rules |
|---|---|---|
| `id` | UUID | Primary key |
| `campaignId` | UUID | Foreign key to `campaigns.id` |
| `insightType` | VARCHAR(60) | Required |
| `severity` | InsightSeverity | Required |
| `title` | VARCHAR(180) | Required |
| `explanation` | TEXT | Required |
| `ruleVersion` | VARCHAR(30) | Required |
| `evidence` | JSONB | Nullable |
| `periodFrom` | DATE | Required |
| `periodTo` | DATE | Required |
| `status` | InsightStatus | Default `ACTIVE` |
| `createdAt` | TIMESTAMPTZ(6) | Default current timestamp |

Relationship:

- Many-to-one with `Campaign`.

Constraints:

- Unique combination of `campaignId`, `insightType`, `ruleVersion`, `periodFrom`, and `periodTo`.
- Index on `[campaignId, status]`.

The `evidence` field stores structured metric information used to explain the generated insight.

## 5. Referential integrity and deletion behavior

The Prisma schema defines the following cascade-delete relationships:

| Parent | Child | On delete |
|---|---|---|
| User | AdAccount | Cascade |
| User | OAuthCredential | Cascade |
| User | GeneratedReport | Cascade |
| AdAccount | Campaign | Cascade |
| AdAccount | SyncLog | Cascade |
| AdAccount | GeneratedReport | Cascade |
| Campaign | CampaignMetric | Cascade |
| Campaign | CampaignInsight | Cascade |

Deleting a parent record can therefore remove its dependent records through the configured cascade relationships.

Credential deletion and user deletion should be handled carefully in accordance with the application's security and data-retention requirements.

## 6. Important database constraints and indexes

The schema defines these unique constraints:

| Model | Unique fields |
|---|---|
| User | `email` |
| AdAccount | `userId`, `provider`, `customerId` |
| OAuthCredential | `userId`, `provider` |
| Campaign | `adAccountId`, `providerCampaignId`, `source` |
| CampaignMetric | `campaignId`, `reportDate`, `source` |
| CampaignInsight | `campaignId`, `insightType`, `ruleVersion`, `periodFrom`, `periodTo` |

The schema also defines query indexes for account ownership, account manager relationships, campaign metrics, synchronization logs, report history, and campaign insight status.

These indexes support common database access patterns without requiring unnecessary indexes on every field.

## 7. Metric definitions

AdsPulse uses the following KPI calculations:

| Metric | Formula |
|---|---|
| CTR (%) | Clicks / Impressions × 100 |
| Average CPC | Cost / Clicks |
| Conversion Rate (%) | Conversions / Clicks × 100 |
| CPA | Cost / Conversions |
| ROAS | Conversion Value / Cost |

When the denominator is zero or the required source value is unavailable, the corresponding calculated value should be represented as unavailable (`null`) rather than as a misleading zero.

Currency codes are stored with metric records so that monetary values can be interpreted using the appropriate account currency.

## 8. Prisma implementation

The executable schema is maintained at:

`server/prisma/schema.prisma`

The Prisma Client generator is configured as:

```prisma
generator client {
  provider = "prisma-client"
  output   = "../src/generated/prisma"
}
```

The datasource uses PostgreSQL.

The generated Prisma Client is placed in:

`server/src/generated/prisma`

Prisma provides typed database access to the backend application.

The generated client is a build artifact and should not be treated as manually maintained schema source code.

## 9. Data integrity considerations

The implemented schema provides:

- UUID primary keys.
- Foreign-key relationships.
- Unique constraints for important application records.
- Indexes for common query patterns.
- Explicit PostgreSQL date and timestamp mappings.
- BigInt and Decimal types for performance metrics.
- Enum types for controlled application states.
- Cascade behavior for dependent records.

The current schema does not explicitly declare database CHECK constraints for non-negative impressions, clicks, costs, or date ordering. These validations must be enforced through application logic where required.

## 10. Known schema limitations and future considerations

The current MVP schema may be extended in the future to support:

- Explicit account membership and multi-user sharing.
- More detailed OAuth connection management across multiple Google identities.
- Persistent object-storage metadata for reports.
- More detailed synchronization audit information.
- Additional reporting and analytics requirements.

These are future considerations and are not represented as implemented schema features.

## 11. Database diagram

The database relationship diagram is maintained in:

`docs/entity-relationship-diagram.png`

The diagram should represent the current Prisma model relationships and be kept synchronized with `server/prisma/schema.prisma`.

