
import { Router } from "express";

import {
  startGoogleAdsOAuth,
  handleGoogleAdsOAuthCallback,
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

export default router;
