import mongoose, { Schema, Document, Model } from "mongoose";

export type ContactStatus = "new" | "read" | "replied" | "archived";

export interface IContactMessage extends Document {
  name: string;
  email: string;
  subject: string;
  message: string;
  status: ContactStatus;
  adminNotes?: string;
  submittedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const contactMessageSchema = new Schema<IContactMessage>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    subject: { type: String, required: true, trim: true },
    message: { type: String, required: true },
    status: { type: String, enum: ["new", "read", "replied", "archived"], default: "new" },
    adminNotes: { type: String, trim: true },
    submittedAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

contactMessageSchema.index({ status: 1, submittedAt: -1 });

export const ContactMessage: Model<IContactMessage> =
  mongoose.models.ContactMessage ||
  mongoose.model<IContactMessage>("ContactMessage", contactMessageSchema);
