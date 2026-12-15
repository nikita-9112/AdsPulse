import { useEffect, useState } from "react";
import {
  getCampaignInsights,
  generateCampaignInsights,
  updateCampaignInsightStatus,
  type CampaignInsight,
} from "../../services/googleAdsService";

interface CampaignInsightsProps {
  accountId: string;
  campaignId: string;
}

function CampaignInsights({
  accountId,
  campaignId,
}: CampaignInsightsProps) {
  const [insights, setInsights] = useState<CampaignInsight[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function loadInsights() {
    try {
      setLoading(true);
      setError("");

      const data = await getCampaignInsights(accountId, campaignId);
      setInsights(data.insights);
    } catch (error) {
      console.error("Failed to load campaign insights:", error);
      setError("Unable to load campaign insights.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadInsights();
  }, [accountId, campaignId]);

  async function handleGenerateInsights() {
    try {
      setGenerating(true);
      setError("");

      await generateCampaignInsights(accountId, campaignId);
      await loadInsights();
    } catch (error) {
      console.error("Failed to generate insights:", error);
      setError("Unable to generate insights. Please try again.");
    } finally {
      setGenerating(false);
    }
  }

  async function handleStatusUpdate(
    insightId: string,
    status: "REVIEWED" | "DISMISSED"
  ) {
    try {
      setUpdatingId(insightId);
      setError("");

      await updateCampaignInsightStatus(
        accountId,
        campaignId,
        insightId,
        status
      );

      await loadInsights();
    } catch (error) {
      console.error("Failed to update insight:", error);
      setError("Unable to update insight status.");
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <section className="rounded-xl border border-[#DADCE0] bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-[#202124]">
            Campaign Insights
          </h2>
          <p className="mt-1 text-sm text-[#5F6368]">
            Rule-based observations about campaign performance.
          </p>
        </div>

        <button
          onClick={handleGenerateInsights}
          disabled={generating || loading}
          className="rounded-lg bg-[#1A73E8] px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {generating ? "Generating..." : "Generate Insights"}
        </button>
      </div>

      {error && (
        <p className="mt-4 text-sm text-[#D93025]">{error}</p>
      )}

      {loading ? (
        <p className="mt-5 text-sm text-[#5F6368]">
          Loading insights...
        </p>
      ) : insights.length === 0 ? (
        <p className="mt-5 rounded-lg bg-[#F8F9FA] p-4 text-sm text-[#5F6368]">
          No insights available yet. Generate insights to analyze this
          campaign.
        </p>
      ) : (
        <div className="mt-5 space-y-4">
          {insights.map((insight) => (
            <div
              key={insight.id}
              className="rounded-lg border border-[#DADCE0] p-4"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                    insight.severity === "WARNING"
                      ? "bg-red-50 text-[#D93025]"
                      : "bg-blue-50 text-[#1A73E8]"
                  }`}
                >
                  {insight.severity}
                </span>

                <span className="text-xs text-[#5F6368]">
                  {insight.status}
                </span>
              </div>

              <h3 className="mt-3 font-semibold text-[#202124]">
                {insight.title}
              </h3>

              <p className="mt-2 text-sm leading-6 text-[#5F6368]">
                {insight.explanation}
              </p>

              <div className="mt-3 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
                <div>
                  <p className="text-xs text-[#5F6368]">Impressions</p>
                  <p className="font-medium text-[#202124]">
                    {insight.evidence.impressions.toLocaleString("en-IN")}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-[#5F6368]">Clicks</p>
                  <p className="font-medium text-[#202124]">
                    {insight.evidence.clicks.toLocaleString("en-IN")}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-[#5F6368]">CTR</p>
                  <p className="font-medium text-[#202124]">
                    {insight.evidence.ctr == null
                      ? "—"
                      : `${insight.evidence.ctr.toFixed(2)}%`}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-[#5F6368]">Conversions</p>
                  <p className="font-medium text-[#202124]">
                    {insight.evidence.conversions ?? "—"}
                  </p>
                </div>
              </div>

              <p className="mt-3 text-xs text-[#5F6368]">
                Period: {insight.periodFrom} to {insight.periodTo}
              </p>

              {insight.status === "ACTIVE" && (
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    onClick={() =>
                      handleStatusUpdate(insight.id, "REVIEWED")
                    }
                    disabled={updatingId === insight.id}
                    className="rounded-lg border border-[#DADCE0] px-3 py-1.5 text-sm text-[#202124] hover:bg-[#F8F9FA] disabled:opacity-50"
                  >
                    Review
                  </button>

                  <button
                    onClick={() =>
                      handleStatusUpdate(insight.id, "DISMISSED")
                    }
                    disabled={updatingId === insight.id}
                    className="rounded-lg border border-[#DADCE0] px-3 py-1.5 text-sm text-[#5F6368] hover:bg-[#F8F9FA] disabled:opacity-50"
                  >
                    Dismiss
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default CampaignInsights;