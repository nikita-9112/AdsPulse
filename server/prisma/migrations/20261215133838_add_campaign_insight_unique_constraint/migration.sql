/*
  Warnings:

  - A unique constraint covering the columns `[campaign_id,insight_type,rule_version,period_from,period_to]` on the table `campaign_insights` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "campaign_insights_campaign_id_insight_type_rule_version_per_key" ON "campaign_insights"("campaign_id", "insight_type", "rule_version", "period_from", "period_to");
