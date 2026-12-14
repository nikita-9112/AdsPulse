
import { Router } from "express";

import {
  startGoogleAdsOAuth,
  handleGoogleAdsOAuthCallback,
  getAccessibleGoogleAdsCustomers,
  getManagerClientAccounts,
  getSavedAdAccounts,
} from "../controllers/google-ads.controller.js";

import { authenticate } from "../middlewares/auth.middleware.js";
import { authLimiter } from "../middlewares/rate-limit.middleware.js";

const router = Router();

// Start Google Ads OAuth (authenticated user only)
router.post(
  "/oauth/start",
  authenticate,
  authLimiter,
  startGoogleAdsOAuth
);

// Google redirects here after authorization
router.get(
  "/oauth/callback",
  handleGoogleAdsOAuthCallback
);

// provide list of accessible google ads accounts of logged in user
router.get(
  "/customers",
  authenticate,
  getAccessibleGoogleAdsCustomers
);

// porvide client accounts linked to the selected manager account
router.get(
  "/manager/clients",
  authenticate,
  getManagerClientAccounts
);

// Get saved Google Ads accounts of logged-in user
router.get(
  "/accounts",
  authenticate,
  getSavedAdAccounts
);
export default router;
