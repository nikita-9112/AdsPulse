
import { useEffect, useState } from "react";

import { useGoogleAdsAccount } from "../accounts/GoogleAdsAccountContext";

import {
  getCampaignMetrics,
  syncCampaignMetrics,
  type CampaignMetric,
} from "../../services/googleAdsService";

import KPICards from "../analytics/KPICards";
import { calculateCampaignKPIs } from "../analytics/kpi.utils";
import PerformanceTrendChart from "../analytics/PerformanceTrendChart";

export default function CampaignPerformance() {
  const { selectedAccount } = useGoogleAdsAccount();

  const [metrics, setMetrics] = useState<CampaignMetric[]>([]);
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const kpis = calculateCampaignKPIs(metrics);

  async function loadMetrics(accountId: string) {
    try {
      setLoading(true);
      setError("");

      const data = await getCampaignMetrics(accountId);

      setMetrics(data);
    } catch (error) {
      console.error("Failed to load campaign metrics:", error);
      setError("Unable to load campaign performance data.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (selectedAccount) {
      loadMetrics(selectedAccount.id);
    } else {
      setMetrics([]);
    }
  }, [selectedAccount]);

  async function handleSync() {
    if (!selectedAccount) return;

    try {
      setSyncing(true);
      setError("");
      setMessage("");

      const result = await syncCampaignMetrics(selectedAccount.id);

      await loadMetrics(selectedAccount.id);

      setMessage(
        `Sync completed. ${result.totalRecordsSaved} metric records saved.`
      );
    } catch (error) {
      console.error("Campaign metrics sync failed:", error);
      setError("Unable to synchronize campaign metrics.");
    } finally {
      setSyncing(false);
    }
  }

  if (!selectedAccount) {
    return (
      <p className="text-sm text-gray-600">
        Select a Google Ads Client Account to view campaign performance.
      </p>
    );
  }

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            Campaign Performance
          </h2>
          <p className="text-sm text-gray-500">
            Daily performance for the selected Google Ads account.
          </p>
        </div>

        <button
          onClick={handleSync}
          disabled={syncing}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {syncing ? "Syncing..." : "Sync Metrics"}
        </button>
      </div>
      <KPICards
        kpis={kpis}
        currencyCode={selectedAccount.currencyCode}
      />

      <PerformanceTrendChart
        metrics={metrics}
        currencyCode={selectedAccount.currencyCode}
      />

      {error && (
        <p className="text-sm text-red-600">{error}</p>
      )}

      {message && (
        <p className="text-sm text-green-700">{message}</p>
      )}

      {loading ? (
        <p className="text-sm text-gray-500">
          Loading campaign metrics...
        </p>
      ) : metrics.length === 0 ? (
        <p className="rounded-lg border border-gray-200 bg-white p-6 text-center text-sm text-gray-500">
          No campaign performance data available yet.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Campaign</th>
                <th className="px-4 py-3">Impressions</th>
                <th className="px-4 py-3">Clicks</th>
                <th className="px-4 py-3">Cost</th>
                <th className="px-4 py-3">Conversions</th>
              </tr>
            </thead>

            <tbody>
              {metrics.map((metric, index) => (
                <tr
                  key={`${metric.campaignId}-${metric.reportDate}-${index}`}
                  className="border-t border-gray-100"
                >
                  <td className="px-4 py-3">{metric.reportDate}</td>
                  <td className="px-4 py-3 font-medium text-gray-900">
                    {metric.campaignName}
                  </td>
                  <td className="px-4 py-3">{metric.impressions}</td>
                  <td className="px-4 py-3">{metric.clicks}</td>
                  <td className="px-4 py-3">
                    {metric.costMicros === null
                      ? "—"
                      : `${metric.currencyCode ?? ""} ${(
                          Number(metric.costMicros) / 1_000_000
                        ).toFixed(2)}`}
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
  );
}
