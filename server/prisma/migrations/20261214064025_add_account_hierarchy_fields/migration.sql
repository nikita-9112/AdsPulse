-- AlterTable
ALTER TABLE "ad_accounts" ADD COLUMN     "google_ads_status" VARCHAR(30),
ADD COLUMN     "is_manager" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "is_test_account" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "manager_customer_id" VARCHAR(32);

-- CreateIndex
CREATE INDEX "ad_accounts_user_id_provider_manager_customer_id_idx" ON "ad_accounts"("user_id", "provider", "manager_customer_id");
