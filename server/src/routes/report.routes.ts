import { Router } from "express";

import {
  createReport,
  downloadReport,
  getReports,
} from "../controllers/report.controller.js";

import { authenticate } from "../middlewares/auth.middleware.js";

const router = Router();

router.post(
  "/accounts/:accountId/reports",
  authenticate,
  createReport
);

router.get(
  "/accounts/:accountId/reports",
  authenticate,
  getReports
);

router.get(
  "/accounts/:accountId/reports/:reportId/download",
  authenticate,
  downloadReport
);

export default router;