import dotenv from "dotenv";
dotenv.config();

import bcrypt from "bcryptjs";
import { connectDB } from "../config/db";
import { env } from "../config/env";
import { AdminUser } from "../models/AdminUser";

async function seedAdmin() {
  await connectDB();
  const email = env.adminEmail.toLowerCase();
  const existing = await AdminUser.findOne({ email });
  if (existing) {
    console.log(`Admin already exists: ${email}`);
    process.exit(0);
  }
  const password = await bcrypt.hash(env.adminPassword, 12);
  await AdminUser.create({
    name: "Fortix Admin",
    email,
    password,
    role: "super_admin",
    status: "active",
  });
  console.log(`✓ Admin seeded: ${email}`);
  process.exit(0);
}

seedAdmin().catch((err) => {
  console.error("Admin seed failed:", err);
  process.exit(1);
});
