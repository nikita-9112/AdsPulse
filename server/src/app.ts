
import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import session from "express-session";
import cookieParser from "cookie-parser";

import userRoutes from "./routes/user.routes.js";
import googleAdsRoutes from "./routes/google-ads.routes.js";
import campaignRoutes from "./routes/campaign.routes.js";
import campaignMetricsRoutes from "./routes/campaign-metrics.routes.js";
import campaignInsightRoutes from "./routes/campaign-insight.routes.js";
import reportRoutes from "./routes/report.routes.js";

import { errorHandler } from "./middlewares/error.middleware.js";

const app = express();

app.use(helmet());
app.use(cookieParser());


const isProduction = process.env.NODE_ENV === "production";
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  })
);

app.use(
  session({
    name: "adspulse.sid",
    secret: process.env.SESSION_SECRET!,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: isProduction? true: false,
      sameSite:isProduction? "none":"lax",
      maxAge: 15 * 60 * 1000,
    },
  })
);

app.use(express.json({ limit: "10kb" }));

app.use("/api/users", userRoutes);
app.use("/api/google-ads", googleAdsRoutes);
app.use("/api", campaignRoutes);
app.use("/api", campaignMetricsRoutes);
app.use("/api", campaignInsightRoutes);
app.use("/api", reportRoutes);

app.use(errorHandler);

app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "AdsPulse API is running!",
  });
});

export default app;
