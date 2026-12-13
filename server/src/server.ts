
import "dotenv/config";
import express from "express";
import cors from "cors";
import { testDatabaseConnection } from "./config/prisma.js";
import userRoutes from "./routes/user.routes.js";
import helmet from "helmet";

import { errorHandler } from "./middlewares/error.middleware.js";

const app = express();
app.use(helmet());

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
  })
);

app.use(express.json());
app.use("/api/users", userRoutes);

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

