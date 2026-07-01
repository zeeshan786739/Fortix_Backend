import { Request, Response } from "express";
import mongoose from "mongoose";
import { Category } from "../models/Category";
import { Product } from "../models/Product";
import { serializeCategory } from "../services/serializer.service";
import { AppError, catchAsync, sendSuccess } from "../utils/response";
import { categorySchema, reorderCategoriesSchema, categoryStatusSchema } from "../utils/validators";
import { generateSlug } from "../utils/helpers";
import { getUploadPublicPath } from "../middleware/upload.middleware";

async function getProductCountMap() {
  const counts = await Product.aggregate([
    { $match: { status: "active" } },
    { $group: { _id: "$categorySlug", count: { $sum: 1 } } },
  ]);
  return new Map(counts.map((c) => [c._id as string, c.count as number]));
}

export const listPublicCategories = catchAsync(async (_req: Request, res: Response) => {
  const categories = await Category.find({ status: "active" }).sort({ sortOrder: 1, name: 1 });
  const countMap = await getProductCountMap();
  sendSuccess(
    res,
    categories.map((c) => serializeCategory(c, countMap.get(c.slug) || 0)),
  );
});

export const getPublicCategory = catchAsync(async (req: Request, res: Response) => {
  const cat = await Category.findOne({ slug: req.params.slug, status: "active" });
  if (!cat) throw new AppError("Category not found", 404);
  const count = await Product.countDocuments({ categorySlug: cat.slug, status: "active" });
  sendSuccess(res, serializeCategory(cat, count));
});

export const listAdminCategories = catchAsync(async (_req: Request, res: Response) => {
  const categories = await Category.find().sort({ sortOrder: 1, name: 1 });
  const counts = await Product.aggregate([{ $group: { _id: "$categorySlug", count: { $sum: 1 } } }]);
  const countMap = new Map(counts.map((c) => [c._id as string, c.count as number]));
  sendSuccess(
    res,
    categories.map((c) => serializeCategory(c, countMap.get(c.slug) || 0)),
  );
});

export const getAdminCategory = catchAsync(async (req: Request, res: Response) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) throw new AppError("Invalid category ID", 400);
  const cat = await Category.findById(req.params.id);
  if (!cat) throw new AppError("Category not found", 404);
  const count = await Product.countDocuments({ category: cat._id });
  sendSuccess(res, serializeCategory(cat, count));
});

export const createCategory = catchAsync(async (req: Request, res: Response) => {
  const body = categorySchema.parse(req.body);
  const slug = body.slug?.trim() || generateSlug(body.name);
  const existing = await Category.findOne({ slug });
  if (existing) throw new AppError("Category slug already exists", 409);

  let image = body.image;
  if (req.file) {
    image = getUploadPublicPath("categories", req.file.filename);
  }
  if (!image) throw new AppError("Category image is required", 400);

  const cat = await Category.create({ ...body, slug, image });
  sendSuccess(res, serializeCategory(cat, 0), 201);
});

export const updateCategory = catchAsync(async (req: Request, res: Response) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) throw new AppError("Invalid category ID", 400);
  const body = categorySchema.partial().parse(req.body);
  const cat = await Category.findById(req.params.id);
  if (!cat) throw new AppError("Category not found", 404);

  if (body.slug && body.slug !== cat.slug) {
    const dup = await Category.findOne({ slug: body.slug, _id: { $ne: cat._id } });
    if (dup) throw new AppError("Category slug already exists", 409);
    cat.slug = body.slug;
    await Product.updateMany({ category: cat._id }, { categorySlug: body.slug });
  }

  if (req.file) {
    cat.image = getUploadPublicPath("categories", req.file.filename);
  } else if (body.image) {
    cat.image = body.image;
  }

  Object.assign(cat, {
    ...body,
    slug: cat.slug,
    image: cat.image,
  });
  await cat.save();
  const count = await Product.countDocuments({ category: cat._id });
  sendSuccess(res, serializeCategory(cat, count));
});

export const deleteCategory = catchAsync(async (req: Request, res: Response) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) throw new AppError("Invalid category ID", 400);
  const cat = await Category.findById(req.params.id);
  if (!cat) throw new AppError("Category not found", 404);
  const productCount = await Product.countDocuments({ category: cat._id });
  if (productCount > 0) throw new AppError("Cannot delete category with products", 400);
  await cat.deleteOne();
  sendSuccess(res, { message: "Category deleted" });
});

export const updateCategoryStatus = catchAsync(async (req: Request, res: Response) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) throw new AppError("Invalid category ID", 400);
  const { status } = categoryStatusSchema.parse(req.body);
  const cat = await Category.findByIdAndUpdate(req.params.id, { status }, { new: true });
  if (!cat) throw new AppError("Category not found", 404);
  sendSuccess(res, serializeCategory(cat));
});

export const reorderCategories = catchAsync(async (req: Request, res: Response) => {
  const { items } = reorderCategoriesSchema.parse(req.body);
  await Promise.all(
    items.map((item) =>
      Category.findByIdAndUpdate(item.id, { sortOrder: item.sortOrder }),
    ),
  );
  sendSuccess(res, { message: "Categories reordered" });
});

export const listSitemapCategories = catchAsync(async (_req: Request, res: Response) => {
  const categories = await Category.find({ status: "active" }).select("slug updatedAt");
  sendSuccess(res, categories);
});
