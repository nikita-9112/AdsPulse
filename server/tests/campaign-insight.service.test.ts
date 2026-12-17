
import { describe, it, expect } from "vitest";
import { generateCampaignInsights } from "../src/services/campaign-insight.service.js";

describe("generateCampaignInsights", () => {
  it("should generate LOW_CTR insight when CTR is below 2%", () => {
    const metrics = [
      {
        impressions: 10000,
        clicks: 100,
        conversions: 10,
        ctr: 1,
        conversionRate: 10,
      },
    ];

    const insights = generateCampaignInsights(metrics);

    expect(insights.some((i) => i.insightType === "LOW_CTR")).toBe(true);
  });

  it("should generate NO_CONVERSIONS when clicks are 100 or more and conversions are zero", () => {
    const metrics = [
      {
        impressions: 10000,
        clicks: 200,
        conversions: 0,
        ctr: 2,
        conversionRate: 0,
      },
    ];

    const insights = generateCampaignInsights(metrics);

    expect(
      insights.some((i) => i.insightType === "NO_CONVERSIONS")
    ).toBe(true);
  });

  it("should generate LOW_CONVERSION_RATE when conversion rate is below 1%", () => {
    const metrics = [
      {
        impressions: 20000,
        clicks: 1000,
        conversions: 5,
        ctr: 5,
        conversionRate: 0.5,
      },
    ];

    const insights = generateCampaignInsights(metrics);

    expect(
      insights.some((i) => i.insightType === "LOW_CONVERSION_RATE")
    ).toBe(true);
  });

  it("should not generate insights for a healthy campaign", () => {
    const metrics = [
      {
        impressions: 10000,
        clicks: 500,
        conversions: 50,
        ctr: 5,
        conversionRate: 10,
      },
    ];

    const insights = generateCampaignInsights(metrics);

    expect(insights).toHaveLength(0);
  });

  it("should not generate insights when data is insufficient", () => {
    const metrics = [
      {
        impressions: 99,
        clicks: 1,
        conversions: 0,
        ctr: 1.01,
        conversionRate: 0,
      },
    ];

    const insights = generateCampaignInsights(metrics);

    expect(insights).toHaveLength(0);
  });


  // edge cases:

  it("should not generate LOW_CTR when CTR is exactly 2%", () => {
    const metrics = [
      {
        impressions: 100,
        clicks: 2,
        conversions: 1,
        ctr: 2,
        conversionRate: 50,
      },
    ];
  
    const insights = generateCampaignInsights(metrics);
  
    expect(insights.some((i) => i.insightType === "LOW_CTR")).toBe(false);
  });
  
  it("should generate NO_CONVERSIONS at exactly 100 clicks", () => {
    const metrics = [
      {
        impressions: 10000,
        clicks: 100,
        conversions: 0,
        ctr: 1,
        conversionRate: 0,
      },
    ];
  
    const insights = generateCampaignInsights(metrics);
  
    expect(insights.some((i) => i.insightType === "NO_CONVERSIONS")).toBe(true);
  });
  
  it("should not generate conversion insights when conversions are null", () => {
    const metrics = [
      {
        impressions: 10000,
        clicks: 500,
        conversions: null,
        ctr: 5,
        conversionRate: null,
      },
    ];
  
    const insights = generateCampaignInsights(metrics);
  
    expect(insights.some((i) => i.insightType === "NO_CONVERSIONS")).toBe(false);
    expect(insights.some((i) => i.insightType === "LOW_CONVERSION_RATE")).toBe(false);
  });
  
  it("should return an empty array for empty metrics", () => {
    const insights = generateCampaignInsights([]);
  
    expect(insights).toHaveLength(0);
  });
  
  it("should handle zero impressions without producing NaN CTR", () => {
    const metrics = [
      {
        impressions: 0,
        clicks: 0,
        conversions: 0,
        ctr: null,
        conversionRate: null,
      },
    ];
  
    const insights = generateCampaignInsights(metrics);
  
    expect(insights).toHaveLength(0);
  });
  

  // multiple days:


it("should aggregate metrics correctly across multiple days", () => {
  const metrics = [
    {
      impressions: 5000,
      clicks: 50,
      conversions: 2,
      ctr: 1,
      conversionRate: 4,
    },
    {
      impressions: 5000,
      clicks: 50,
      conversions: 3,
      ctr: 1,
      conversionRate: 6,
    },
  ];

  const insights = generateCampaignInsights(metrics);

  expect(insights).toHaveLength(1);
  expect(insights[0].insightType).toBe("LOW_CTR");

  expect(insights[0].evidence).toEqual({
    impressions: 10000,
    clicks: 100,
    conversions: 5,
    ctr: 1,
    conversionRate: 5,
  });
});

});


