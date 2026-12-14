
import { Router } from "express";
import { syncCampaignMetrics, getCampaignMetrics, } from "../controllers/campaign-metrics.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";

const router = Router();

router.post(
  "/accounts/:accountId/metrics/sync",
  authenticate,
  syncCampaignMetrics
);

router.get(
  "/accounts/:accountId/metrics",
  authenticate,
  getCampaignMetrics
);

export default router;
