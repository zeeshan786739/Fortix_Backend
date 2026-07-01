import dotenv from "dotenv";
dotenv.config();

import { connectDB } from "../config/db";
import { HomepageSection } from "../models/HomepageSection";
import { Product } from "../models/Product";
import mongoose from "mongoose";

const HERO_SLUGS = ["wireless-earbuds-pro", "stainless-steel-water-bottle", "classic-mens-watch"];
const TOP_PICKS_SLUGS = ["led-desk-lamp", "polarized-sunglasses"];

async function productIdsBySlugs(slugs: string[]) {
  const products = await Product.find({ slug: { $in: slugs } });
  const map = new Map(products.map((p) => [p.slug, p._id]));
  return slugs.map((s) => map.get(s)).filter((id): id is NonNullable<typeof id> => Boolean(id));
}

async function upsertSection(
  key: "hero_cards" | "new_arrivals" | "top_picks" | "deals",
  data: { mode?: "auto" | "manual"; limit?: number; selectedProducts?: mongoose.Types.ObjectId[] },
  force: boolean,
) {
  const existing = await HomepageSection.findOne({ key });
  if (existing && !force) {
    console.log(`  ↷ Skip (exists): ${key}`);
    return;
  }
  const payload = {
    key,
    mode: data.mode ?? "auto",
    limit: data.limit ?? 12,
    selectedProducts: data.selectedProducts ?? [],
    status: "active" as const,
    sortOrder: ["hero_cards", "new_arrivals", "top_picks", "deals"].indexOf(key),
  };
  if (existing) {
    Object.assign(existing, payload);
    await existing.save();
    console.log(`  ↻ Updated: ${key}`);
  } else {
    await HomepageSection.create(payload);
    console.log(`  ✓ Created: ${key}`);
  }
}

async function seed() {
  const force = process.argv.includes("--force");
  await connectDB();
  console.log("Seeding homepage sections…\n");

  const heroIds = await productIdsBySlugs(HERO_SLUGS);
  const topPickIds = await productIdsBySlugs(TOP_PICKS_SLUGS);

  await upsertSection("hero_cards", { mode: "manual", limit: 3, selectedProducts: heroIds }, force);
  await upsertSection("new_arrivals", { mode: "auto", limit: 12 }, force);
  await upsertSection("top_picks", { mode: "manual", limit: 2, selectedProducts: topPickIds }, force);
  await upsertSection("deals", { mode: "auto", limit: 12 }, force);

  console.log("\nHomepage sections seed complete.");
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
