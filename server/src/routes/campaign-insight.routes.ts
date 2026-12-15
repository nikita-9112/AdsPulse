
import { Router } from "express";

import {
  generateInsights,
  getCampaignInsights,
  updateInsightStatus,
} from "../controllers/campaign-insight.controller.js";
import { validate } from "../middlewares/validate.middleware.js";
import {
  updateInsightStatusSchema,
} from "../validators/campaign-insight.validator.js";
import { authenticate } from "../middlewares/auth.middleware.js";

const router = Router();

router.post(
  "/accounts/:accountId/campaigns/:campaignId/insights/generate",
  authenticate,
  generateInsights
);

router.get(
  "/accounts/:accountId/campaigns/:campaignId/insights",
  authenticate,
  getCampaignInsights
);

router.patch(
  "/accounts/:accountId/campaigns/:campaignId/insights/:insightId/status",
  authenticate,
  validate(updateInsightStatusSchema),
  updateInsightStatus
);

export default router;
