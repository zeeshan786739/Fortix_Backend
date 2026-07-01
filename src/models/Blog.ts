import mongoose, { Schema, Document, Model } from "mongoose";

export type BlogStatus = "draft" | "published";

export interface IBlog extends Document {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage: string;
  coverImageAlt?: string;
  authorName: string;
  authorRole?: string;
  category: string;
  tags: string[];
  status: BlogStatus;
  isFeatured: boolean;
  publishedAt?: Date;
  readTime?: number;
  seoTitle?: string;
  seoDescription?: string;
  seoKeywords: string[];
  canonicalUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

const blogSchema = new Schema<IBlog>(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    excerpt: { type: String, required: true },
    content: { type: String, required: true },
    coverImage: { type: String, required: true },
    coverImageAlt: { type: String, trim: true },
    authorName: { type: String, required: true, trim: true },
    authorRole: { type: String, trim: true },
    category: { type: String, required: true, trim: true },
    tags: { type: [String], default: [] },
    status: { type: String, enum: ["draft", "published"], default: "draft" },
    isFeatured: { type: Boolean, default: false },
    publishedAt: { type: Date },
    readTime: { type: Number, min: 1 },
    seoTitle: { type: String, trim: true },
    seoDescription: { type: String, trim: true },
    seoKeywords: { type: [String], default: [] },
    canonicalUrl: { type: String, trim: true },
  },
  { timestamps: true },
);

blogSchema.index({ status: 1, publishedAt: -1 });
blogSchema.index({ category: 1 });

export const Blog: Model<IBlog> = mongoose.models.Blog || mongoose.model<IBlog>("Blog", blogSchema);
