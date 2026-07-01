import dotenv from "dotenv";
dotenv.config();

import fs from "fs";
import path from "path";
import { connectDB } from "../config/db";
import { Category } from "../models/Category";
import { Product } from "../models/Product";
import { flagsFromBadges } from "../utils/helpers";
import { seedCategories, seedProducts } from "./catalogData";

const FRONTEND_ASSETS = path.resolve(__dirname, "../../../src/assets");
const FRONTEND_PRODUCTS = path.join(FRONTEND_ASSETS, "products");

function ensureDir(dir: string) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

function copyImage(sourceName: string, destSubfolder: "categories" | "products"): string | null {
  const candidates = [
    path.join(FRONTEND_PRODUCTS, sourceName),
    path.join(FRONTEND_ASSETS, sourceName),
  ];
  const source = candidates.find((p) => fs.existsSync(p));
  const destDir = path.resolve(process.cwd(), "uploads", destSubfolder);
  ensureDir(destDir);
  const destPath = path.join(destDir, sourceName);
  if (source) {
    if (!fs.existsSync(destPath)) fs.copyFileSync(source, destPath);
    return `/uploads/${destSubfolder}/${sourceName}`;
  }
  console.warn(`  ⚠ Image not found: ${sourceName} (using path placeholder)`);
  return `/uploads/${destSubfolder}/${sourceName}`;
}

async function seed() {
  await connectDB();
  console.log("Starting Fortix catalog seed...\n");

  const categoryMap = new Map<string, string>();

  for (const cat of seedCategories) {
    const existing = await Category.findOne({ slug: cat.slug });
    const imagePath = copyImage(cat.imageFile, "categories");
    if (existing) {
      categoryMap.set(cat.slug, existing._id.toString());
      console.log(`• Category exists: ${cat.name}`);
      continue;
    }
    const created = await Category.create({
      name: cat.name,
      slug: cat.slug,
      tagline: cat.tagline,
      image: imagePath,
      imageAlt: `${cat.name} category`,
      status: "active",
      sortOrder: cat.sortOrder,
      seoTitle: `${cat.name} | Fortix Inc.`,
      seoDescription: `Shop ${cat.name} at Fortix. ${cat.tagline}`,
      isFeatured: true,
    });
    categoryMap.set(cat.slug, created._id.toString());
    console.log(`✓ Category created: ${cat.name}`);
  }

  let created = 0;
  let skipped = 0;

  for (const p of seedProducts) {
    const existing = await Product.findOne({ slug: p.slug });
    if (existing) {
      skipped++;
      console.log(`• Product exists: ${p.name}`);
      continue;
    }
    const categoryId = categoryMap.get(p.category);
    if (!categoryId) {
      console.warn(`  ⚠ Missing category for product: ${p.name}`);
      continue;
    }
    const imagePath = copyImage(p.imageFile, "products");
    const flags = flagsFromBadges(p.badges);
    await Product.create({
      legacyId: p.legacyId,
      name: p.name,
      slug: p.slug,
      category: categoryId,
      categorySlug: p.category,
      price: p.price,
      originalPrice: p.originalPrice,
      rating: p.rating,
      reviews: p.reviews,
      image: imagePath,
      galleryImages: imagePath ? [imagePath] : [],
      shortDesc: p.shortDesc,
      description: p.description,
      features: p.features,
      specs: p.specs,
      badges: p.badges,
      inStock: p.inStock,
      stockQuantity: p.inStock ? 100 : 0,
      sku: p.legacyId.toUpperCase(),
      brand: "Fortix",
      status: "active",
      isFeatured: flags.isFeatured,
      isBestSeller: flags.isBestSeller,
      isNewArrival: flags.isNewArrival,
      isOnSale: flags.isOnSale,
      seoTitle: `${p.name} | Fortix Inc.`,
      seoDescription: p.shortDesc,
      seoKeywords: [p.name, p.category, "Fortix"],
    });
    created++;
    console.log(`✓ Product created: ${p.name}`);
  }

  console.log(`\nSeed complete. Categories: ${seedCategories.length}, Products created: ${created}, skipped: ${skipped}`);
  process.exit(0);
}

seed().catch((err) => {
  console.error("Catalog seed failed:", err);
  process.exit(1);
});
