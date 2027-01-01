import "dotenv/config";

import { startAuditRetries } from "./audit/retry.js";
import { startJobs } from "./alerts/worker.js";
import cron from "node-cron";

import app from "./app.js";
import connectDB from "./config/database.js";
import { validateEnv } from "./config/validateEnv.js";
import { runExpirySweep } from "./controllers/subscriptionController.js";

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    validateEnv();

    await connectDB();
    startJobs();
    startAuditRetries();

    app.listen(PORT, () => {
      console.log(`KHAAO PYEEO server running on port ${PORT}`);
    });

    cron.schedule("0 * * * *", async () => {
      try {
        const result = await runExpirySweep();
        if (result.expired > 0) {
          console.log(`[expiry] Expired ${result.expired} subscription(s) at ${result.checkedAt}`);
        }
      } catch (error) {
        console.error("[expiry] Sweep failed:", error.message);
      }
    });

    try {
      const initialResult = await runExpirySweep();
      if (initialResult.expired > 0) {
        console.log(`[expiry] Startup sweep expired ${initialResult.expired} subscription(s)`);
      }
    } catch (error) {
      console.error("[expiry] Initial sweep failed:", error.message);
    }
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
