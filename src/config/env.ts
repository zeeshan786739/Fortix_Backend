import { AppError } from "../utils/AppError";

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || "development",
  mongodbUri: process.env.MONGODB_URI || "",
  jwtSecret: process.env.JWT_SECRET || "",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  adminEmail: process.env.ADMIN_EMAIL || "admin@fortix.com",
  adminPassword: process.env.ADMIN_PASSWORD || "Admin@12345",
  clientUrl: process.env.CLIENT_URL || "http://localhost:3000",
  adminUrl: process.env.ADMIN_URL || "http://localhost:5174",
  backendUrl: process.env.BACKEND_URL || "http://localhost:5000",
  smtpHost: process.env.SMTP_HOST || "",
  smtpPort: Number(process.env.SMTP_PORT) || 587,
  smtpSecure: process.env.SMTP_SECURE === "true",
  smtpUser: process.env.SMTP_USER || "",
  smtpPass: process.env.SMTP_PASS || "",
  smtpFromName: process.env.SMTP_FROM_NAME || "Fortix Website",
  adminNotificationEmail: process.env.ADMIN_NOTIFICATION_EMAIL || "m.zeeshanrajpoot46@gmail.com",
};

export function validateEnv(): void {
  if (!env.mongodbUri) throw new AppError("MONGODB_URI is required", 500);
  if (!env.jwtSecret || env.jwtSecret === "replace_with_strong_jwt_secret") {
    console.warn("Warning: Set a strong JWT_SECRET in .env for production");
  }
}
