import slugify from "slugify";

export function generateSlug(text: string): string {
  return slugify(text, { lower: true, strict: true, trim: true });
}

export function toPublicUrl(path: string | undefined, backendUrl: string): string {
  if (!path) return "";
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  const base = backendUrl.replace(/\/$/, "");
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${base}${normalized}`;
}

export type ProductBadge = "best-seller" | "new" | "sale";

export function badgesFromFlags(product: {
  badges?: ProductBadge[];
  isBestSeller?: boolean;
  isNewArrival?: boolean;
  isOnSale?: boolean;
}): ProductBadge[] {
  const set = new Set<ProductBadge>(product.badges || []);
  if (product.isBestSeller) set.add("best-seller");
  if (product.isNewArrival) set.add("new");
  if (product.isOnSale) set.add("sale");
  return Array.from(set);
}

export function flagsFromBadges(badges: ProductBadge[] = []) {
  return {
    isBestSeller: badges.includes("best-seller"),
    isNewArrival: badges.includes("new"),
    isOnSale: badges.includes("sale"),
    isFeatured: badges.includes("best-seller") || badges.includes("new"),
  };
}
