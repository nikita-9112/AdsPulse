
import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});


export async function startGoogleAdsOAuth(): Promise<string> {
  const response = await api.post(
    "/google-ads/oauth/start",
    {}
  );

  return response.data.authorizationUrl as string;
}



export interface GoogleAdsAccount {
  id: string;
  customerId: string;
  descriptiveName: string | null;
  currencyCode: string | null;
  timeZone: string | null;
  connectionStatus: "CONNECTED" | "DISCONNECTED" | "ERROR";
  isManager: boolean;
  managerCustomerId: string | null;
  googleAdsStatus: string | null;
  isTestAccount: boolean;
  lastSyncedAt: string | null;
  provider: "google_ads" | "demo";
}


export interface CampaignMetric {
  campaignId: string;
  campaignName: string;
  campaignStatus: string | null;
  reportDate: string;
  impressions: string;
  clicks: string;
  costMicros: string | null;
  conversions: string | null;
  conversionValue: string | null;
  currencyCode: string | null;
}

export async function getSavedGoogleAdsAccounts(): Promise<
  GoogleAdsAccount[]
> {
  const response = await api.get("/google-ads/accounts");

  return response.data.data as GoogleAdsAccount[];
}



export async function syncCampaignMetrics(accountId: string) {
  const response = await api.post(
    `/accounts/${accountId}/metrics/sync`
  );

  return response.data.data;
}

export async function getCampaignMetrics(
  accountId: string
): Promise<CampaignMetric[]> {
  const response = await api.get(
    `/accounts/${accountId}/metrics`
  );

  return response.data.data.metrics as CampaignMetric[];
}


export interface GoogleAdsCampaign {
  id: string;
  providerCampaignId: string;
  name: string;
  status: string | null;
  advertisingChannelType: string | null;
  startDate: string | null;
  endDate: string | null;
}

export async function getGoogleAdsCampaigns(
  accountId: string
): Promise<GoogleAdsCampaign[]> {
  const response = await api.get(
    `/accounts/${accountId}/campaigns`
  );

  return response.data.data.campaigns as GoogleAdsCampaign[];
}


export interface GoogleAdsCampaignDetails {
  accountId: string;
  customerId: string;
  currencyCode: string | null;

  campaign: {
    id: string;
    name: string;
    status: string | null;
    advertisingChannelType: string | null;
    startDate: string | null;
    endDate: string | null;
  };

  metrics: CampaignMetric[];
}

export async function getGoogleAdsCampaignDetails(
  accountId: string,
  campaignId: string
): Promise<GoogleAdsCampaignDetails> {
  const response = await api.get(
    `/accounts/${accountId}/campaigns/${campaignId}`
  );

  return response.data.data as GoogleAdsCampaignDetails;
}



export type CampaignInsightStatus =
  | "ACTIVE"
  | "REVIEWED"
  | "DISMISSED";

export type CampaignInsightSeverity = "INFO" | "WARNING";

export interface CampaignInsightEvidence {
  impressions: number;
  clicks: number;
  conversions: number | null;
  ctr: number | null;
  conversionRate: number | null;
}

export interface CampaignInsight {
  id: string;
  campaignId: string;
  insightType: string;
  severity: CampaignInsightSeverity;
  title: string;
  explanation: string;
  ruleVersion: string;
  evidence: CampaignInsightEvidence;
  periodFrom: string;
  periodTo: string;
  status: CampaignInsightStatus;
  createdAt: string;
}

export interface CampaignInsightsResponse {
  campaignId: string;
  campaignName: string;
  totalInsights: number;
  insights: CampaignInsight[];
}



export interface CampaignInsightEvidence {
  impressions: number;
  clicks: number;
  conversions: number | null;
  ctr: number | null;
  conversionRate: number | null;
}

export interface CampaignInsight {
  id: string;
  campaignId: string;
  insightType: string;
  severity: "INFO" | "WARNING";
  title: string;
  explanation: string;
  ruleVersion: string;
  evidence: CampaignInsightEvidence;
  periodFrom: string;
  periodTo: string;
  status: "ACTIVE" | "REVIEWED" | "DISMISSED";
  createdAt: string;
}

export interface CampaignInsightsResponse {
  campaignId: string;
  campaignName: string;
  totalInsights: number;
  insights: CampaignInsight[];
}

// Get saved insights
export async function getCampaignInsights(
  accountId: string,
  campaignId: string
): Promise<CampaignInsightsResponse> {
  const response = await api.get(
    `/accounts/${accountId}/campaigns/${campaignId}/insights`
  );

  return response.data.data as CampaignInsightsResponse;
}

// Generate new insights
export async function generateCampaignInsights(
  accountId: string,
  campaignId: string
) {
  const response = await api.post(
    `/accounts/${accountId}/campaigns/${campaignId}/insights/generate`
  );

  return response.data.data as {
    campaignId: string;
    totalInsights: number;
    insights: CampaignInsight[];
  };
}

// Update insight status
export async function updateCampaignInsightStatus(
  accountId: string,
  campaignId: string,
  insightId: string,
  status: "REVIEWED" | "DISMISSED"
): Promise<CampaignInsight> {
  const response = await api.patch(
    `/accounts/${accountId}/campaigns/${campaignId}/insights/${insightId}/status`,
    { status }
  );

  return response.data.data as CampaignInsight;
}

// report services:

export type ReportType = "ACCOUNT" | "CAMPAIGN";
export type ReportFormat = "CSV" | "PDF";
export type ReportStatus = "QUEUED" | "READY" | "FAILED";

export interface GeneratedReport {
  id: string;
  reportType: ReportType;
  format: ReportFormat;
  dateFrom: string;
  dateTo: string;
  status: ReportStatus;
  createdAt: string;
  downloadUrl: string | null;
}

export interface CreateReportPayload {
  reportType: ReportType;
  format: ReportFormat;
  dateFrom: string;
  dateTo: string;
  campaignId?: string;
}

export interface ReportsHistoryResponse {
  totalReports: number;
  reports: GeneratedReport[];
}

// Generate a new report
export async function createReport(
  accountId: string,
  payload: CreateReportPayload
) {
  const response = await api.post(
    `/accounts/${accountId}/reports`,
    payload
  );

  return response.data.data as GeneratedReport & {
    downloadUrl: string;
  };
}

// Get report history
export async function getReports(
  accountId: string
): Promise<ReportsHistoryResponse> {
  const response = await api.get(
    `/accounts/${accountId}/reports`
  );

  return response.data.data as ReportsHistoryResponse;
}

// Download generated report
export async function downloadReport(
  accountId: string,
  reportId: string
): Promise<Blob> {
  const response = await api.get(
    `/accounts/${accountId}/reports/${reportId}/download`,
    {
      responseType: "blob",
    }
  );

  return response.data as Blob;
}