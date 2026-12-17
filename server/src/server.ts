
import "dotenv/config";
import app from "./app.js";
import { testDatabaseConnection } from "./config/prisma.js";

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
