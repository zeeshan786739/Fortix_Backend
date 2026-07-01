import dotenv from "dotenv";
dotenv.config();

import app from "./app";
import { connectDB } from "./config/db";
import { env, validateEnv } from "./config/env";
import { verifyEmailTransport } from "./services/email.service";

async function start() {
  try {
    validateEnv();
    await connectDB();
    await verifyEmailTransport();
    app.listen(env.port, () => {
      console.log(`Fortix backend running on ${env.backendUrl}`);
    });
  } catch (err) {
    console.error("Failed to start server:", err);
    process.exit(1);
  }
}

start();
