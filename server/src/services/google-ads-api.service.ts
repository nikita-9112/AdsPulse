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
