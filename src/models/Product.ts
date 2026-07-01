import mongoose, { Schema, Document, Model, Types } from "mongoose";

export type ProductBadge = "best-seller" | "new" | "sale";
export type ProductStatus = "active" | "inactive" | "draft";

export interface IProduct extends Document {
  legacyId?: string;
  name: string;
  slug: string;
  category: Types.ObjectId;
  categorySlug: string;
  price: number;
  originalPrice?: number;
  rating: number;
  reviews: number;
  image: string;
  galleryImages: string[];
  shortDesc: string;
  description: string;
  features: string[];
  specs: Record<string, string>;
  badges: ProductBadge[];
  inStock: boolean;
  stockQuantity: number;
  sku?: string;
  brand?: string;
  status: ProductStatus;
  isFeatured: boolean;
  isBestSeller: boolean;
  isNewArrival: boolean;
  isOnSale: boolean;
  seoTitle?: string;
  seoDescription?: string;
  seoKeywords?: string[];
  createdAt: Date;
  updatedAt: Date;
}

const productSchema = new Schema<IProduct>(
  {
    legacyId: { type: String, trim: true },
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    category: { type: Schema.Types.ObjectId, ref: "Category", required: true },
    categorySlug: { type: String, required: true, lowercase: true, trim: true, index: true },
    price: { type: Number, required: true, min: 0 },
    originalPrice: { type: Number, min: 0 },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    reviews: { type: Number, default: 0, min: 0 },
    image: { type: String, required: true },
    galleryImages: { type: [String], default: [] },
    shortDesc: { type: String, required: true },
    description: { type: String, required: true },
    features: { type: [String], default: [] },
    specs: { type: Map, of: String, default: {} },
    badges: { type: [String], enum: ["best-seller", "new", "sale"], default: [] },
    inStock: { type: Boolean, default: true },
    stockQuantity: { type: Number, default: 0, min: 0 },
    sku: { type: String, trim: true },
    brand: { type: String, trim: true, default: "Fortix" },
    status: { type: String, enum: ["active", "inactive", "draft"], default: "active" },
    isFeatured: { type: Boolean, default: false },
    isBestSeller: { type: Boolean, default: false },
    isNewArrival: { type: Boolean, default: false },
    isOnSale: { type: Boolean, default: false },
    seoTitle: { type: String, trim: true },
    seoDescription: { type: String, trim: true },
    seoKeywords: { type: [String], default: [] },
  },
  { timestamps: true },
);

productSchema.index({ status: 1, categorySlug: 1 });
productSchema.index({ name: "text", shortDesc: "text", description: "text" });

export const Product: Model<IProduct> =
  mongoose.models.Product || mongoose.model<IProduct>("Product", productSchema);

export type { Types };
