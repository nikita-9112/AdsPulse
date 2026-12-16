
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useParams } from "react-router-dom";
import KPICards from "../analytics/KPICards";
import { calculateCampaignKPIs } from "../analytics/kpi.utils";

import { useGoogleAdsAccount } from "../accounts/GoogleAdsAccountContext";import PerformanceTrendChart from "../analytics/PerformanceTrendChart";
import CampaignInsights from "../insights/CampaignInsights";


import {
  getGoogleAdsCampaignDetails,
  type GoogleAdsCampaignDetails,
} from "../../services/googleAdsService";

function CampaignDetails() {
  const navigate = useNavigate();
  const { campaignId } = useParams<{ campaignId: string }>();
  const { selectedAccount } = useGoogleAdsAccount();
  

  const [details, setDetails] =
    useState<GoogleAdsCampaignDetails | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");


  useEffect(() => {
    let isActive = true;

    async function loadCampaignDetails() {
      if (!selectedAccount || !campaignId) {
        setDetails(null);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const data = await getGoogleAdsCampaignDetails(
          selectedAccount.id,
          campaignId
        );

        if (isActive) {
          setDetails(data);
        }
      } catch (error) {
        console.error("Failed to load campaign details:", error);

        if (isActive) {
          setError("Unable to load campaign details.");
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    }

    loadCampaignDetails();

    return () => {
      isActive = false;
    };
  }, [selectedAccount?.id, campaignId]);

  if (loading) {
    return <p className="p-6 text-gray-500">Loading campaign details...</p>;
  }

  if (error) {
    return <p className="p-6 text-red-600">{error}</p>;
  }

  if (!details) {
    return <p className="p-6 text-gray-500">Campaign not found.</p>;
  }

  const { campaign } = details;
  const campaignKPIs = calculateCampaignKPIs(details.metrics);

  return (
    <div className="space-y-6 p-6">

      <button
        onClick={() => navigate("/")}
        className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
      >
        ← Back to Dashboard
      </button>

      <button
        onClick={() =>
          navigate("/reports", {
            state: {
              reportType: "CAMPAIGN",
              campaignId: campaign.id,
            },
          })
        }
        className="inline-flex items-center gap-2 rounded-lg bg-[#1A73E8] px-4 py-2 text-sm font-medium text-white hover:bg-[#1765CC] transition-colors"
      >
        Generate Campaign Report
      </button>
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">
          {campaign.name}
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Campaign ID: {campaign.id}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-lg border border-gray-200 bg-white p-4">
          <p className="text-sm text-gray-500">Status</p>
          <p className="mt-2 font-semibold text-gray-900">
            {campaign.status ?? "—"}
          </p>
        </div>

        <div className="rounded-lg border border-gray-200 bg-white p-4">
          <p className="text-sm text-gray-500">Campaign Type</p>
          <p className="mt-2 font-semibold text-gray-900">
            {campaign.advertisingChannelType ?? "—"}
          </p>
        </div>

        <div className="rounded-lg border border-gray-200 bg-white p-4">
          <p className="text-sm text-gray-500">Currency</p>
          <p className="mt-2 font-semibold text-gray-900">
            {details.currencyCode ?? "—"}
          </p>
        </div>

        <div className="rounded-lg border border-gray-200 bg-white p-4">
          <p className="text-sm text-gray-500">Start Date</p>
          <p className="mt-2 font-semibold text-gray-900">
            {campaign.startDate?.slice(0, 10) ?? "—"}
          </p>
        </div>

        <div className="rounded-lg border border-gray-200 bg-white p-4">
          <p className="text-sm text-gray-500">End Date</p>
          <p className="mt-2 font-semibold text-gray-900">
            {campaign.endDate?.slice(0, 10) ?? "—"}
          </p>
        </div>

        <div className="rounded-lg border border-gray-200 bg-white p-4">
          <p className="text-sm text-gray-500">Available Metric Records</p>
          <p className="mt-2 font-semibold text-gray-900">
            {details.metrics.length}
          </p>
        </div>
      </div>

      <KPICards
        kpis={campaignKPIs}
        currencyCode={details.currencyCode}
      />

      <PerformanceTrendChart
        metrics={details.metrics}
        currencyCode={details.currencyCode}
      />

      <CampaignInsights
        accountId={selectedAccount!.id}
        campaignId={campaignId!}
      />
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            Daily Performance
          </h2>
          <p className="text-sm text-gray-500">
            Daily metrics for this campaign.
          </p>
        </div>

        {details.metrics.length === 0 ? (
          <div className="rounded-lg border border-gray-200 bg-white p-8 text-center">
            <p className="font-medium text-gray-700">
              No performance data available
            </p>
            <p className="mt-1 text-sm text-gray-500">
              Metrics will appear here once this campaign starts serving ads.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Impressions</th>
                  <th className="px-4 py-3">Clicks</th>
                  <th className="px-4 py-3">Cost</th>
                  <th className="px-4 py-3">Conversions</th>
                </tr>
              </thead>

              <tbody>
                {details.metrics.map((metric) => (
                  <tr
                    key={metric.reportDate}
                    className="border-t border-gray-100"
                  >
                    <td className="px-4 py-3">
                      {metric.reportDate.slice(0, 10)}
                    </td>
                    <td className="px-4 py-3">
                      {Number(metric.impressions).toLocaleString("en-IN")}
                    </td>
                    <td className="px-4 py-3">
                      {Number(metric.clicks).toLocaleString("en-IN")}
                    </td>
                    <td className="px-4 py-3">
                      {metric.costMicros === null
                        ? "—"
                        : new Intl.NumberFormat("en-IN", {
                            style: "currency",
                            currency: metric.currencyCode || details.currencyCode || "INR",
                          }).format(Number(metric.costMicros) / 1_000_000)}
                    </td>
                    <td className="px-4 py-3">
                      {metric.conversions ?? "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

    </div>

  );
}

export default CampaignDetails;
