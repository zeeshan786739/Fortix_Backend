import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface IReview extends Document {
  customerName: string;
  customerTitle?: string;
  customerAvatar?: string;
  rating: number;
  comment: string;
  productName?: string;
  product?: Types.ObjectId;
  location?: string;
  status: "active" | "inactive";
  isFeatured: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const reviewSchema = new Schema<IReview>(
  {
    customerName: { type: String, required: true, trim: true },
    customerTitle: { type: String, trim: true },
    customerAvatar: { type: String, trim: true },
    rating: { type: Number, required: true, min: 1, max: 5, default: 5 },
    comment: { type: String, required: true },
    productName: { type: String, trim: true },
    product: { type: Schema.Types.ObjectId, ref: "Product" },
    location: { type: String, trim: true },
    status: { type: String, enum: ["active", "inactive"], default: "active" },
    isFeatured: { type: Boolean, default: false },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true },
);

reviewSchema.index({ status: 1, sortOrder: 1 });

export const Review: Model<IReview> =
  mongoose.models.Review || mongoose.model<IReview>("Review", reviewSchema);
