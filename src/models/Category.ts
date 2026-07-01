import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface ICategory extends Document {
  name: string;
  slug: string;
  tagline: string;
  description?: string;
  image: string;
  imageAlt?: string;
  status: "active" | "inactive";
  sortOrder: number;
  seoTitle?: string;
  seoDescription?: string;
  isFeatured: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const categorySchema = new Schema<ICategory>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    tagline: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    image: { type: String, required: true },
    imageAlt: { type: String, trim: true },
    status: { type: String, enum: ["active", "inactive"], default: "active" },
    sortOrder: { type: Number, default: 0 },
    seoTitle: { type: String, trim: true },
    seoDescription: { type: String, trim: true },
    isFeatured: { type: Boolean, default: false },
  },
  { timestamps: true },
);

categorySchema.index({ status: 1, sortOrder: 1 });

export const Category: Model<ICategory> =
  mongoose.models.Category || mongoose.model<ICategory>("Category", categorySchema);

export type { Types };
