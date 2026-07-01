import { z } from "zod";
import { booleanField } from "./booleanField";

function parseJsonField<T>(val: unknown): T | unknown {
  if (typeof val === "string") {
    try {
      return JSON.parse(val) as T;
    } catch {
      return val;
    }
  }
  return val;
}

const stringArrayField = z.preprocess(
  (val) => parseJsonField<string[]>(val),
  z.array(z.string()).optional(),
);

const badgesField = z.preprocess(
  (val) => parseJsonField<string[]>(val),
  z.array(z.enum(["best-seller", "new", "sale"])).optional(),
);

const specsField = z.preprocess(
  (val) => parseJsonField<Record<string, string>>(val),
  z.record(z.string()).optional(),
);

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export const categorySchema = z.object({
  name: z.string().min(1),
  slug: z.string().optional(),
  tagline: z.string().min(1),
  description: z.string().optional(),
  image: z.string().optional(),
  imageAlt: z.string().optional(),
  status: z.enum(["active", "inactive"]).optional(),
  sortOrder: z.coerce.number().optional(),
  seoTitle: z.string().optional(),
  seoDescription: z.string().optional(),
  isFeatured: booleanField(),
});

export const categoryStatusSchema = z.object({
  status: z.enum(["active", "inactive"]),
});

export const productSchema = z.object({
  name: z.string().min(1),
  slug: z.string().optional(),
  categorySlug: z.string().min(1),
  price: z.coerce.number().min(0),
  originalPrice: z.coerce.number().min(0).optional(),
  rating: z.coerce.number().min(0).max(5).optional(),
  reviews: z.coerce.number().min(0).optional(),
  image: z.string().optional(),
  galleryImages: stringArrayField,
  shortDesc: z.string().min(1),
  description: z.string().min(1),
  features: stringArrayField,
  specs: specsField,
  badges: badgesField,
  inStock: booleanField(),
  stockQuantity: z.coerce.number().min(0).optional(),
  sku: z.string().optional(),
  brand: z.string().optional(),
  status: z.enum(["active", "inactive", "draft"]).optional(),
  isFeatured: booleanField(),
  isBestSeller: booleanField(),
  isNewArrival: booleanField(),
  isOnSale: booleanField(),
  seoTitle: z.string().optional(),
  seoDescription: z.string().optional(),
  seoKeywords: stringArrayField,
});

export const reorderCategoriesSchema = z.object({
  items: z.array(z.object({ id: z.string(), sortOrder: z.number() })),
});

export const statusSchema = z.object({
  status: z.enum(["active", "inactive", "draft"]),
});

export const stockSchema = z.object({
  inStock: z.preprocess((val) => {
    if (typeof val === "string") return val.toLowerCase() === "true" || val === "1";
    return Boolean(val);
  }, z.boolean()),
  stockQuantity: z.coerce.number().min(0).optional(),
});

export const blogSchema = z.object({
  title: z.string().min(1),
  slug: z.string().optional(),
  excerpt: z.string().min(1),
  content: z.string().min(1),
  coverImage: z.string().optional(),
  coverImageAlt: z.string().optional(),
  authorName: z.string().min(1),
  authorRole: z.string().optional(),
  category: z.string().min(1),
  tags: stringArrayField,
  status: z.enum(["draft", "published"]).optional(),
  isFeatured: booleanField(),
  publishedAt: z.coerce.date().optional(),
  readTime: z.coerce.number().min(1).optional(),
  seoTitle: z.string().optional(),
  seoDescription: z.string().optional(),
  seoKeywords: stringArrayField,
  canonicalUrl: z.string().optional(),
});

export const blogStatusSchema = z.object({
  status: z.enum(["draft", "published"]),
});

export const blogFeaturedSchema = z.object({
  isFeatured: booleanField(),
});

export const reviewSchema = z.object({
  customerName: z.string().min(1),
  customerTitle: z.string().optional(),
  customerAvatar: z.string().optional(),
  rating: z.coerce.number().min(1).max(5),
  comment: z.string().min(1),
  productName: z.string().optional(),
  product: z.string().optional(),
  location: z.string().optional(),
  status: z.enum(["active", "inactive"]).optional(),
  isFeatured: booleanField(),
  sortOrder: z.coerce.number().optional(),
});

export const reviewStatusSchema = z.object({
  status: z.enum(["active", "inactive"]),
});

export const reviewReorderSchema = z.object({
  items: z.array(z.object({ id: z.string(), sortOrder: z.number() })),
});

export const homepageSectionSchema = z.object({
  title: z.string().optional(),
  subtitle: z.string().optional(),
  mode: z.enum(["auto", "manual"]).optional(),
  selectedProducts: z.preprocess(
    (val) => parseJsonField<string[]>(val),
    z.array(z.string()).optional(),
  ),
  status: z.enum(["active", "inactive"]).optional(),
  sortOrder: z.coerce.number().optional(),
  limit: z.coerce.number().min(1).max(50).optional(),
  settings: z.preprocess(
    (val) => parseJsonField<Record<string, unknown>>(val),
    z.record(z.unknown()).optional(),
  ),
});

export const contactMessageSchema = z.object({
  name: z.string().min(1).max(120),
  email: z.string().email(),
  subject: z.string().min(1).max(200),
  message: z.string().min(1).max(5000),
});

export const wholesaleApplicationSchema = z.object({
  companyName: z.string().min(1).max(200),
  contactName: z.string().min(1).max(120),
  role: z.string().min(1).max(120),
  email: z.string().email(),
  phone: z.string().min(5).max(30),
  businessType: z.string().min(1).max(120),
  estimatedMonthlyVolume: z.string().min(1).max(120),
  categoriesOfInterest: stringArrayField,
  message: z.string().max(5000).optional(),
});

export const contactStatusSchema = z.object({
  status: z.enum(["new", "read", "replied", "archived"]),
});

export const wholesaleStatusSchema = z.object({
  status: z.enum(["new", "reviewed", "approved", "rejected"]),
});

export const adminNotesSchema = z.object({
  adminNotes: z.string().max(5000),
});
