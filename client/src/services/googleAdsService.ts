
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
}

export async function getSavedGoogleAdsAccounts(): Promise<
  GoogleAdsAccount[]
> {
  const response = await api.get("/google-ads/accounts");

  return response.data.data as GoogleAdsAccount[];
}

