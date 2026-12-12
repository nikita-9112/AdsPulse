-- CreateEnum
CREATE TYPE "AuthProvider" AS ENUM ('LOCAL', 'GOOGLE');

-- CreateEnum
CREATE TYPE "ConnectionStatus" AS ENUM ('CONNECTED', 'DISCONNECTED', 'ERROR');

-- CreateEnum
CREATE TYPE "DataSource" AS ENUM ('DEMO', 'GOOGLE_ADS');

-- CreateEnum
CREATE TYPE "SyncStatus" AS ENUM ('QUEUED', 'RUNNING', 'SUCCESS', 'FAILED');

-- CreateEnum
CREATE TYPE "ReportType" AS ENUM ('ACCOUNT', 'CAMPAIGN');

-- CreateEnum
CREATE TYPE "ReportFormat" AS ENUM ('CSV', 'PDF');

-- CreateEnum
CREATE TYPE "ReportStatus" AS ENUM ('QUEUED', 'READY', 'FAILED');

-- CreateEnum
CREATE TYPE "InsightSeverity" AS ENUM ('INFO', 'WARNING');

-- CreateEnum
CREATE TYPE "InsightStatus" AS ENUM ('ACTIVE', 'REVIEWED', 'DISMISSED');

-- CreateTable
CREATE TABLE "users" (
    "id" UUID NOT NULL,
    "email" VARCHAR(320) NOT NULL,
    "password_hash" TEXT,
    "display_name" VARCHAR(160),
    "auth_provider" "AuthProvider" NOT NULL DEFAULT 'LOCAL',
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ad_accounts" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "provider" VARCHAR(40) NOT NULL DEFAULT 'google_ads',
    "customer_id" VARCHAR(32) NOT NULL,
    "descriptive_name" VARCHAR(255),
    "currency_code" CHAR(3),
    "time_zone" VARCHAR(80),
    "connection_status" "ConnectionStatus" NOT NULL DEFAULT 'DISCONNECTED',
    "last_synced_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "ad_accounts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "oauth_credentials" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "provider" VARCHAR(40) NOT NULL,
    "encrypted_refresh_token" TEXT NOT NULL,
    "scopes" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "token_key_version" VARCHAR(40),
    "revoked_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "oauth_credentials_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "campaigns" (
    "id" UUID NOT NULL,
    "ad_account_id" UUID NOT NULL,
    "provider_campaign_id" VARCHAR(64) NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "status" VARCHAR(40),
    "advertising_channel_type" VARCHAR(60),
    "start_date" DATE,
    "end_date" DATE,
    "source" "DataSource" NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "campaigns_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "campaign_metrics" (
    "id" UUID NOT NULL,
    "campaign_id" UUID NOT NULL,
    "report_date" DATE NOT NULL,
    "impressions" BIGINT NOT NULL DEFAULT 0,
    "clicks" BIGINT NOT NULL DEFAULT 0,
    "cost_micros" BIGINT,
    "conversions" DECIMAL(20,6),
    "conversion_value" DECIMAL(20,6),
    "currency_code" CHAR(3),
    "source" "DataSource" NOT NULL,
    "fetched_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "campaign_metrics_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sync_logs" (
    "id" UUID NOT NULL,
    "ad_account_id" UUID NOT NULL,
    "status" "SyncStatus" NOT NULL DEFAULT 'QUEUED',
    "started_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "finished_at" TIMESTAMPTZ(6),
    "records_processed" INTEGER NOT NULL DEFAULT 0,
    "error_code" VARCHAR(80),
    "error_summary" TEXT,
    "request_id" VARCHAR(80),

    CONSTRAINT "sync_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "generated_reports" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "ad_account_id" UUID NOT NULL,
    "report_type" "ReportType" NOT NULL,
    "format" "ReportFormat" NOT NULL,
    "date_from" DATE NOT NULL,
    "date_to" DATE NOT NULL,
    "storage_key" TEXT,
    "status" "ReportStatus" NOT NULL DEFAULT 'QUEUED',
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expires_at" TIMESTAMPTZ(6),

    CONSTRAINT "generated_reports_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "campaign_insights" (
    "id" UUID NOT NULL,
    "campaign_id" UUID NOT NULL,
    "insight_type" VARCHAR(60) NOT NULL,
    "severity" "InsightSeverity" NOT NULL,
    "title" VARCHAR(180) NOT NULL,
    "explanation" TEXT NOT NULL,
    "rule_version" VARCHAR(30) NOT NULL,
    "evidence" JSONB,
    "period_from" DATE NOT NULL,
    "period_to" DATE NOT NULL,
    "status" "InsightStatus" NOT NULL DEFAULT 'ACTIVE',
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "campaign_insights_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE INDEX "ad_accounts_user_id_provider_idx" ON "ad_accounts"("user_id", "provider");

-- CreateIndex
CREATE UNIQUE INDEX "ad_accounts_user_id_provider_customer_id_key" ON "ad_accounts"("user_id", "provider", "customer_id");

-- CreateIndex
CREATE UNIQUE INDEX "oauth_credentials_user_id_provider_key" ON "oauth_credentials"("user_id", "provider");

-- CreateIndex
CREATE UNIQUE INDEX "campaigns_ad_account_id_provider_campaign_id_source_key" ON "campaigns"("ad_account_id", "provider_campaign_id", "source");

-- CreateIndex
CREATE INDEX "campaign_metrics_campaign_id_report_date_idx" ON "campaign_metrics"("campaign_id", "report_date");

-- CreateIndex
CREATE INDEX "campaign_metrics_report_date_idx" ON "campaign_metrics"("report_date");

-- CreateIndex
CREATE UNIQUE INDEX "campaign_metrics_campaign_id_report_date_source_key" ON "campaign_metrics"("campaign_id", "report_date", "source");

-- CreateIndex
CREATE INDEX "sync_logs_ad_account_id_started_at_idx" ON "sync_logs"("ad_account_id", "started_at");

-- CreateIndex
CREATE INDEX "sync_logs_status_started_at_idx" ON "sync_logs"("status", "started_at");

-- CreateIndex
CREATE INDEX "generated_reports_user_id_created_at_idx" ON "generated_reports"("user_id", "created_at");

-- CreateIndex
CREATE INDEX "campaign_insights_campaign_id_status_idx" ON "campaign_insights"("campaign_id", "status");

-- AddForeignKey
ALTER TABLE "ad_accounts" ADD CONSTRAINT "ad_accounts_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "oauth_credentials" ADD CONSTRAINT "oauth_credentials_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "campaigns" ADD CONSTRAINT "campaigns_ad_account_id_fkey" FOREIGN KEY ("ad_account_id") REFERENCES "ad_accounts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "campaign_metrics" ADD CONSTRAINT "campaign_metrics_campaign_id_fkey" FOREIGN KEY ("campaign_id") REFERENCES "campaigns"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sync_logs" ADD CONSTRAINT "sync_logs_ad_account_id_fkey" FOREIGN KEY ("ad_account_id") REFERENCES "ad_accounts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "generated_reports" ADD CONSTRAINT "generated_reports_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "generated_reports" ADD CONSTRAINT "generated_reports_ad_account_id_fkey" FOREIGN KEY ("ad_account_id") REFERENCES "ad_accounts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "campaign_insights" ADD CONSTRAINT "campaign_insights_campaign_id_fkey" FOREIGN KEY ("campaign_id") REFERENCES "campaigns"("id") ON DELETE CASCADE ON UPDATE CASCADE;
