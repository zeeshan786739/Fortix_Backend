import { Request, Response } from "express";
import mongoose from "mongoose";
import { ContactMessage } from "../models/ContactMessage";
import { sendContactMessageNotification } from "../services/email.service";
import { AppError, catchAsync, sendSuccess } from "../utils/response";
import { contactMessageSchema, contactStatusSchema, adminNotesSchema } from "../utils/validators";

export const submitContactMessage = catchAsync(async (req: Request, res: Response) => {
  const body = contactMessageSchema.parse(req.body);
  const message = await ContactMessage.create({
    ...body,
    submittedAt: new Date(),
  });

  await sendContactMessageNotification({
    name: message.name,
    email: message.email,
    subject: message.subject,
    message: message.message,
    submittedAt: message.submittedAt,
  });

  sendSuccess(res, { id: message._id.toString(), message: "Thank you. Your message has been received." }, 201);
});

function buildListQuery(req: Request) {
  const { status, search, page = "1", limit = "20", from, to } = req.query;
  const filter: Record<string, unknown> = {};
  if (status) filter.status = String(status);
  if (search) {
    const q = String(search);
    filter.$or = [
      { name: { $regex: q, $options: "i" } },
      { email: { $regex: q, $options: "i" } },
      { subject: { $regex: q, $options: "i" } },
      { message: { $regex: q, $options: "i" } },
    ];
  }
  if (from || to) {
    filter.submittedAt = {};
    if (from) (filter.submittedAt as Record<string, Date>).$gte = new Date(String(from));
    if (to) (filter.submittedAt as Record<string, Date>).$lte = new Date(String(to));
  }
  const pageNum = Math.max(1, parseInt(String(page), 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(String(limit), 10) || 20));
  return { filter, pageNum, limitNum };
}

export const listAdminContactMessages = catchAsync(async (req: Request, res: Response) => {
  const { filter, pageNum, limitNum } = buildListQuery(req);
  const [items, total] = await Promise.all([
    ContactMessage.find(filter).sort({ submittedAt: -1 }).skip((pageNum - 1) * limitNum).limit(limitNum),
    ContactMessage.countDocuments(filter),
  ]);
  sendSuccess(
    res,
    items.map((m) => ({
      id: m._id.toString(),
      name: m.name,
      email: m.email,
      subject: m.subject,
      message: m.message,
      status: m.status,
      adminNotes: m.adminNotes,
      submittedAt: m.submittedAt,
      createdAt: m.createdAt,
    })),
    200,
    { total, page: pageNum, limit: limitNum, totalPages: Math.ceil(total / limitNum) },
  );
});

export const getAdminContactMessage = catchAsync(async (req: Request, res: Response) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) throw new AppError("Invalid message ID", 400);
  const message = await ContactMessage.findById(req.params.id);
  if (!message) throw new AppError("Message not found", 404);
  sendSuccess(res, {
    id: message._id.toString(),
    name: message.name,
    email: message.email,
    subject: message.subject,
    message: message.message,
    status: message.status,
    adminNotes: message.adminNotes,
    submittedAt: message.submittedAt,
    createdAt: message.createdAt,
  });
});

export const updateContactMessageStatus = catchAsync(async (req: Request, res: Response) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) throw new AppError("Invalid message ID", 400);
  const { status } = contactStatusSchema.parse(req.body);
  const message = await ContactMessage.findById(req.params.id);
  if (!message) throw new AppError("Message not found", 404);
  message.status = status;
  await message.save();
  sendSuccess(res, { id: message._id.toString(), status: message.status });
});

export const updateContactMessageNotes = catchAsync(async (req: Request, res: Response) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) throw new AppError("Invalid message ID", 400);
  const { adminNotes } = adminNotesSchema.parse(req.body);
  const message = await ContactMessage.findById(req.params.id);
  if (!message) throw new AppError("Message not found", 404);
  message.adminNotes = adminNotes;
  await message.save();
  sendSuccess(res, { id: message._id.toString(), adminNotes: message.adminNotes });
});

export const deleteContactMessage = catchAsync(async (req: Request, res: Response) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) throw new AppError("Invalid message ID", 400);
  const message = await ContactMessage.findByIdAndDelete(req.params.id);
  if (!message) throw new AppError("Message not found", 404);
  sendSuccess(res, { id: req.params.id });
});
