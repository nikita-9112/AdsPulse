import { Router } from "express";

import { getCampaigns, getCampaignDetails,
} from "../controllers/campaign.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";

const router = Router();

router.get(
  "/accounts/:accountId/campaigns",
  authenticate,
  getCampaigns
);

router.get(
  "/accounts/:accountId/campaigns/:campaignId",
  authenticate,
  getCampaignDetails
);

export default router;