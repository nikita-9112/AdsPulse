
import { OAuth2Client } from "google-auth-library";

import { prisma } from "../config/prisma.js";
import { decryptToken } from "../utils/token-encryption.js";


export async function getGoogleAdsAccessToken(userId: string) {
  const credential = await prisma.oAuthCredential.findUnique({
    where: {
      userId_provider: {
        userId,
        provider: "google_ads",
      },
    },
    select: {
      encryptedRefreshToken: true,
      tokenKeyVersion: true,
      revokedAt: true,
    },
  });

  if (!credential || credential.revokedAt) {
    throw new Error("Google Ads account is not connected");
  }

  if (!credential.tokenKeyVersion) {
    throw new Error("Token encryption version is missing");
  }

  const refreshToken = decryptToken(
    credential.encryptedRefreshToken,
    credential.tokenKeyVersion
  );

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error("Google OAuth credentials are not configured");
  }

  const oauthClient = new OAuth2Client(clientId, clientSecret);

  oauthClient.setCredentials({
    refresh_token: refreshToken,
  });

  const { token } = await oauthClient.getAccessToken();

  if (!token) {
    throw new Error("Failed to generate Google Ads access token");
  }

  return token;
}
