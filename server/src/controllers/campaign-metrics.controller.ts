

import type { Request, Response } from "express";
import { prisma } from "../config/prisma.js";
import { listCampaignMetrics } from "../services/google-ads-api.service.js";

type GoogleAdsMetricsResult = {
  campaign?: {
    id?: string;
  };
  segments?: {
    date?: string;
  };
  metrics?: {
    impressions?: string;
    clicks?: string;
    costMicros?: string;
    conversions?: string;
    conversionsValue?: string;
  };
};

export async function syncCampaignMetrics(
  req: Request,
  res: Response
) {
  const userId = res.locals.userId;

  const accountId = Array.isArray(req.params.accountId)
    ? req.params.accountId[0]
    : req.params.accountId;

  if (!userId) {
    return res.status(401).json({
      success: false,
      message: "Authentication required",
    });
  }

  if (!/^[0-9a-fA-F-]{36}$/.test(accountId)) {
    return res.status(400).json({
      success: false,
      message: "Invalid account ID",
    });
  }

  try {
    const account = await prisma.adAccount.findFirst({
      where: {
        id: accountId,
        userId,
        provider: {
          in: ["google_ads", "demo"],
        },
        isManager: false,
      },
      select: {
        id: true,
        customerId: true,
        provider: true,
        managerCustomerId: true,
        currencyCode: true,
      },
    });

    if (!account) {
      return res.status(404).json({
        success: false,
        message: "Google Ads account not found",
      });
    }

    if (account.provider === "demo") {
      return res.status(400).json({
        success: false,
        message:
          "Demo metrics are already available. External synchronization is not required.",
      });
    }

    if (!account.managerCustomerId) {
      return res.status(400).json({
        success: false,
        message: "Manager Customer ID is missing",
      });
    }

    const response = await listCampaignMetrics(
      userId,
      account.customerId,
      account.managerCustomerId
    );

    const results: GoogleAdsMetricsResult[] =
      Array.isArray(response.results) ? response.results : [];

    let savedCount = 0;

    for (const result of results) {
      const campaignId = result.campaign?.id;
      const reportDate = result.segments?.date;
      const metrics = result.metrics;

      if (!campaignId || !reportDate || !metrics) {
        continue;
      }

      const campaign = await prisma.campaign.findUnique({
        where: {
          adAccountId_providerCampaignId_source: {
            adAccountId: account.id,
            providerCampaignId: String(campaignId),
            source: "GOOGLE_ADS",
          },
        },
        select: {
          id: true,
        },
      });

      if (!campaign) {
        continue;
      }

      const date = new Date(`${reportDate}T00:00:00.000Z`);

      await prisma.campaignMetric.upsert({
        where: {
          campaignId_reportDate_source: {
            campaignId: campaign.id,
            reportDate: date,
            source: "GOOGLE_ADS",
          },
        },
        create: {
          campaignId: campaign.id,
          reportDate: date,
          impressions: BigInt(metrics.impressions ?? "0"),
          clicks: BigInt(metrics.clicks ?? "0"),
          costMicros: BigInt(metrics.costMicros ?? "0"),
          currencyCode: account.currencyCode,
          conversions: metrics.conversions ?? null,
          conversionValue: metrics.conversionsValue ?? null,
          source: "GOOGLE_ADS",

        },
        update: {
          impressions: BigInt(metrics.impressions ?? "0"),
          clicks: BigInt(metrics.clicks ?? "0"),
          costMicros: BigInt(metrics.costMicros ?? "0"),
          currencyCode: account.currencyCode,
          conversions: metrics.conversions ?? null,
          conversionValue: metrics.conversionsValue ?? null,
          fetchedAt: new Date(),
        },
      });

      savedCount++;
    }

    await prisma.adAccount.update({
      where: {
        id: account.id,
      },
      data: {
        lastSyncedAt: new Date(),
      },
    });

    return res.status(200).json({
      success: true,
      message: "Campaign metrics sync completed",
      data: {
        accountId: account.id,
        totalRecordsFetched: results.length,
        totalRecordsSaved: savedCount,
      },
    });
  } catch (error) {
    console.error("Campaign metrics sync failed:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to sync campaign metrics",
    });
  }
}


export async function getCampaignMetrics(
  req: Request,
  res: Response
) {
  const userId = res.locals.userId;

  const accountId = Array.isArray(req.params.accountId)
    ? req.params.accountId[0]
    : req.params.accountId;

  if (!userId) {
    return res.status(401).json({
      success: false,
      message: "Authentication required",
    });
  }

  if (!/^[0-9a-fA-F-]{36}$/.test(accountId)) {
    return res.status(400).json({
      success: false,
      message: "Invalid account ID",
    });
  }

  try {
    const account = await prisma.adAccount.findFirst({
      where: {
        id: accountId,
        userId,
        provider: {
          in: ["google_ads", "demo"],
        },
        isManager: false,
      },
      select: {
        id: true,
        provider: true,
      },
    });

    if (!account) {
      return res.status(404).json({
        success: false,
        message: "Google Ads account not found",
      });
    }

    const startDate = new Date();
    startDate.setUTCDate(startDate.getUTCDate() - 30);
    startDate.setUTCHours(0, 0, 0, 0);

    const metrics = await prisma.campaignMetric.findMany({
      where: {
        campaign: {
          adAccountId: account.id,
        },
        reportDate: {
          gte: startDate,
        },
        source: account.provider === "demo" ? "DEMO" : "GOOGLE_ADS",
      },
      include: {
        campaign: {
          select: {
            providerCampaignId: true,
            name: true,
            status: true,
          },
        },
      },
      orderBy: {
        reportDate: "asc",
      },
    });

    const normalizedMetrics = metrics.map((metric) => ({
      campaignId: metric.campaign.providerCampaignId,
      campaignName: metric.campaign.name,
      campaignStatus: metric.campaign.status,
      reportDate: metric.reportDate.toISOString().slice(0, 10),
      impressions: metric.impressions.toString(),
      clicks: metric.clicks.toString(),
      costMicros: metric.costMicros?.toString() ?? null,
      conversions: metric.conversions?.toString() ?? null,
      conversionValue: metric.conversionValue?.toString() ?? null,
      currencyCode: metric.currencyCode,
    }));

    return res.status(200).json({
      success: true,
      data: {
        accountId: account.id,
        totalRecords: normalizedMetrics.length,
        metrics: normalizedMetrics,
      },
    });
  } catch (error) {
    console.error("Failed to retrieve campaign metrics:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve campaign metrics",
    });
  }
}
