
import type { CampaignMetric } from "../../services/googleAdsService";

export interface CampaignKPIs {
  impressions: number;
  clicks: number;
  cost: number | null;
  conversions: number | null;
  conversionValue: number | null;
  ctr: number | null;
  averageCpc: number | null;
  conversionRate: number | null;
  cpa: number | null;
  roas: number | null;
}

export function calculateCampaignKPIs(
  metrics: CampaignMetric[]
): CampaignKPIs {
  const impressions = metrics.reduce(
    (total, metric) => total + Number(metric.impressions),
    0
  );

  const clicks = metrics.reduce(
    (total, metric) => total + Number(metric.clicks),
    0
  );

  const costValues = metrics
    .filter((metric) => metric.costMicros !== null)
    .map((metric) => Number(metric.costMicros));

  const conversionValues = metrics
    .filter((metric) => metric.conversions !== null)
    .map((metric) => Number(metric.conversions));

  const revenueValues = metrics
    .filter((metric) => metric.conversionValue !== null)
    .map((metric) => Number(metric.conversionValue));

  const cost =
    costValues.length > 0
      ? costValues.reduce((total, value) => total + value, 0) / 1_000_000
      : null;

  const conversions =
    conversionValues.length > 0
      ? conversionValues.reduce((total, value) => total + value, 0)
      : null;

  const conversionValue =
    revenueValues.length > 0
      ? revenueValues.reduce((total, value) => total + value, 0)
      : null;

  return {
    impressions,
    clicks,
    cost,
    conversions,
    conversionValue,

    ctr:
      impressions > 0
        ? (clicks / impressions) * 100
        : null,

    averageCpc:
      cost !== null && clicks > 0
        ? cost / clicks
        : null,

    conversionRate:
      conversions !== null && clicks > 0
        ? (conversions / clicks) * 100
        : null,

    cpa:
      cost !== null && conversions !== null && conversions > 0
        ? cost / conversions
        : null,

    roas:
      cost !== null &&
      conversionValue !== null &&
      cost > 0
        ? conversionValue / cost
        : null,
  };
}
