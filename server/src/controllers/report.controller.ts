import type { Request, Response } from "express";
import { prisma } from "../config/prisma.js";
import {
  generateCsvReport,
  generatePdfReport,
} from "../services/report.service.js";
import { randomUUID } from "node:crypto";
import { uploadReport } from "../services/cloudinary-storage.service.js";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { getReportDownloadUrl } from "../services/cloudinary-storage.service.js";
import type { ReadableStream as NodeReadableStream } from "node:stream/web";


export async function createReport(
  req: Request,
  res: Response
) {
  const userId = res.locals.userId;

  const accountId = Array.isArray(req.params.accountId)
    ? req.params.accountId[0]
    : req.params.accountId;

  const { reportType, format, dateFrom, dateTo, campaignId } = req.body;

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

  if (!["ACCOUNT", "CAMPAIGN"].includes(reportType)) {
    return res.status(400).json({
      success: false,
      message: "Invalid report type",
    });
  }

  if (!["CSV", "PDF"].includes(format)) {
    return res.status(400).json({
      success: false,
      message: "Invalid report format",
    });
  }

  if (
    typeof dateFrom !== "string" ||
    typeof dateTo !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(dateFrom) ||
    !/^\d{4}-\d{2}-\d{2}$/.test(dateTo)
  ) {
    return res.status(400).json({
      success: false,
      message: "Dates must be in YYYY-MM-DD format",
    });
  }

  const from = new Date(`${dateFrom}T00:00:00.000Z`);
  const to = new Date(`${dateTo}T00:00:00.000Z`);

  if (
    Number.isNaN(from.getTime()) ||
    Number.isNaN(to.getTime()) ||
    from.toISOString().slice(0, 10) !== dateFrom ||
    to.toISOString().slice(0, 10) !== dateTo ||
    from > to
  ) {
    return res.status(400).json({
      success: false,
      message: "Invalid date range",
    });
  }

  if (reportType === "CAMPAIGN" && !campaignId) {
    return res.status(400).json({
      success: false,
      message: "Campaign ID is required for campaign reports",
    });
  }

  if (reportType === "ACCOUNT" && campaignId) {
    return res.status(400).json({
      success: false,
      message: "Campaign ID is not allowed for account reports",
    });
  }

  // Account ownership and report generation 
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
        currencyCode: true,
      },
    });

    if (!account) {
      return res.status(404).json({
        success: false,
        message: "Ad account not found",
      });
    }

    let campaign = null;

    if (reportType === "CAMPAIGN") {
      if (
        typeof campaignId !== "string" ||
        !/^[0-9a-fA-F-]{36}$/.test(campaignId)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid campaign ID",
        });
      }

      campaign = await prisma.campaign.findFirst({
        where: {
          id: campaignId,
          adAccountId: account.id,
          source: account.provider === "demo" ? "DEMO" : "GOOGLE_ADS",
        },
        select: {
          id: true,
          name: true,
        },
      });

      if (!campaign) {
        return res.status(404).json({
          success: false,
          message: "Campaign not found in this ad account",
        });
      }
    }

    // Report data generation
    const metrics = await prisma.campaignMetric.findMany({
      where: {
        campaign: {
          adAccountId: account.id,
          source: account.provider === "demo" ? "DEMO" : "GOOGLE_ADS",
          ...(reportType === "CAMPAIGN" && campaign
            ? { id: campaign.id }
            : {}),
        },
        reportDate: {
          gte: from,
          lte: to,
        },
      },
      include: {
        campaign: {
          select: {
            id: true,
            name: true,
            providerCampaignId: true,
          },
        },
      },
      orderBy: [
        { reportDate: "asc" },
        { campaign: { name: "asc" } },
      ],
    });

    if (metrics.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No campaign metrics found for the selected date range",
      });
    }

    const reportRows = metrics.map((metric) => {
      const impressions = Number(metric.impressions);
      const clicks = Number(metric.clicks);
      const cost =
        metric.costMicros !== null
          ? Number(metric.costMicros) / 1_000_000
          : null;

      const conversions =
        metric.conversions !== null
          ? Number(metric.conversions)
          : null;

      const conversionValue =
        metric.conversionValue !== null
          ? Number(metric.conversionValue)
          : null;

      return {
        date: metric.reportDate.toISOString().slice(0, 10),
        campaignId: metric.campaign.providerCampaignId,
        campaignName: metric.campaign.name,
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
          cost > 0 &&
          conversionValue !== null
            ? conversionValue / cost
            : null,
      };
    });

    const reportId = randomUUID();

    const title =
      reportType === "ACCOUNT"
        ? "Account Performance Report"
        : `Campaign Report - ${campaign!.name}`;

        const reportBuffer =
        format === "CSV"
          ? await generateCsvReport(reportRows)
          : await generatePdfReport(
              reportRows,
              title,
              dateFrom,
              dateTo,
              account.currencyCode || "INR"
            );
      
      const storageKey = await uploadReport(
        reportBuffer,
        reportId,
        format.toLowerCase() as "csv" | "pdf"
      );

    // to store in database
    const report = await prisma.generatedReport.create({
      data: {
        id: reportId,
        userId,
        adAccountId: account.id,
        reportType,
        format,
        dateFrom: from,
        dateTo: to,
        storageKey,
        status: "READY",
      },
      select: {
        id: true,
        reportType: true,
        format: true,
        dateFrom: true,
        dateTo: true,
        status: true,
        createdAt: true,
      },
    });

    return res.status(201).json({
      success: true,
      message: "Report generated successfully",
      data: {
        ...report,
        downloadUrl: `/api/accounts/${account.id}/reports/${report.id}/download`,
      },
    });
  } catch (error) {
    console.error("Failed to create report:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create report",
    });
  }
}

export async function downloadReport(
  req: Request,
  res: Response
) {
  const userId = res.locals.userId;

  const accountId = Array.isArray(req.params.accountId)
    ? req.params.accountId[0]
    : req.params.accountId;

  const reportId = Array.isArray(req.params.reportId)
    ? req.params.reportId[0]
    : req.params.reportId;

  if (!userId) {
    return res.status(401).json({
      success: false,
      message: "Authentication required",
    });
  }

  if (
    !accountId ||
    !/^[0-9a-fA-F-]{36}$/.test(accountId) ||
    !reportId ||
    !/^[0-9a-fA-F-]{36}$/.test(reportId)
  ) {
    return res.status(400).json({
      success: false,
      message: "Invalid account or report ID",
    });
  }

  try {
    const report = await prisma.generatedReport.findFirst({
      where: {
        id: reportId,
        userId,
        adAccountId: accountId,
        status: "READY",
      },
      select: {
        id: true,
        format: true,
        storageKey: true,
      },
    });

    if (!report || !report.storageKey) {
      return res.status(404).json({
        success: false,
        message: "Report not found",
      });
    }

const expectedStorageKey = `adspulse/reports/${report.id}.${report.format.toLowerCase()}`;


    if (report.storageKey !== expectedStorageKey) {
      return res.status(400).json({
        success: false,
        message: "Invalid report file reference",
      });
    }

    const format = report.format.toLowerCase() as "csv" | "pdf";

    const downloadUrl = getReportDownloadUrl(
      report.storageKey,
      format
    );

    const cloudinaryResponse = await fetch(downloadUrl);

    if (!cloudinaryResponse.ok || !cloudinaryResponse.body) {
      console.log("bad response from cloudinary");
      return res.status(502).json({
        success: false,
        message: "Unable to retrieve report from storage",
      });
    }

    res.setHeader(
      "Content-Type",
      format === "pdf"
        ? "application/pdf"
        : "text/csv; charset=utf-8"
    );

    res.setHeader(
      "Content-Disposition",
      `attachment; filename="AdsPulse-Report-${report.id}.${format}"`
    );

    const contentLength = cloudinaryResponse.headers.get("content-length");

    if (contentLength) {
      res.setHeader("Content-Length", contentLength);
    }

    await pipeline(
      Readable.fromWeb(
        cloudinaryResponse.body as unknown as NodeReadableStream
      ),
      res
    );
  } catch (error) {
    console.error("Failed to download report:", error);

    console.log("report download error: ", error);
    if (res.headersSent) {
      res.destroy();
      return;
    }

    return res.status(500).json({
      success: false,
      message: "Unable to download report",
    });
  }
}


export async function getReports(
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
      },
    });

    if (!account) {
      return res.status(404).json({
        success: false,
        message: "Ad account not found",
      });
    }

    const reports = await prisma.generatedReport.findMany({
      where: {
        userId,
        adAccountId: account.id,
      },
      orderBy: {
        createdAt: "desc",
      },
      select: {
        id: true,
        reportType: true,
        format: true,
        dateFrom: true,
        dateTo: true,
        status: true,
        createdAt: true,
      },
    });

    return res.status(200).json({
      success: true,
      data: {
        totalReports: reports.length,
        reports: reports.map((report) => ({
          ...report,
          downloadUrl:
            report.status === "READY"
              ? `/api/accounts/${account.id}/reports/${report.id}/download`
              : null,
        })),
      },
    });
  } catch (error) {
    console.error("Failed to fetch reports:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch reports",
    });
  }
}