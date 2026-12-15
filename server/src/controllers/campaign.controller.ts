import type { Request, Response } from "express";

import { prisma } from "../config/prisma.js";
import { listCampaigns } from "../services/google-ads-api.service.js";

export async function getCampaigns(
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

  if (!accountId || !/^[0-9a-fA-F-]{36}$/.test(accountId)) {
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
        managerCustomerId: true,
        provider: true,
      },
    });

    if (!account) {
      return res.status(404).json({
        success: false,
        message: "Google Ads Client Account not found",
      });
    }

    // Handle Demo Account
    if (account.provider === "demo") {
      const demoCampaigns = await prisma.campaign.findMany({
        where: {
          adAccountId: account.id,
          source: "DEMO",
        },
        select: {
          providerCampaignId: true,
          name: true,
          status: true,
          advertisingChannelType: true,
          startDate: true,
          endDate: true,
        },
        orderBy: {
          name: "asc",
        },
      });

      const normalizedCampaigns = demoCampaigns.map((campaign) => ({
        id: campaign.providerCampaignId,
        name: campaign.name,
        status: campaign.status,
        advertisingChannelType: campaign.advertisingChannelType,
        startDate: campaign.startDate?.toISOString().slice(0, 10) ?? null,
        endDate: campaign.endDate?.toISOString().slice(0, 10) ?? null,
      }));

      return res.status(200).json({
        success: true,
        data: {
          accountId: account.id,
          customerId: account.customerId,
          totalCampaigns: normalizedCampaigns.length,
          campaigns: normalizedCampaigns,
        },
      });
    }

    if (!account.managerCustomerId) {
      return res.status(400).json({
        success: false,
        message: "Manager Account information is missing",
      });
    }

    const campaigns = await listCampaigns(
      userId,
      account.customerId,
      account.managerCustomerId
    );

    type GoogleAdsCampaignResult = {
      campaign?: {
        id?: string;
        name?: string;
        status?: string;
        advertisingChannelType?: string;
        startDateTime?: string;
        endDateTime?: string;
      };
    };
    const campaignResults: GoogleAdsCampaignResult[] =
    Array.isArray(campaigns.results)
      ? campaigns.results
      : [];

    for (const result of campaignResults) {
      const campaign = result.campaign;

      if (!campaign?.id || !campaign.name) {
        continue;
      }

      const startDate = campaign.startDateTime
        ? new Date(`${campaign.startDateTime.slice(0, 10)}T00:00:00.000Z`)
        : null;

      const endDate = campaign.endDateTime
        ? new Date(`${campaign.endDateTime.slice(0, 10)}T00:00:00.000Z`)
        : null;

      await prisma.campaign.upsert({
        where: {
          adAccountId_providerCampaignId_source: {
            adAccountId: account.id,
            providerCampaignId: String(campaign.id),
            source: "GOOGLE_ADS",
          },
        },
        create: {
          adAccountId: account.id,
          providerCampaignId: String(campaign.id),
          name: campaign.name,
          status: campaign.status ?? null,
          advertisingChannelType:
            campaign.advertisingChannelType ?? null,
          startDate,
          endDate,
          source: "GOOGLE_ADS",
        },
        update: {
          name: campaign.name,
          status: campaign.status ?? null,
          advertisingChannelType:
            campaign.advertisingChannelType ?? null,
          startDate,
          endDate,
        },
      });
    }

   

    const normalizedCampaigns = campaignResults.flatMap((result) => {
      const campaign = result.campaign;
    
      if (!campaign?.id || !campaign.name) {
        return [];
      }
    
      return [
        {
          id: String(campaign.id),
          name: campaign.name,
          status: campaign.status ?? null,
          advertisingChannelType:
            campaign.advertisingChannelType ?? null,
          startDate: campaign.startDateTime?.slice(0, 10) ?? null,
          endDate: campaign.endDateTime?.slice(0, 10) ?? null,
        },
      ];
    });
    return res.status(200).json({
      success: true,
      data: {
        accountId: account.id,
        customerId: account.customerId,
        totalCampaigns: normalizedCampaigns.length,
        campaigns: normalizedCampaigns,
      },
    });
  } catch (error) {
    console.error("Failed to retrieve campaigns:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve campaigns",
    });
  }
}


export async function getCampaignDetails(
  req: Request,
  res: Response
) {
  const userId = res.locals.userId;

  const accountId = Array.isArray(req.params.accountId)
    ? req.params.accountId[0]
    : req.params.accountId;

  const campaignId = Array.isArray(req.params.campaignId)
    ? req.params.campaignId[0]
    : req.params.campaignId;

  if (!userId) {
    return res.status(401).json({
      success: false,
      message: "Authentication required",
    });
  }

  if (!accountId || !/^[0-9a-fA-F-]{36}$/.test(accountId)) {
    return res.status(400).json({
      success: false,
      message: "Invalid account ID",
    });
  }

  if (!campaignId || !/^\d+$/.test(campaignId)) {
    return res.status(400).json({
      success: false,
      message: "Invalid campaign ID",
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
        customerId: true,
        currencyCode: true,
      },
    });

    if (!account) {
      return res.status(404).json({
        success: false,
        message: "Google Ads Client Account not found",
      });
    }
    const dataSource =
  account.provider === "demo" ? "DEMO" : "GOOGLE_ADS";

    const campaign = await prisma.campaign.findFirst({
      where: {
        adAccountId: account.id,
        providerCampaignId: campaignId,
        source: dataSource,
      },
      include: {
        metrics: {
          where: {
            source: dataSource,
          },
          orderBy: {
            reportDate: "desc",
          },
          take: 30,
        },
      },
    });

    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: "Campaign not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        accountId: account.id,
        customerId: account.customerId,
        currencyCode: account.currencyCode,
        campaign: {
          id: campaign.providerCampaignId,
          name: campaign.name,
          status: campaign.status,
          advertisingChannelType:
            campaign.advertisingChannelType,
          startDate: campaign.startDate,
          endDate: campaign.endDate,
        },
        metrics: campaign.metrics.map((metric) => ({
          reportDate: metric.reportDate,
          impressions: metric.impressions.toString(),
          clicks: metric.clicks.toString(),
          costMicros: metric.costMicros?.toString() ?? null,
          conversions: metric.conversions?.toString() ?? null,
          conversionValue:
            metric.conversionValue?.toString() ?? null,
          currencyCode: metric.currencyCode,
        })),
      },
    });
  } catch (error) {
    console.error("Failed to retrieve campaign details:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve campaign details",
    });
  }
}
