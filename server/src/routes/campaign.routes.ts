import { Router } from "express";

import { getCampaigns } from "../controllers/campaign.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";

const router = Router();

router.get(
  "/accounts/:accountId/campaigns",
  authenticate,
  getCampaigns
);

export default router;