
import { Router } from "express";
import { syncCampaignMetrics } from "../controllers/campaign-metrics.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";

const router = Router();

router.post(
  "/accounts/:accountId/metrics/sync",
  authenticate,
  syncCampaignMetrics
);

export default router;
