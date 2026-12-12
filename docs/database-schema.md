# AdsPulse --- Database Schema

**Version:** 1.0\
**Database:** PostgreSQL\
**ORM:** Prisma (planned)

## 1. Design goals

-   Keep users, connected advertising accounts, credentials, campaign
    metadata, daily metrics, sync history, reports, and insights
    distinct.
-   Enforce referential integrity.
-   Prevent cross-user data access.
-   Support repeatable synchronization through unique keys and upserts.
-   Avoid storing unnecessary personal or provider data.

## 2. Entity relationship overview

``` text
users
  |----< ad_accounts
  |       |---- 1 oauth_credentials
  |       |----< campaigns
  |       |       |----< campaign_metrics
  |       |       |----< campaign_insights
  |       |----< sync_logs
  |       |----< generated_reports
  |
  |----< campaign_insights (creator/owner reference as needed)
```

An OAuth credential may be associated with a user and a provider
connection; the exact cardinality should be finalized when implementing
multiple Google identities or manager accounts.

## 3. Tables

### 3.1 `users`

  Column          Type           Rules
  --------------- -------------- ------------------------------------------
  id              UUID           Primary key
  email           VARCHAR(320)   Required; unique after normalization
  password_hash   TEXT           Nullable if using external identity only
  display_name    VARCHAR(160)   Optional
  auth_provider   VARCHAR(40)    e.g. local/google
  created_at      TIMESTAMPTZ    Required
  updated_at      TIMESTAMPTZ    Required

Do not store plaintext passwords. Use a modern password hashing
algorithm if local passwords are supported.

### 3.2 `ad_accounts`

  Column              Type           Rules
  ------------------- -------------- ---------------------------------------
  id                  UUID           Primary key
  user_id             UUID           FK → users.id
  provider            VARCHAR(40)    Required; initially `google_ads`
  customer_id         VARCHAR(32)    Provider customer ID; store as string
  descriptive_name    VARCHAR(255)   Nullable
  currency_code       CHAR(3)        Nullable until retrieved
  time_zone           VARCHAR(80)    Nullable until retrieved
  connection_status   VARCHAR(30)    connected/disconnected/error
  last_synced_at      TIMESTAMPTZ    Nullable
  created_at          TIMESTAMPTZ    Required
  updated_at          TIMESTAMPTZ    Required

Constraints: - Unique `(user_id, provider, customer_id)` for the initial
single-owner model. - Index `(user_id, provider)`. - If multi-user
account sharing is added, replace the simple ownership design with an
explicit membership/access table.

### 3.3 `oauth_credentials`

  -------------------------------------------------------------------------
  Column                    Type                    Rules
  ------------------------- ----------------------- -----------------------
  id                        UUID                    Primary key

  user_id                   UUID                    FK → users.id

  provider                  VARCHAR(40)             Required

  encrypted_refresh_token   TEXT                    Required; encrypted by
                                                    application/KMS

  scopes                    TEXT\[\]                Granted scopes

  token_key_version         VARCHAR(40)             Optional key rotation
                                                    metadata

  created_at                TIMESTAMPTZ             Required

  updated_at                TIMESTAMPTZ             Required

  revoked_at                TIMESTAMPTZ             Nullable
  -------------------------------------------------------------------------

Security: - Never store access tokens unless there is a clear need; keep
them short-lived and server-side. - Never expose credentials in API
responses. - Do not log token values. - Restrict database and
key-management access.

### 3.4 `campaigns`

  Column                     Type           Rules
  -------------------------- -------------- ---------------------------
  id                         UUID           Primary key
  ad_account_id              UUID           FK → ad_accounts.id
  provider_campaign_id       VARCHAR(64)    Required; store as string
  name                       VARCHAR(255)   Required
  status                     VARCHAR(40)    Nullable/provider value
  advertising_channel_type   VARCHAR(60)    Nullable
  start_date                 DATE           Nullable
  end_date                   DATE           Nullable
  source                     VARCHAR(20)    `demo` or `google_ads`
  created_at                 TIMESTAMPTZ    Required
  updated_at                 TIMESTAMPTZ    Required

Constraint: unique `(ad_account_id, provider_campaign_id, source)`.

### 3.5 `campaign_metrics`

Store one row per campaign, reporting date, and metric-source context.

  Column             Type             Rules
  ------------------ ---------------- ------------------------
  id                 UUID             Primary key
  campaign_id        UUID             FK → campaigns.id
  report_date        DATE             Required
  impressions        BIGINT           Non-negative
  clicks             BIGINT           Non-negative
  cost_micros        BIGINT           Nullable/non-negative
  conversions        NUMERIC(20, 6)   Nullable/non-negative
  conversion_value   NUMERIC(20, 6)   Nullable/non-negative
  currency_code      CHAR(3)          Nullable
  source             VARCHAR(20)      `demo` or `google_ads`
  fetched_at         TIMESTAMPTZ      Required

Constraint: unique `(campaign_id, report_date, source)`. Indexes: -
`(campaign_id, report_date)` - `(report_date)` - Consider account-level
query optimization after measuring actual workloads.

Store raw monetary values in a documented unit. For Google Ads cost,
preserve `cost_micros` and convert to display currency by dividing by
1,000,000. Do not mix currencies in aggregate totals without conversion.

### 3.6 `sync_logs`

  Column              Type          Rules
  ------------------- ------------- -------------------------------
  id                  UUID          Primary key
  ad_account_id       UUID          FK → ad_accounts.id
  status              VARCHAR(20)   queued/running/success/failed
  started_at          TIMESTAMPTZ   Required
  finished_at         TIMESTAMPTZ   Nullable
  records_processed   INTEGER       Non-negative
  error_code          VARCHAR(80)   Nullable
  error_summary       TEXT          Sanitized; nullable
  request_id          VARCHAR(80)   Nullable

Indexes: `(ad_account_id, started_at DESC)`, `(status, started_at)`.

Never store access tokens, refresh tokens, authorization codes, or full
sensitive provider payloads in sync logs.

### 3.7 `generated_reports`

  Column          Type          Rules
  --------------- ------------- -------------------------------------------------
  id              UUID          Primary key
  user_id         UUID          FK → users.id
  ad_account_id   UUID          FK → ad_accounts.id
  report_type     VARCHAR(40)   account/campaign
  format          VARCHAR(10)   csv/pdf
  date_from       DATE          Required
  date_to         DATE          Required
  storage_key     TEXT          Nullable; avoid public URLs for private reports
  status          VARCHAR(20)   queued/ready/failed
  created_at      TIMESTAMPTZ   Required
  expires_at      TIMESTAMPTZ   Nullable

Validate that `date_from <= date_to` and that the user is authorized for
the account.

### 3.8 `campaign_insights`

  Column         Type           Rules
  -------------- -------------- ----------------------------------------
  id             UUID           Primary key
  campaign_id    UUID           FK → campaigns.id
  insight_type   VARCHAR(60)    Required
  severity       VARCHAR(20)    info/warning
  title          VARCHAR(180)   Required
  explanation    TEXT           Required
  rule_version   VARCHAR(30)    Required
  evidence       JSONB          Structured metric evidence; no secrets
  period_from    DATE           Required
  period_to      DATE           Required
  status         VARCHAR(20)    active/reviewed/dismissed
  created_at     TIMESTAMPTZ    Required

Use JSONB only for bounded, structured evidence; do not use it as a
substitute for relational columns.

## 4. Relationships and ownership

-   `users` owns `ad_accounts` in the MVP.
-   Every campaign belongs to an account.
-   Every metric belongs to a campaign.
-   Every report belongs to both a user and an account.
-   Every account-scoped query must verify
    `ad_accounts.user_id = authenticated_user.id`.
-   Consider cascading deletes carefully. Credential deletion should be
    explicit and secure; preserve audit records only where policy and
    product requirements permit.

## 5. Metric definitions

-   CTR (%) = clicks / impressions × 100.
-   Average CPC = cost / clicks.
-   Conversion rate (%) = conversions / clicks × 100.
-   CPA = cost / conversions.
-   ROAS = conversion value / cost.

Return `null` when the denominator is zero or the required source value
is unavailable. Distinguish "no data" from a real zero.

## 6. Migration and integrity rules

-   Use versioned migrations; do not edit production schema manually.
-   Add foreign keys, unique constraints, and check constraints.
-   Validate non-negative counts and costs.
-   Use transactions for related synchronization writes.
-   Use upsert keys to make sync repeatable.
-   Store provider IDs as strings to avoid integer precision or
    formatting issues.
-   Define retention and deletion policies before production launch.

## 7. Initial Prisma modeling notes

The final Prisma schema should use: - `String @db.Uuid` or Prisma
`String` with PostgreSQL UUID mapping for UUID keys. - `BigInt` for
impressions, clicks, and micros. - `Decimal` for conversions and
conversion value where fractional values are possible. -
`DateTime @db.Timestamptz` for timestamps. - `DateTime @db.Date` for
report dates. - Explicit `@@unique`, `@@index`, and relation
definitions.

This document is the logical schema specification; the executable
`schema.prisma` and migrations are created during the database
implementation phase.

![data schema drawing](mermaid-diagram.png)