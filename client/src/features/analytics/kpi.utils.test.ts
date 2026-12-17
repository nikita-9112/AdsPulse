
import { describe, it, expect } from "vitest";
import { calculateCampaignKPIs } from "./kpi.utils";
import type { CampaignMetric } from "../../services/googleAdsService";

describe("calculateCampaignKPIs", () => {
  it("should calculate all campaign KPIs correctly", () => {
    
    const metrics: CampaignMetric[] = [
      {
        campaignId: "campaign-001",
        campaignName: "Test Campaign",
        campaignStatus: "ENABLED",
        reportDate: "2026-12-16",
        impressions: "10000",
        clicks: "500",
        costMicros: "500000000",
        conversions: "50",
        conversionValue: "2500",
        currencyCode: "INR",
      },
    ];


    const result = calculateCampaignKPIs(metrics);

    expect(result.impressions).toBe(10000);
    expect(result.clicks).toBe(500);
    expect(result.cost).toBe(500);
    expect(result.conversions).toBe(50);
    expect(result.conversionValue).toBe(2500);
    expect(result.ctr).toBe(5);
    expect(result.averageCpc).toBe(1);
    expect(result.conversionRate).toBe(10);
    expect(result.cpa).toBe(10);
    expect(result.roas).toBe(5);
  });

  it("should return null CTR when impressions are zero", () => {
    
    const metrics: CampaignMetric[] = [
      {
        campaignId: "campaign-002",
        campaignName: "Test Campaign",
        campaignStatus: "ENABLED",
        reportDate: "2026-12-16",
        impressions: "0",
        clicks: "0",
        costMicros: "0",
        conversions: "0",
        conversionValue: "0",
        currencyCode: "INR",
      },
    ];

    const result = calculateCampaignKPIs(metrics);

    expect(result.ctr).toBeNull();
  });

  it("should return null average CPC when clicks are zero", () => {
    const metrics: CampaignMetric[] = [
      {
        campaignId: "campaign-003",
        campaignName: "Test Campaign",
        campaignStatus: "ENABLED",
        reportDate: "2026-12-16",
        impressions: "1000",
        clicks: "0",
        costMicros: "100000000",
        conversions: "0",
        conversionValue: "0",
        currencyCode: "INR",
      },
    ];

    const result = calculateCampaignKPIs(metrics);

    expect(result.averageCpc).toBeNull();
  });

  it("should return null CPA when conversions are zero", () => {
    const metrics: CampaignMetric[] = [
      {
        campaignId: "campaign-004",
        campaignName: "Test Campaign",
        campaignStatus: "ENABLED",
        reportDate: "2026-12-16",
        impressions: "1000",
        clicks: "100",
        costMicros: "100000000",
        conversions: "0",
        conversionValue: "0",
        currencyCode: "INR",
      },
    ];

    const result = calculateCampaignKPIs(metrics);

    expect(result.cpa).toBeNull();
  });

  it("should return null ROAS when cost is zero", () => {
    const metrics: CampaignMetric[] = [
      {
        campaignId: "campaign-005",
        campaignName: "Test Campaign",
        campaignStatus: "ENABLED",
        reportDate: "2026-12-16",
        impressions: "1000",
        clicks: "100",
        costMicros: "0",
        conversions: "10",
        conversionValue: "500",
        currencyCode: "INR",
      },
    ];

    const result = calculateCampaignKPIs(metrics);

    expect(result.roas).toBeNull();
  });


it("should return null cost when all cost values are null", () => {
  const metrics: CampaignMetric[] = [
    {
      campaignId: "campaign-006",
      campaignName: "Test Campaign",
      campaignStatus: "ENABLED",
      reportDate: "2026-12-16",
      impressions: "1000",
      clicks: "100",
      costMicros: null,
      conversions: "10",
      conversionValue: "500",
      currencyCode: "INR",
    },
  ];

  const result = calculateCampaignKPIs(metrics);

  expect(result.cost).toBeNull();
  expect(result.averageCpc).toBeNull();
  expect(result.cpa).toBeNull();
});

it("should return null conversion metrics when conversions are unavailable", () => {
  const metrics: CampaignMetric[] = [
    {
      campaignId: "campaign-007",
      campaignName: "Test Campaign",
      campaignStatus: "ENABLED",
      reportDate: "2026-12-16",
      impressions: "1000",
      clicks: "100",
      costMicros: "100000000",
      conversions: null,
      conversionValue: null,
      currencyCode: "INR",
    },
  ];

  const result = calculateCampaignKPIs(metrics);

  expect(result.conversions).toBeNull();
  expect(result.conversionValue).toBeNull();
  expect(result.conversionRate).toBeNull();
  expect(result.cpa).toBeNull();
  expect(result.roas).toBeNull();
});

it("should return null ROAS when conversion value is unavailable", () => {
  const metrics: CampaignMetric[] = [
    {
      campaignId: "campaign-008",
      campaignName: "Test Campaign",
      campaignStatus: "ENABLED",
      reportDate: "2026-12-16",
      impressions: "1000",
      clicks: "100",
      costMicros: "100000000",
      conversions: "10",
      conversionValue: null,
      currencyCode: "INR",
    },
  ];

  const result = calculateCampaignKPIs(metrics);

  expect(result.roas).toBeNull();
});

it("should aggregate metrics correctly across multiple days", () => {
  const metrics: CampaignMetric[] = [
    {
      campaignId: "campaign-009",
      campaignName: "Test Campaign",
      campaignStatus: "ENABLED",
      reportDate: "2026-12-15",
      impressions: "5000",
      clicks: "250",
      costMicros: "250000000",
      conversions: "25",
      conversionValue: "1250",
      currencyCode: "INR",
    },
    {
      campaignId: "campaign-009",
      campaignName: "Test Campaign",
      campaignStatus: "ENABLED",
      reportDate: "2026-12-16",
      impressions: "5000",
      clicks: "250",
      costMicros: "250000000",
      conversions: "25",
      conversionValue: "1250",
      currencyCode: "INR",
    },
  ];

  const result = calculateCampaignKPIs(metrics);

  expect(result.impressions).toBe(10000);
  expect(result.clicks).toBe(500);
  expect(result.cost).toBe(500);
  expect(result.conversions).toBe(50);
  expect(result.conversionValue).toBe(2500);
  expect(result.ctr).toBe(5);
  expect(result.averageCpc).toBe(1);
  expect(result.conversionRate).toBe(10);
  expect(result.cpa).toBe(10);
  expect(result.roas).toBe(5);
});

});
