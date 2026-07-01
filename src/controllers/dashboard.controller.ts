import { Response, Request } from "express";
import { Category } from "../models/Category";
import { Product } from "../models/Product";
import { Blog } from "../models/Blog";
import { Review } from "../models/Review";
import { ContactMessage } from "../models/ContactMessage";
import { WholesaleApplication } from "../models/WholesaleApplication";
import { serializeProduct, serializeBlog } from "../services/serializer.service";
import { catchAsync, sendSuccess } from "../utils/response";

export const getDashboardStats = catchAsync(async (_req: Request, res: Response) => {
  const [
    totalProducts,
    activeProducts,
    draftProducts,
    outOfStockProducts,
    totalCategories,
    activeCategories,
    featuredProducts,
    bestSellers,
    onSaleProducts,
    totalBlogs,
    publishedBlogs,
    activeReviews,
    newContactMessages,
    newWholesaleApplications,
  ] = await Promise.all([
    Product.countDocuments(),
    Product.countDocuments({ status: "active" }),
    Product.countDocuments({ status: "draft" }),
    Product.countDocuments({ inStock: false }),
    Category.countDocuments(),
    Category.countDocuments({ status: "active" }),
    Product.countDocuments({ isFeatured: true, status: "active" }),
    Product.countDocuments({ isBestSeller: true, status: "active" }),
    Product.countDocuments({ isOnSale: true, status: "active" }),
    Blog.countDocuments(),
    Blog.countDocuments({ status: "published" }),
    Review.countDocuments({ status: "active" }),
    ContactMessage.countDocuments({ status: "new" }),
    WholesaleApplication.countDocuments({ status: "new" }),
  ]);

  sendSuccess(res, {
    totalProducts,
    activeProducts,
    draftProducts,
    outOfStockProducts,
    totalCategories,
    activeCategories,
    featuredProducts,
    bestSellers,
    onSaleProducts,
    totalBlogs,
    publishedBlogs,
    activeReviews,
    newContactMessages,
    newWholesaleApplications,
  });
});

export const getRecentProducts = catchAsync(async (_req: Request, res: Response) => {
  const items = await Product.find().sort({ createdAt: -1 }).limit(8);
  sendSuccess(res, items.map(serializeProduct));
});

export const getCategorySummary = catchAsync(async (_req: Request, res: Response) => {
  const summary = await Product.aggregate([
    { $group: { _id: "$categorySlug", count: { $sum: 1 }, active: { $sum: { $cond: [{ $eq: ["$status", "active"] }, 1, 0] } } } },
    { $sort: { count: -1 } },
  ]);
  const categories = await Category.find().select("name slug");
  const nameMap = new Map(categories.map((c) => [c.slug, c.name]));
  sendSuccess(
    res,
    summary.map((s) => ({
      categorySlug: s._id,
      categoryName: nameMap.get(s._id as string) || s._id,
      count: s.count,
      active: s.active,
    })),
  );
});

export const getRecentContactMessages = catchAsync(async (_req: Request, res: Response) => {
  const items = await ContactMessage.find().sort({ submittedAt: -1 }).limit(5);
  sendSuccess(
    res,
    items.map((m) => ({
      id: m._id.toString(),
      name: m.name,
      email: m.email,
      subject: m.subject,
      status: m.status,
      submittedAt: m.submittedAt,
    })),
  );
});

export const getRecentWholesaleApplications = catchAsync(async (_req: Request, res: Response) => {
  const items = await WholesaleApplication.find().sort({ submittedAt: -1 }).limit(5);
  sendSuccess(
    res,
    items.map((a) => ({
      id: a._id.toString(),
      companyName: a.companyName,
      contactName: a.contactName,
      email: a.email,
      status: a.status,
      submittedAt: a.submittedAt,
    })),
  );
});

export const getRecentBlogs = catchAsync(async (_req: Request, res: Response) => {
  const items = await Blog.find().sort({ updatedAt: -1 }).limit(5);
  sendSuccess(res, items.map(serializeBlog));
});
