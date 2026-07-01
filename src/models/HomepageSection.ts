import mongoose, { Schema, Document, Model, Types } from "mongoose";

export type HomepageSectionKey = "hero_cards" | "new_arrivals" | "top_picks" | "deals";
export type HomepageSectionMode = "auto" | "manual";

export interface IHomepageSection extends Document {
  key: HomepageSectionKey;
  title?: string;
  subtitle?: string;
  mode: HomepageSectionMode;
  selectedProducts: Types.ObjectId[];
  status: "active" | "inactive";
  sortOrder: number;
  limit: number;
  settings: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

const homepageSectionSchema = new Schema<IHomepageSection>(
  {
    key: {
      type: String,
      enum: ["hero_cards", "new_arrivals", "top_picks", "deals"],
      required: true,
      unique: true,
    },
    title: { type: String, trim: true },
    subtitle: { type: String, trim: true },
    mode: { type: String, enum: ["auto", "manual"], default: "auto" },
    selectedProducts: [{ type: Schema.Types.ObjectId, ref: "Product" }],
    status: { type: String, enum: ["active", "inactive"], default: "active" },
    sortOrder: { type: Number, default: 0 },
    limit: { type: Number, default: 12 },
    settings: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true },
);

export const HomepageSection: Model<IHomepageSection> =
  mongoose.models.HomepageSection ||
  mongoose.model<IHomepageSection>("HomepageSection", homepageSectionSchema);
