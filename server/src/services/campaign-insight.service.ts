
export interface InsightMetric {
  impressions: number;
  clicks: number;
  conversions: number | null;
  ctr: number | null;
  conversionRate: number | null;
}

export interface GeneratedInsight {
  insightType: string;
  severity: "INFO" | "WARNING";
  title: string;
  explanation: string;
  evidence: {
    impressions: number;
    clicks: number;
    conversions: number | null;
    ctr: number | null;
    conversionRate: number | null;
  };
}

const RULE_VERSION = "v1";

export function generateCampaignInsights(
  metrics: InsightMetric[]
): GeneratedInsight[] {
  const impressions = metrics.reduce(
    (total, metric) => total + metric.impressions,
    0
  );

  const clicks = metrics.reduce(
    (total, metric) => total + metric.clicks,
    0
  );

  const conversionValues = metrics
    .filter((metric) => metric.conversions !== null)
    .map((metric) => metric.conversions as number);

    const conversions =
    metrics.length > 0 && conversionValues.length === metrics.length
      ? conversionValues.reduce((total, value) => total + value, 0)
      : null;

  const ctr =
    impressions > 0 ? (clicks / impressions) * 100 : null;

  const conversionRate =
    conversions !== null && clicks > 0
      ? (conversions / clicks) * 100
      : null;

  const evidence = {
    impressions,
    clicks,
    conversions,
    ctr,
    conversionRate,
  };

  const insights: GeneratedInsight[] = [];

  if (impressions >= 100 && ctr !== null && ctr < 2) {
    insights.push({
      insightType: "LOW_CTR",
      severity: "WARNING",
      title: "Low Click-Through Rate",
      explanation:
        "The campaign CTR is below the initial 2% threshold. Review ad relevance, headlines, and targeting.",
      evidence,
    });
  }

  if (
    clicks >= 100 &&
    conversions !== null &&
    conversions === 0
  ) {
    insights.push({
      insightType: "NO_CONVERSIONS",
      severity: "INFO",
      title: "No Conversions Recorded",
      explanation:
        "The campaign has received clicks but no conversions were recorded during the analyzed period. Review conversion tracking and the landing page.",
      evidence,
    });
  }

  if (
    conversions !== null &&
    conversions > 0 &&
    clicks >= 100 &&
    conversionRate !== null &&
    conversionRate < 1
  ) {
    insights.push({
      insightType: "LOW_CONVERSION_RATE",
      severity: "INFO",
      title: "Low Conversion Rate",
      explanation:
        "The campaign conversion rate is below the initial 1% threshold. Review landing page experience and conversion funnel.",
      evidence,
    });
  }

  return insights;
}

export { RULE_VERSION };
