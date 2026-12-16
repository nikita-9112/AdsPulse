import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  FileText,
  Download,
  Loader2,
  ArrowLeft,
} from "lucide-react";

import { useGoogleAdsAccount } from "../accounts/GoogleAdsAccountContext";
import GoogleAdsAccountSelector from "../accounts/GoogleAdsAccountSelector";

import {
  createReport,
  getReports,
  downloadReport,
  getGoogleAdsCampaigns,
} from "../../services/googleAdsService";

import type {
  GeneratedReport,
  ReportType,
  ReportFormat,
} from "../../services/googleAdsService";

export default function Reports() {
  const navigate = useNavigate();
  const location = useLocation();

  const navigationState = location.state as {
    reportType?: ReportType;
    campaignId?: string;
  } | null;

  const {
    selectedAccount,
    selectedAccountId,
    accountsLoading,
  } = useGoogleAdsAccount();

  const [reports, setReports] = useState<GeneratedReport[]>([]);
  const [campaigns, setCampaigns] = useState<any[]>([]);

  const [reportType, setReportType] =
    useState<ReportType>("ACCOUNT");

  const [format, setFormat] =
    useState<ReportFormat>("CSV");

  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const [selectedCampaignId, setSelectedCampaignId] =
    useState("");

  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");


  useEffect(() => {
    if (navigationState?.reportType) {
      setReportType(navigationState.reportType);
    }
  
    if (navigationState?.campaignId) {
      setSelectedCampaignId(navigationState.campaignId);
    }
  }, [navigationState?.reportType, navigationState?.campaignId]);

  const selectedCampaign = campaigns.find(
    (campaign) => campaign.id === selectedCampaignId
  );

  useEffect(() => {
    if (!selectedAccountId) {
      setReports([]);
      setCampaigns([]);
      return;
    }
  
    async function loadReports() {
      try {
        setLoading(true);
        setError("");
  
        const response = await getReports(selectedAccountId);
        setReports(response.reports);
      } catch (err) {
        console.error("Failed to load reports:", err);
        setError("Unable to load report history.");
      } finally {
        setLoading(false);
      }
    }
  
    async function loadCampaigns() {
      try {
        const response = await getGoogleAdsCampaigns(selectedAccountId);
        setCampaigns(response);
      } catch (err) {
        console.error("Failed to load campaigns:", err);
        setCampaigns([]);
      }
    }
  
    loadReports();
    loadCampaigns();
  }, [selectedAccountId]);


  async function handleGenerateReport() {
    if (!selectedAccountId) {
      setError("Please select an ad account.");
      return;
    }
  
    if (!dateFrom || !dateTo) {
      setError("Please select both start and end dates.");
      return;
    }
  
    if (dateFrom > dateTo) {
      setError("Start date cannot be after end date.");
      return;
    }
    const today = new Date().toISOString().split("T")[0];

    if (dateTo > today) {
      setError("End date cannot be in the future.");
      return;
    }
  
    if (dateFrom > today) {
      setError("Start date cannot be in the future.");
      return;
    }
    if (reportType === "CAMPAIGN" && !selectedCampaignId) {
      setError("Please select a campaign.");
      return;
    }
  
    try {
      setGenerating(true);
      setError("");
      setSuccess("");
  
      const payload = {
        reportType,
        format,
        dateFrom,
        dateTo,
        ...(reportType === "CAMPAIGN" && {
          campaignId: selectedCampaignId,
        }),
      };
  
      await createReport(selectedAccountId, payload);
  
      setSuccess("Report generated successfully!");
  
      const response = await getReports(selectedAccountId);
      setReports(response.reports);
    } catch (err: any) {
      console.error("Report generation failed:", err);
  
      setError(
        err.response?.data?.message ||
          "Failed to generate report. Please try again."
      );
    } finally {
      setGenerating(false);
    }
  }

  async function handleDownloadReport(report: GeneratedReport) {
    if (!selectedAccountId) return;
  
    try {
      setDownloadingId(report.id);
      setError("");
  
      const blob = await downloadReport(
        selectedAccountId,
        report.id
      );
  
      const url = window.URL.createObjectURL(blob);
  
      const link = document.createElement("a");
      link.href = url;
      link.download = `AdsPulse-Report-${report.id}.${report.format.toLowerCase()}`;
  
      document.body.appendChild(link);
      link.click();
  
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err: any) {
      console.error("Report download failed:", err);
  
      setError(
        err.response?.data?.message ||
          "Unable to download report."
      );
    } finally {
      setDownloadingId(null);
    }
  }

  
  return (
    <div className="min-h-screen bg-[#F8F9FA]">
      <div className="min-h-screen bg-[#F8F9FA]">
        <header className="bg-white border-b border-[#DADCE0]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

              <div className="flex items-center gap-3">
                <button
                  onClick={() => navigate("/")}
                  className="p-2 rounded-lg hover:bg-gray-100 transition"
                  title="Back to Dashboard"
                >
                  <ArrowLeft size={20} />
                </button>

                <div>
                  <h1 className="text-xl font-semibold text-[#202124]">
                    AdsPulse
                  </h1>
                  <p className="text-sm text-[#5F6368]">
                    Reports & Export
                  </p>
                </div>
              </div>

              <div className="w-full sm:w-72">
                <GoogleAdsAccountSelector />
              </div>

            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
          <div className="mb-8">
            <h2 className="text-2xl font-semibold text-[#202124]">
              Reports
            </h2>
            <p className="text-sm text-[#5F6368] mt-1">
              Generate and download campaign performance reports.
            </p>
          </div>

          <div className="bg-white border border-[#DADCE0] rounded-xl p-4 mb-6">
            <h3 className="text-sm font-semibold text-[#202124] mb-3">
              Report Context
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-[#5F6368]">Selected Account</p>
                <p className="mt-1 text-sm font-medium text-[#202124]">
                  {selectedAccount?.descriptiveName ||
                    selectedAccount?.customerId ||
                    "No account selected"}
                </p>
              </div>

              <div>
                <p className="text-xs text-[#5F6368]">Report Type</p>
                <p className="mt-1 text-sm font-medium text-[#202124]">
                  {reportType === "ACCOUNT" ? "Account Report" : "Campaign Report"}
                </p>
              </div>

              {reportType === "CAMPAIGN" && (
                <div className="sm:col-span-2">
                  <p className="text-xs text-[#5F6368]">Selected Campaign</p>
                  <p className="mt-1 text-sm font-medium text-[#202124]">
                    {selectedCampaign?.name || "Loading campaign..."}
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="bg-white border border-[#DADCE0] rounded-xl p-5 sm:p-6 mb-8">
            <div className="flex items-center gap-2 mb-6">
              <FileText className="text-[#1A73E8]" size={22} />
              <h3 className="text-lg font-semibold text-[#202124]">
                Generate New Report
              </h3>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-[#202124] mb-2">
                Report Type
              </label>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setReportType("ACCOUNT");
                    setSelectedCampaignId("");
                  }}
                  className={`px-4 py-2 rounded-lg border text-sm font-medium ${
                    reportType === "ACCOUNT"
                      ? "bg-blue-50 border-[#1A73E8] text-[#1A73E8]"
                      : "border-[#DADCE0] text-[#5F6368]"
                  }`}
                >
                  Account Report
                </button>

                <button
                  type="button"
                  onClick={() => setReportType("CAMPAIGN")}
                  className={`px-4 py-2 rounded-lg border text-sm font-medium ${
                    reportType === "CAMPAIGN"
                      ? "bg-blue-50 border-[#1A73E8] text-[#1A73E8]"
                      : "border-[#DADCE0] text-[#5F6368]"
                  }`}
                >
                  Campaign Report
                </button>
              </div>
            </div>

            {reportType === "CAMPAIGN" && (
              <div className="mb-6">
                <label className="block text-sm font-medium text-[#202124] mb-2">
                  Select Campaign
                </label>

                <select
                  value={selectedCampaignId}
                  onChange={(e) => setSelectedCampaignId(e.target.value)}
                  className="w-full border border-[#DADCE0] rounded-lg px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-200"
                >
                  <option value="">Choose a campaign</option>

                  {campaigns.map((campaign) => (
                    <option key={campaign.id} value={campaign.id}>
                      {campaign.name}
                    </option>
                  ))}
                </select>

                {campaigns.length === 0 && (
                  <p className="text-xs text-[#5F6368] mt-2">
                    No campaigns available for this account.
                  </p>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-6">
              <div>
                <label className="block text-sm font-medium text-[#202124] mb-2">
                  Start Date
                </label>

                <input
                  type="date"
                  value={dateFrom}
                  max={new Date().toLocaleDateString("en-CA")}
                  onChange={(e) => {
                    const newStartDate = e.target.value;
                    setDateFrom(newStartDate);
                  
                    if (dateTo && dateTo < newStartDate) {
                      setDateTo(newStartDate);
                    }
                  }}
                  className="w-full border border-[#DADCE0] rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#202124] mb-2">
                  End Date
                </label>

                <input
                  type="date"
                  value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                  min={dateFrom || undefined}
                  max={new Date().toLocaleDateString("en-CA")}
                  className="w-full border border-[#DADCE0] rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200"
                />
              </div>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-[#202124] mb-2">
                Report Format
              </label>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setFormat("CSV")}
                  className={`px-5 py-2 rounded-lg border text-sm font-medium ${
                    format === "CSV"
                      ? "bg-blue-50 border-[#1A73E8] text-[#1A73E8]"
                      : "border-[#DADCE0] text-[#5F6368]"
                  }`}
                >
                  CSV
                </button>

                <button
                  type="button"
                  onClick={() => setFormat("PDF")}
                  className={`px-5 py-2 rounded-lg border text-sm font-medium ${
                    format === "PDF"
                      ? "bg-blue-50 border-[#1A73E8] text-[#1A73E8]"
                      : "border-[#DADCE0] text-[#5F6368]"
                  }`}
                >
                  PDF
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={handleGenerateReport}
              disabled={generating || accountsLoading || !selectedAccountId}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-2.5 bg-[#1A73E8] hover:bg-blue-700 text-white rounded-lg text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              {generating ? (
                <>
                  <Loader2 size={17} className="animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <FileText size={17} />
                  Generate Report
                </>
              )}
            </button>
          </div>

          {error && (
            <div className="mb-6 p-4 rounded-lg bg-red-50 border border-red-200 text-sm text-[#D93025]">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-6 p-4 rounded-lg bg-green-50 border border-green-200 text-sm text-[#188038]">
              {success}
            </div>
          )}


          <div className="bg-white border border-[#DADCE0] rounded-xl p-5 sm:p-6">
            <div className="flex items-center gap-2 mb-6">
              <FileText className="text-[#1A73E8]" size={22} />
              <h3 className="text-lg font-semibold text-[#202124]">
                Report History
              </h3>
            </div>

            {loading ? (
              <div className="flex justify-center py-10">
                <Loader2 className="animate-spin text-[#1A73E8]" size={26} />
              </div>
            ) : reports.length === 0 ? (
              <div className="text-center py-10">
                <FileText
                  size={38}
                  className="mx-auto text-gray-400 mb-3"
                />
                <p className="text-[#202124] font-medium">
                  No reports generated yet
                </p>
                <p className="text-sm text-[#5F6368] mt-1">
                  Your generated reports will appear here.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead>
                    <tr className="border-b border-[#DADCE0] text-[#5F6368]">
                      <th className="py-3 pr-4 font-medium">Report Type</th>
                      <th className="py-3 pr-4 font-medium">Format</th>
                      <th className="py-3 pr-4 font-medium">Date Range</th>
                      <th className="py-3 pr-4 font-medium">Created</th>
                      <th className="py-3 pr-4 font-medium">Status</th>
                      <th className="py-3 font-medium">Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {reports.map((report) => (
                      <tr
                        key={report.id}
                        className="border-b border-[#DADCE0] last:border-0"
                      >
                        <td className="py-4 pr-4 text-[#202124]">
                          {report.reportType === "ACCOUNT"
                            ? "Account"
                            : "Campaign"}
                        </td>

                        <td className="py-4 pr-4 text-[#5F6368]">
                          {report.format}
                        </td>

                        <td className="py-4 pr-4 text-[#5F6368] whitespace-nowrap">
                          {report.dateFrom} – {report.dateTo}
                        </td>

                        <td className="py-4 pr-4 text-[#5F6368] whitespace-nowrap">
                          {new Date(report.createdAt).toLocaleDateString("en-IN")}
                        </td>

                        <td className="py-4 pr-4">
                          <span
                            className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                              report.status === "READY"
                                ? "bg-green-50 text-[#188038]"
                                : report.status === "FAILED"
                                ? "bg-red-50 text-[#D93025]"
                                : "bg-yellow-50 text-yellow-700"
                            }`}
                          >
                            {report.status}
                          </span>
                        </td>

                        <td className="py-4">
                          {report.status === "READY" && (
                            <button
                              type="button"
                              onClick={() => handleDownloadReport(report)}
                              disabled={downloadingId === report.id}
                              className="flex items-center gap-2 text-[#1A73E8] hover:text-blue-700 font-medium disabled:opacity-50"
                            >
                              {downloadingId === report.id ? (
                                <Loader2 size={16} className="animate-spin" />
                              ) : (
                                <Download size={16} />
                              )}

                              Download
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}