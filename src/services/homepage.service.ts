import { Types } from "mongoose";
import { HomepageSection, HomepageSectionKey, IHomepageSection } from "../models/HomepageSection";
import { Product, IProduct } from "../models/Product";
import { serializeProduct } from "./serializer.service";

const HERO_FALLBACK_SLUGS = ["wireless-earbuds-pro", "stainless-steel-water-bottle", "classic-mens-watch"];
const TOP_PICKS_FALLBACK_SLUGS = ["led-desk-lamp", "polarized-sunglasses"];

async function getSection(key: HomepageSectionKey): Promise<IHomepageSection | null> {
  return HomepageSection.findOne({ key, status: "active" });
}

async function fetchActiveProductsByIds(ids: Types.ObjectId[], limit?: number) {
  if (!ids.length) return [];
  const products = await Product.find({
    _id: { $in: ids },
    status: "active",
    inStock: true,
  });
  const map = new Map(products.map((p) => [p._id.toString(), p]));
  const ordered = ids.map((id) => map.get(id.toString())).filter(Boolean) as IProduct[];
  return limit ? ordered.slice(0, limit) : ordered;
}

async function autoNewArrivals(limit: number) {
  return Product.find({ status: "active" }).sort({ createdAt: -1 }).limit(limit);
}

async function autoDeals(limit: number) {
  return Product.find({
    status: "active",
    $or: [
      { isOnSale: true },
      { badges: "sale" },
      { $expr: { $and: [{ $gt: ["$originalPrice", 0] }, { $lt: ["$price", "$originalPrice"] }] } },
    ],
  })
    .sort({ createdAt: -1 })
    .limit(limit);
}

async function fallbackBySlugs(slugs: string[]) {
  const products = await Product.find({ slug: { $in: slugs }, status: "active" });
  const map = new Map(products.map((p) => [p.slug, p]));
  return slugs.map((s) => map.get(s)).filter(Boolean) as IProduct[];
}

export async function resolveSectionProducts(key: HomepageSectionKey) {
  const section = await getSection(key);
  const limit = section?.limit ?? (key === "hero_cards" ? 3 : 12);

  let products: IProduct[] = [];

  if (section?.mode === "manual" && section.selectedProducts.length) {
    products = await fetchActiveProductsByIds(section.selectedProducts, limit);
  } else if (key === "new_arrivals") {
    products = await autoNewArrivals(limit);
  } else if (key === "deals") {
    products = await autoDeals(limit);
  } else if (key === "hero_cards") {
    products = await fallbackBySlugs(HERO_FALLBACK_SLUGS);
  } else if (key === "top_picks") {
    products = await fallbackBySlugs(TOP_PICKS_FALLBACK_SLUGS);
  }

  if (!products.length) {
    if (key === "hero_cards") products = await fallbackBySlugs(HERO_FALLBACK_SLUGS);
    else if (key === "top_picks") products = await fallbackBySlugs(TOP_PICKS_FALLBACK_SLUGS);
    else if (key === "new_arrivals") products = await autoNewArrivals(limit);
    else if (key === "deals") products = await autoDeals(limit);
  }

  return {
    key,
    mode: section?.mode ?? "auto",
    title: section?.title,
    subtitle: section?.subtitle,
    products: products.map(serializeProduct),
  };
}

export async function getAllHomepageSections() {
  const keys: HomepageSectionKey[] = ["hero_cards", "new_arrivals", "top_picks", "deals"];
  const sections = await Promise.all(keys.map((key) => resolveSectionProducts(key)));
  return Object.fromEntries(sections.map((s) => [s.key, s]));
}
