import { getGoogleAdsAccessToken } from "./google-ads-auth.service.js";
const GOOGLE_ADS_API_BASE_URL =
  "https://googleads.googleapis.com/v26";


  export async function listAccessibleCustomers(userId: string) {
    const accessToken = await getGoogleAdsAccessToken(userId);
  
    const response = await fetch(
      `${GOOGLE_ADS_API_BASE_URL}/customers:listAccessibleCustomers`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      }
    );
  
    if (!response.ok) {
      const errorData = await response.json();
  
      throw new Error(
        `Google Ads API error (${response.status}): ${JSON.stringify(errorData)}`
      );
    }
  
    return response.json();
  }


export async function listManagerClientAccounts(
  userId: string,
  managerCustomerId: string
) {
  const accessToken = await getGoogleAdsAccessToken(userId);

  const query = `
    SELECT
      customer_client.client_customer,
      customer_client.id,
      customer_client.descriptive_name,
      customer_client.currency_code,
      customer_client.time_zone,
      customer_client.manager,
      customer_client.level,
      customer_client.status,
      customer_client.test_account
    FROM customer_client
    WHERE customer_client.level <= 1
  `;

  const response = await fetch(
    `${GOOGLE_ADS_API_BASE_URL}/customers/${managerCustomerId}/googleAds:search`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ query }),
    }
  );

  if (!response.ok) {
    const errorData = await response.json();

    throw new Error(
      `Google Ads API error (${response.status}): ${JSON.stringify(errorData)}`
    );
  }

  return response.json();
}


export async function listCampaigns(
  userId: string,
  customerId: string,
  managerCustomerId: string

) {
  const accessToken = await getGoogleAdsAccessToken(userId);

  const query = `
    SELECT
      campaign.id,
      campaign.name,
      campaign.status,
      campaign.advertising_channel_type,
      campaign.start_date_time,
      campaign.end_date_time
    FROM campaign
    WHERE campaign.status != 'REMOVED'
    ORDER BY campaign.id
  `;

  const response = await fetch(
    `${GOOGLE_ADS_API_BASE_URL}/customers/${customerId}/googleAds:search`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
        "login-customer-id": managerCustomerId.replace(/-/g, ""),
      },
      body: JSON.stringify({ query }),
    }
  );

  if (!response.ok) {
    const errorData = await response.json();

    throw new Error(
      `Google Ads API error (${response.status}): ${JSON.stringify(errorData)}`
    );
  }

  return response.json();
}


export async function listCampaignMetrics(
  userId: string,
  customerId: string,
  managerCustomerId: string
) {
  const accessToken = await getGoogleAdsAccessToken(userId);

  const query = `
    SELECT
      campaign.id,
      segments.date,
      metrics.impressions,
      metrics.clicks,
      metrics.cost_micros,
      metrics.conversions,
      metrics.conversions_value
    FROM campaign
    WHERE segments.date DURING LAST_30_DAYS
      AND campaign.status != 'REMOVED'
    ORDER BY segments.date DESC, campaign.id
  `;

  const response = await fetch(
    `${GOOGLE_ADS_API_BASE_URL}/customers/${customerId}/googleAds:search`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
        "login-customer-id": managerCustomerId.replace(/-/g, ""),
      },
      body: JSON.stringify({ query }),
    }
  );

  if (!response.ok) {
    const errorData = await response.json();

    throw new Error(
      `Google Ads API error (${response.status}): ${JSON.stringify(errorData)}`
    );
  }

  return response.json();
}
