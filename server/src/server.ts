
import "dotenv/config";
import express from "express";
import cors from "cors";
import { testDatabaseConnection } from "./config/prisma.js";
import userRoutes from "./routes/user.routes.js";
import helmet from "helmet";
import session from "express-session";
import cookieParser from "cookie-parser";

import { errorHandler } from "./middlewares/error.middleware.js";
import googleAdsRoutes from "./routes/google-ads.routes.js";
import campaignRoutes from "./routes/campaign.routes.js";
import campaignMetricsRoutes from "./routes/campaign-metrics.routes.js";
import campaignInsightRoutes from "./routes/campaign-insight.routes.js";
import reportRoutes from "./routes/report.routes.js";

const app = express();
app.use(helmet());
app.use(cookieParser());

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
      secure: false,
      sameSite: "lax",
      maxAge: 15 * 60 * 1000,
    },
  })
);

app.use(express.json({limit:"10kb"}));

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


const PORT = Number(process.env.PORT) || 5000;

async function startServer() {
  try {
    await testDatabaseConnection();

    app.listen(PORT, () => {
      console.log(`AdsPulse server running on port ${PORT}`);
    });
  } catch {
    console.error("Server startup failed due to database connection.");
    process.exit(1);
  }
}

startServer();

