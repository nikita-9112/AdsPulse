import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useGoogleAdsAccount } from "../accounts/GoogleAdsAccountContext";

import {
  getGoogleAdsCampaigns,
  type GoogleAdsCampaign,
} from "../../services/googleAdsService";

export default function CampaignList() {
  const navigate = useNavigate();
  const { selectedAccount } = useGoogleAdsAccount();

  const [campaigns, setCampaigns] = useState<GoogleAdsCampaign[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadCampaigns() {
      if (!selectedAccount) {
        setCampaigns([]);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const data = await getGoogleAdsCampaigns(selectedAccount.id);

        setCampaigns(data);
      } catch (error) {
        console.error("Failed to load campaigns:", error);
        setError("Unable to load campaigns.");
      } finally {
        setLoading(false);
      }
    }

    loadCampaigns();
  }, [selectedAccount]);

  if (!selectedAccount) {
    return <p className="text-sm text-gray-500">Select a Google Ads Client Account to view campaigns.</p>;
  }

  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold text-gray-900">
          Campaigns
        </h2>
        <p className="text-sm text-gray-500">
          Campaigns retrieved from your Google Ads account.
        </p>
      </div>

      {loading ? (
        <p className="text-sm text-gray-500">Loading campaigns...</p>
      ) : error ? (
        <p className="text-sm text-red-600">{error}</p>
      ) : campaigns?.length === 0 ? (
        <div className="rounded-lg border border-gray-200 bg-white p-6 text-center text-sm text-gray-500">
          No campaigns found in this account.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="px-4 py-3">Campaign Name</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Campaign Type</th>
                <th className="px-4 py-3">Start Date</th>
                <th className="px-4 py-3">End Date</th>
              </tr>
            </thead>

            <tbody>
              {campaigns.map((campaign) => (
               <tr
               key={campaign.id}
               onClick={() => navigate(`/campaigns/${campaign.id}`)}
               className="border-t border-gray-100 cursor-pointer hover:bg-blue-50 transition-colors"
             >
                  <td className="px-4 py-3 font-medium text-gray-900">
                    {campaign.name}
                  </td>
                  <td className="px-4 py-3">
                    {campaign.status ?? "—"}
                  </td>
                  <td className="px-4 py-3">
                    {campaign.advertisingChannelType ?? "—"}
                  </td>
                  <td className="px-4 py-3">
                    {campaign.startDate ?? "—"}
                  </td>
                  <td className="px-4 py-3">
                    {campaign.endDate ?? "—"}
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