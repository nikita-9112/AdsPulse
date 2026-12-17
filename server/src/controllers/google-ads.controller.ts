
import type { Request, Response } from "express";
import { googleOAuthClient, GOOGLE_ADS_SCOPES } from "../config/google-oauth.js";
import { generateOAuthState } from "../utils/oauth-state.js";
import { prisma } from "../config/prisma.js";
import { encryptToken } from "../utils/token-encryption.js";
import { verifyOAuthState } from "../utils/oauth-state.js";
import { listAccessibleCustomers,
  listManagerClientAccounts,} from "../services/google-ads-api.service.js";


export async function startGoogleAdsOAuth(
  req: Request,
  res: Response
) {
  try {
    const userId = res.locals.userId as string;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const state = generateOAuthState();

    req.session.oauthState = state;
    req.session.oauthUserId = userId;

    await new Promise<void>((resolve, reject) => {
      req.session.save((error) => {
        if (error) {
          reject(error);
        } else {
          resolve();
        }
      });
    });

    const authorizationUrl = googleOAuthClient.generateAuthUrl({
      access_type: "offline",
      prompt: "consent",
      scope: GOOGLE_ADS_SCOPES,
      state,
    });

    return res.status(200).json({
      success: true,
      authorizationUrl,
    });
  } catch (error) {
    console.error("Google Ads OAuth initialization failed:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to start Google Ads authorization",
    });
  }
}


export async function handleGoogleAdsOAuthCallback(
  req: Request,
  res: Response
) {
  try {
    const code = req.query.code;
    const receivedState = req.query.state;
    const expectedState = req.session.oauthState;
    const userId = req.session.oauthUserId;

    if (
      typeof code !== "string" ||
      typeof receivedState !== "string" ||
      !expectedState ||
      !userId ||
      !verifyOAuthState(receivedState, expectedState)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired OAuth request",
      });
    }

    // Clear OAuth state so it cannot be reused.
    delete req.session.oauthState;
    delete req.session.oauthUserId;

    await new Promise<void>((resolve, reject) => {
      req.session.save((error) => {
        if (error) reject(error);
        else resolve();
      });
    });

    const { tokens } = await googleOAuthClient.getToken(code);

    const existingCredential = await prisma.oAuthCredential.findUnique({
      where: {
        userId_provider: {
          userId,
          provider: "google_ads",
        },
      },
    });

    if (!tokens.refresh_token && !existingCredential) {
      return res.status(400).json({
        success: false,
        message: "Google did not provide a refresh token. Please reconnect with consent.",
      });
    }

    const encrypted = tokens.refresh_token
      ? encryptToken(tokens.refresh_token)
      : null;

    const scopes = tokens.scope
      ? tokens.scope.split(" ")
      : GOOGLE_ADS_SCOPES;

    await prisma.oAuthCredential.upsert({
      where: {
        userId_provider: {
          userId,
          provider: "google_ads",
        },
      },
      create: {
        userId,
        provider: "google_ads",
        encryptedRefreshToken: encrypted!.encryptedToken,
        tokenKeyVersion: encrypted!.keyVersion,
        scopes,
      },
      update: {
        ...(encrypted
          ? {
              encryptedRefreshToken: encrypted.encryptedToken,
              tokenKeyVersion: encrypted.keyVersion,
            }
          : {}),
        scopes,
        revokedAt: null,
      },
    });

    const clientUrl = process.env.CLIENT_URL;

    if (!clientUrl) {
      throw new Error("CLIENT_URL is not configured");
    }
    
    return res.redirect(`${clientUrl}/`);
  } catch (error) {
    console.error("Google Ads OAuth callback failed:", error);

    return res.status(500).json({
      success: false,
      message: "Google Ads authorization failed",
    });
  }
}


export async function getAccessibleGoogleAdsCustomers(
  req: Request,
  res: Response
) {
  const userId = res.locals.userId;

  if (!userId) {
    return res.status(401).json({
      success: false,
      message: "Authentication required",
    });
  }

  try {
    const customers = await listAccessibleCustomers(userId);

    return res.status(200).json({
      success: true,
      data: customers,
    });
  } catch (error) {
    console.error("Failed to fetch accessible Google Ads customers:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve Google Ads accounts",
    });
  }
}

export async function getManagerClientAccounts(
  req: Request,
  res: Response
) {
  const userId = res.locals.userId;

  if (!userId) {
    return res.status(401).json({
      success: false,
      message: "Authentication required",
    });
  }

  try {
    const managerCustomerId = String(
      req.query.managerCustomerId || ""
    ).replace(/-/g, "");

    if (!/^\d{10}$/.test(managerCustomerId)) {
      return res.status(400).json({
        success: false,
        message: "A valid 10-digit Manager Customer ID is required",
      });
    }

    // Verify that this user has direct access to the Manager Account.
    const accessibleCustomers =
      await listAccessibleCustomers(userId);

    const isAccessible =
      accessibleCustomers.resourceNames?.includes(
        `customers/${managerCustomerId}`
      );

    if (!isAccessible) {
      return res.status(403).json({
        success: false,
        message: "You do not have direct access to this Manager Account",
      });
    }

    const clients = await listManagerClientAccounts(
      userId,
      managerCustomerId
    );

    const accountResults = Array.isArray(clients.results)
  ? clients.results
  : [];

for (const result of accountResults) {
  const account = result.customerClient;

  if (!account?.id) {
    continue;
  }

  const customerId = String(account.id);
  const isManager = Boolean(account.manager);

  await prisma.adAccount.upsert({
    where: {
      userId_provider_customerId: {
        userId,
        provider: "google_ads",
        customerId,
      },
    },

    create: {
      userId,
      provider: "google_ads",
      customerId,
      descriptiveName: account.descriptiveName ?? null,
      currencyCode: account.currencyCode ?? null,
      timeZone: account.timeZone ?? null,
      connectionStatus: "CONNECTED",
      isManager,
      managerCustomerId: isManager ? null : managerCustomerId,
      googleAdsStatus: account.status ?? null,
      isTestAccount: Boolean(account.testAccount),
    },

    update: {
      descriptiveName: account.descriptiveName ?? null,
      currencyCode: account.currencyCode ?? null,
      timeZone: account.timeZone ?? null,
      connectionStatus: "CONNECTED",
      isManager,
      managerCustomerId: isManager ? null : managerCustomerId,
      googleAdsStatus: account.status ?? null,
      isTestAccount: Boolean(account.testAccount),
    },
  });
}

    return res.status(200).json({
      success: true,
      data: clients,
    });
  } catch (error) {
    console.error("Failed to fetch Manager Client Accounts:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve Client Accounts",
    });
  }
}


export async function getSavedAdAccounts(
  req: Request,
  res: Response
) {
  const userId = res.locals.userId;

  if (!userId) {
    return res.status(401).json({
      success: false,
      message: "Authentication required",
    });
  }

  try {
    const accounts = await prisma.adAccount.findMany({
      where: {
        userId,
        provider: {
          in: ["google_ads", "demo"],
        },
      },
      select: {
        id: true,
        customerId: true,
        descriptiveName: true,
        currencyCode: true,
        timeZone: true,
        connectionStatus: true,
        isManager: true,
        managerCustomerId: true,
        googleAdsStatus: true,
        isTestAccount: true,
        lastSyncedAt: true,
        provider: true,
      },
      orderBy: [
        { isManager: "desc" },
        { descriptiveName: "asc" },
      ],
    });

    return res.status(200).json({
      success: true,
      data: accounts,
    });
  } catch (error) {
    console.error("Failed to fetch saved Ad Accounts:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve saved Ad Accounts",
    });
  }
}