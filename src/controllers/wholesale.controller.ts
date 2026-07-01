import { Request, Response } from "express";
import mongoose from "mongoose";
import { WholesaleApplication } from "../models/WholesaleApplication";
import { sendWholesaleApplicationNotification } from "../services/email.service";
import { AppError, catchAsync, sendSuccess } from "../utils/response";
import { wholesaleApplicationSchema, wholesaleStatusSchema, adminNotesSchema } from "../utils/validators";

export const submitWholesaleApplication = catchAsync(async (req: Request, res: Response) => {
  const body = wholesaleApplicationSchema.parse(req.body);
  const application = await WholesaleApplication.create({
    ...body,
    categoriesOfInterest: body.categoriesOfInterest || [],
    message: body.message || "",
    submittedAt: new Date(),
  });

  await sendWholesaleApplicationNotification({
    companyName: application.companyName,
    contactName: application.contactName,
    role: application.role,
    email: application.email,
    phone: application.phone,
    businessType: application.businessType,
    estimatedMonthlyVolume: application.estimatedMonthlyVolume,
    categoriesOfInterest: application.categoriesOfInterest,
    message: application.message,
    submittedAt: application.submittedAt,
  });

  sendSuccess(
    res,
    { id: application._id.toString(), message: "Thank you. Your wholesale application has been received." },
    201,
  );
});

function buildListQuery(req: Request) {
  const { status, search, page = "1", limit = "20", from, to } = req.query;
  const filter: Record<string, unknown> = {};
  if (status) filter.status = String(status);
  if (search) {
    const q = String(search);
    filter.$or = [
      { companyName: { $regex: q, $options: "i" } },
      { contactName: { $regex: q, $options: "i" } },
      { email: { $regex: q, $options: "i" } },
      { phone: { $regex: q, $options: "i" } },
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

function serializeApplication(app: InstanceType<typeof WholesaleApplication>) {
  return {
    id: app._id.toString(),
    companyName: app.companyName,
    contactName: app.contactName,
    role: app.role,
    email: app.email,
    phone: app.phone,
    businessType: app.businessType,
    estimatedMonthlyVolume: app.estimatedMonthlyVolume,
    categoriesOfInterest: app.categoriesOfInterest,
    message: app.message,
    status: app.status,
    adminNotes: app.adminNotes,
    submittedAt: app.submittedAt,
    reviewedAt: app.reviewedAt,
    createdAt: app.createdAt,
  };
}

export const listAdminWholesaleApplications = catchAsync(async (req: Request, res: Response) => {
  const { filter, pageNum, limitNum } = buildListQuery(req);
  const [items, total] = await Promise.all([
    WholesaleApplication.find(filter)
      .sort({ submittedAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    WholesaleApplication.countDocuments(filter),
  ]);
  sendSuccess(res, items.map(serializeApplication), 200, {
    total,
    page: pageNum,
    limit: limitNum,
    totalPages: Math.ceil(total / limitNum),
  });
});

export const getAdminWholesaleApplication = catchAsync(async (req: Request, res: Response) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) throw new AppError("Invalid application ID", 400);
  const app = await WholesaleApplication.findById(req.params.id);
  if (!app) throw new AppError("Application not found", 404);
  sendSuccess(res, serializeApplication(app));
});

export const updateWholesaleApplicationStatus = catchAsync(async (req: Request, res: Response) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) throw new AppError("Invalid application ID", 400);
  const { status } = wholesaleStatusSchema.parse(req.body);
  const app = await WholesaleApplication.findById(req.params.id);
  if (!app) throw new AppError("Application not found", 404);
  app.status = status;
  app.reviewedAt = new Date();
  await app.save();
  sendSuccess(res, serializeApplication(app));
});

export const updateWholesaleApplicationNotes = catchAsync(async (req: Request, res: Response) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) throw new AppError("Invalid application ID", 400);
  const { adminNotes } = adminNotesSchema.parse(req.body);
  const app = await WholesaleApplication.findById(req.params.id);
  if (!app) throw new AppError("Application not found", 404);
  app.adminNotes = adminNotes;
  await app.save();
  sendSuccess(res, serializeApplication(app));
});

export const deleteWholesaleApplication = catchAsync(async (req: Request, res: Response) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) throw new AppError("Invalid application ID", 400);
  const app = await WholesaleApplication.findByIdAndDelete(req.params.id);
  if (!app) throw new AppError("Application not found", 404);
  sendSuccess(res, { id: req.params.id });
});
