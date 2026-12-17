
import type { Request, Response } from "express";

import { prisma } from "../config/prisma.js";
import { Prisma } from "../generated/prisma/client.js";

import {
  generateCampaignInsights,
  RULE_VERSION,
} from "../services/campaign-insight.service.js";


import type {
  UpdateInsightStatusInput,
} from "../validators/campaign-insight.validator.js";


export async function generateInsights(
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

  if (
    !campaignId ||
    !/^[0-9a-fA-F-]{36}$/.test(campaignId)
  ) {
    return res.status(400).json({
      success: false,
      message: "Invalid campaign ID",
    });
  }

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
      message: "Ad Account not found",
    });
  }
  
  const dataSource =
    account.provider === "demo" ? "DEMO" : "GOOGLE_ADS";

  try {
    const campaign = await prisma.campaign.findFirst({
      where: {
        id: campaignId,
        source: dataSource,
        adAccountId: account.id,
        adAccount: {
          id: accountId,
          userId,
          provider: {
            in: ["google_ads", "demo"],
          },
          isManager: false,
        },
      },
      include: {
        metrics: {
          where: {
            source: dataSource,
            reportDate: {
              gte: new Date(
                Date.now() - 30 * 24 * 60 * 60 * 1000
              ),
            },
          },
          orderBy: {
            reportDate: "asc",
          },
        },
      },
    });

    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: "Campaign not found",
      });
    }

    const metrics = campaign.metrics.map((metric) => ({
      impressions: Number(metric.impressions),
      clicks: Number(metric.clicks),
      conversions:
        metric.conversions === null
          ? null
          : Number(metric.conversions),
      ctr:
        Number(metric.impressions) > 0
          ? (Number(metric.clicks) / Number(metric.impressions)) * 100
          : null,
      conversionRate:
        metric.conversions !== null && Number(metric.clicks) > 0
          ? (Number(metric.conversions) / Number(metric.clicks)) * 100
          : null,
    }));

    const insights = generateCampaignInsights(metrics);

    const periodDates = campaign.metrics.map((metric) => metric.reportDate);

    if (periodDates.length === 0) {
      return res.status(200).json({
        success: true,
        message: "No performance data available for insight generation",
        data: {
          campaignId: campaign.providerCampaignId,
          totalInsights: 0,
          insights: [],
        },
      });
    }

    const periodFrom = new Date(
      Math.min(...periodDates.map((date) => date.getTime()))
    );

    const periodTo = new Date(
      Math.max(...periodDates.map((date) => date.getTime()))
    );

    const existingInsights = await prisma.campaignInsight.findMany({
      where: {
        campaignId: campaign.id,
        ruleVersion: RULE_VERSION,
        periodFrom,
        periodTo,
      
      },
    });
    const savedInsights = await prisma.$transaction(async (tx) => {
      const saved = [];
    
      for (const insight of insights) {
        const existing = existingInsights.find(
          (item) => item.insightType === insight.insightType
        );
    
        if (existing) {
          const updated = await tx.campaignInsight.update({
            where: { id: existing.id },
            data: {
              severity: insight.severity,
              title: insight.title,
              explanation: insight.explanation,
              evidence: insight.evidence,
            },
          });
    
          saved.push(updated);
        } else {
          const created = await tx.campaignInsight.create({
            data: {
              campaignId: campaign.id,
              insightType: insight.insightType,
              severity: insight.severity,
              title: insight.title,
              explanation: insight.explanation,
              ruleVersion: RULE_VERSION,
              evidence: insight.evidence,
              periodFrom,
              periodTo,
            },
          });
    
          saved.push(created);
        }
      }
    
      return saved;
    });

    return res.status(200).json({
      success: true,
      data: {
        campaignId: campaign.id,
        providerCampaignId: campaign.providerCampaignId,
        totalInsights: savedInsights.length,
        insights: savedInsights,
      },
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return res.status(200).json({
        success: true,
        message: "Insights have already been generated for this period.",
      });
    }
  
    console.error("Failed to generate campaign insights:", error);
  
    return res.status(500).json({
      success: false,
      message: "Unable to generate campaign insights",
    });
  }
}


export async function getCampaignInsights(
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

  if (
    !campaignId ||
    !/^[0-9a-fA-F-]{36}$/.test(campaignId)
  ) {
    return res.status(400).json({
      success: false,
      message: "Invalid campaign ID",
    });
  }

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
      message: "Ad Account not found",
    });
  }
  
  const dataSource =
    account.provider === "demo" ? "DEMO" : "GOOGLE_ADS";

  try {
    const campaign = await prisma.campaign.findFirst({
      where: {
        id: campaignId,
        adAccountId: account.id,
        source: dataSource,
        adAccount: {
          id: accountId,
          userId,
          provider: {
            in: ["google_ads", "demo"],
          },
          isManager: false,
        },
      },
      select: {
        id: true,
        providerCampaignId: true,
        name: true,
      },
    });

    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: "Campaign not found",
      });
    }

    const insights = await prisma.campaignInsight.findMany({
      where: {
        campaignId: campaign.id,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.status(200).json({
      success: true,
      data: {
        campaignId: campaign.id,
        providerCampaignId: campaign.providerCampaignId,
        campaignName: campaign.name,
        totalInsights: insights.length,
        insights,
      },
    });
  } catch (error) {
    console.error("Failed to fetch campaign insights:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch campaign insights",
    });
  }
}

export async function updateInsightStatus(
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

  const insightId = Array.isArray(req.params.insightId)
    ? req.params.insightId[0]
    : req.params.insightId;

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

  if (
    !campaignId ||
    !/^[0-9a-fA-F-]{36}$/.test(campaignId)
  ) {
    return res.status(400).json({
      success: false,
      message: "Invalid campaign ID",
    });
  }

  if (!insightId || !/^[0-9a-fA-F-]{36}$/.test(insightId)) {
    return res.status(400).json({
      success: false,
      message: "Invalid insight ID",
    });
  }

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
      message: "Ad Account not found",
    });
  }
  
  const dataSource =
    account.provider === "demo" ? "DEMO" : "GOOGLE_ADS";
  try {
    const campaign = await prisma.campaign.findFirst({
      where: {
        id: campaignId,
        adAccountId: account.id,
        source: dataSource,
        adAccount: {
          id: accountId,
          userId,
          provider: {
            in: ["google_ads", "demo"],
          },
          isManager: false,
        },
      },
      select: {
        id: true,
      },
    });

    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: "Campaign not found",
      });
    }

    const insight = await prisma.campaignInsight.findFirst({
      where: {
        id: insightId,
        campaignId: campaign.id,
      },
    });

    if (!insight) {
      return res.status(404).json({
        success: false,
        message: "Insight not found",
      });
    }

    if (insight.status !== "ACTIVE") {
      return res.status(409).json({
        success: false,
        message: "Only active insights can be updated",
      });
    }

    const input = req.body as UpdateInsightStatusInput;

    const updatedInsight = await prisma.campaignInsight.update({
      where: {
        id: insight.id,
      },
      data: {
        status: input.status,
      },
    });

    return res.status(200).json({
      success: true,
      message: "Insight status updated successfully",
      data: updatedInsight,
    });
  } catch (error) {
    console.error("Failed to update insight status:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update insight status",
    });
  }
}