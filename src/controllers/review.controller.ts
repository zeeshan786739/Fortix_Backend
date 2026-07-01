import { Request, Response } from "express";
import mongoose from "mongoose";
import { Review } from "../models/Review";
import { serializeReview } from "../services/serializer.service";
import { AppError, catchAsync, sendSuccess } from "../utils/response";
import { reviewSchema, reviewStatusSchema, reviewReorderSchema } from "../utils/validators";
import { getUploadPublicPath } from "../middleware/upload.middleware";

export const listPublicReviews = catchAsync(async (_req: Request, res: Response) => {
  const items = await Review.find({ status: "active" }).sort({ sortOrder: 1, createdAt: -1 });
  sendSuccess(res, items.map(serializeReview));
});

export const listFeaturedReviews = catchAsync(async (_req: Request, res: Response) => {
  const items = await Review.find({ status: "active", isFeatured: true })
    .sort({ sortOrder: 1 })
    .limit(12);
  sendSuccess(res, items.map(serializeReview));
});

export const listAdminReviews = catchAsync(async (_req: Request, res: Response) => {
  const items = await Review.find().sort({ sortOrder: 1, createdAt: -1 });
  sendSuccess(res, items.map(serializeReview));
});

export const getAdminReview = catchAsync(async (req: Request, res: Response) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) throw new AppError("Invalid review ID", 400);
  const review = await Review.findById(req.params.id);
  if (!review) throw new AppError("Review not found", 404);
  sendSuccess(res, serializeReview(review));
});

export const createReview = catchAsync(async (req: Request, res: Response) => {
  const body = reviewSchema.parse(req.body);
  let customerAvatar = body.customerAvatar;
  if (req.file) customerAvatar = getUploadPublicPath("reviews", req.file.filename);
  const review = await Review.create({
    ...body,
    customerAvatar,
    product: body.product && mongoose.Types.ObjectId.isValid(body.product) ? body.product : undefined,
  });
  sendSuccess(res, serializeReview(review), 201);
});

export const updateReview = catchAsync(async (req: Request, res: Response) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) throw new AppError("Invalid review ID", 400);
  const body = reviewSchema.parse(req.body);
  const review = await Review.findById(req.params.id);
  if (!review) throw new AppError("Review not found", 404);

  let customerAvatar = body.customerAvatar || review.customerAvatar;
  if (req.file) customerAvatar = getUploadPublicPath("reviews", req.file.filename);

  Object.assign(review, {
    ...body,
    customerAvatar,
    product: body.product && mongoose.Types.ObjectId.isValid(body.product) ? body.product : undefined,
  });
  await review.save();
  sendSuccess(res, serializeReview(review));
});

export const deleteReview = catchAsync(async (req: Request, res: Response) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) throw new AppError("Invalid review ID", 400);
  const review = await Review.findByIdAndDelete(req.params.id);
  if (!review) throw new AppError("Review not found", 404);
  sendSuccess(res, { id: req.params.id });
});

export const updateReviewStatus = catchAsync(async (req: Request, res: Response) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) throw new AppError("Invalid review ID", 400);
  const { status } = reviewStatusSchema.parse(req.body);
  const review = await Review.findById(req.params.id);
  if (!review) throw new AppError("Review not found", 404);
  review.status = status;
  await review.save();
  sendSuccess(res, serializeReview(review));
});

export const reorderReviews = catchAsync(async (req: Request, res: Response) => {
  const { items } = reviewReorderSchema.parse(req.body);
  await Promise.all(
    items.map((item) =>
      Review.findByIdAndUpdate(item.id, { sortOrder: item.sortOrder }),
    ),
  );
  const reviews = await Review.find().sort({ sortOrder: 1 });
  sendSuccess(res, reviews.map(serializeReview));
});
