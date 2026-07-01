import mongoose, { Schema, Document, Model } from "mongoose";

export type WholesaleStatus = "new" | "reviewed" | "approved" | "rejected";

export interface IWholesaleApplication extends Document {
  companyName: string;
  contactName: string;
  role: string;
  email: string;
  phone: string;
  businessType: string;
  estimatedMonthlyVolume: string;
  categoriesOfInterest: string[];
  message: string;
  status: WholesaleStatus;
  adminNotes?: string;
  submittedAt: Date;
  reviewedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const wholesaleApplicationSchema = new Schema<IWholesaleApplication>(
  {
    companyName: { type: String, required: true, trim: true },
    contactName: { type: String, required: true, trim: true },
    role: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    businessType: { type: String, required: true, trim: true },
    estimatedMonthlyVolume: { type: String, required: true, trim: true },
    categoriesOfInterest: { type: [String], default: [] },
    message: { type: String, default: "" },
    status: { type: String, enum: ["new", "reviewed", "approved", "rejected"], default: "new" },
    adminNotes: { type: String, trim: true },
    submittedAt: { type: Date, default: Date.now },
    reviewedAt: { type: Date },
  },
  { timestamps: true },
);

wholesaleApplicationSchema.index({ status: 1, submittedAt: -1 });

export const WholesaleApplication: Model<IWholesaleApplication> =
  mongoose.models.WholesaleApplication ||
  mongoose.model<IWholesaleApplication>("WholesaleApplication", wholesaleApplicationSchema);
