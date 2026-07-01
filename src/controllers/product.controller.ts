import { Request, Response } from "express";
import mongoose from "mongoose";
import { Category } from "../models/Category";
import { Product } from "../models/Product";
import { serializeProduct } from "../services/serializer.service";
import {
  buildProductFilter,
  paginateProducts,
  ProductQueryOptions,
} from "../services/product.service";
import { AppError, catchAsync, sendSuccess } from "../utils/response";
import { productSchema, statusSchema, stockSchema } from "../utils/validators";
import { flagsFromBadges, generateSlug } from "../utils/helpers";
import { getUploadPublicPath } from "../middleware/upload.middleware";

function parseProductQuery(req: Request): ProductQueryOptions {
  return {
    category: req.query.category as string | undefined,
    search: (req.query.q as string) || (req.query.search as string),
    minPrice: req.query.minPrice ? Number(req.query.minPrice) : undefined,
    maxPrice: req.query.maxPrice ? Number(req.query.maxPrice) : undefined,
    sort: req.query.sort as string | undefined,
    badge: req.query.badge as string | undefined,
    inStock: req.query.inStock !== undefined ? req.query.inStock === "true" : undefined,
    page: req.query.page ? Number(req.query.page) : undefined,
    limit: req.query.limit ? Number(req.query.limit) : undefined,
    status: req.query.status as string | undefined,
  };
}

async function resolveCategory(categorySlug: string) {
  const category = await Category.findOne({ slug: categorySlug });
  if (!category) throw new AppError("Category not found", 404);
  return category;
}

function applyBadgesToProduct(data: Record<string, unknown>) {
  const badges = (data.badges as string[] | undefined) || [];
  const flags = flagsFromBadges(badges as ("best-seller" | "new" | "sale")[]);
  return {
    ...data,
    badges,
    ...flags,
    isFeatured: data.isFeatured ?? flags.isFeatured,
    isBestSeller: data.isBestSeller ?? flags.isBestSeller,
    isNewArrival: data.isNewArrival ?? flags.isNewArrival,
    isOnSale: data.isOnSale ?? flags.isOnSale,
  };
}

export const listPublicProducts = catchAsync(async (req: Request, res: Response) => {
  const options = parseProductQuery(req);
  const filter = buildProductFilter(options, true);
  const result = await paginateProducts(filter, options);
  sendSuccess(
    res,
    result.items.map(serializeProduct),
    200,
    { total: result.total, page: result.page, limit: result.limit, totalPages: result.totalPages },
  );
});

export const searchPublicProducts = catchAsync(async (req: Request, res: Response) => {
  const options = parseProductQuery(req);
  if (!options.search?.trim()) throw new AppError("Search query is required", 400);
  const filter = buildProductFilter(options, true);
  const result = await paginateProducts(filter, options);
  sendSuccess(res, result.items.map(serializeProduct), 200, {
    total: result.total,
    page: result.page,
    limit: result.limit,
    totalPages: result.totalPages,
  });
});

export const getPublicProduct = catchAsync(async (req: Request, res: Response) => {
  const product = await Product.findOne({ slug: req.params.slug, status: "active" });
  if (!product) throw new AppError("Product not found", 404);
  sendSuccess(res, serializeProduct(product));
});

export const getProductsByCategory = catchAsync(async (req: Request, res: Response) => {
  const options = { ...parseProductQuery(req), category: req.params.categorySlug };
  const filter = buildProductFilter(options, true);
  const result = await paginateProducts(filter, options);
  sendSuccess(res, result.items.map(serializeProduct), 200, {
    total: result.total,
    page: result.page,
    limit: result.limit,
    totalPages: result.totalPages,
  });
});

export const getFeaturedProducts = catchAsync(async (req: Request, res: Response) => {
  const limit = Math.min(50, Number(req.query.limit) || 12);
  const items = await Product.find({ status: "active", isFeatured: true })
    .sort({ createdAt: -1 })
    .limit(limit);
  sendSuccess(res, items.map(serializeProduct));
});

export const getBestSellers = catchAsync(async (req: Request, res: Response) => {
  const limit = Math.min(50, Number(req.query.limit) || 50);
  const items = await Product.find({ status: "active", isBestSeller: true })
    .sort({ rating: -1 })
    .limit(limit);
  sendSuccess(res, items.map(serializeProduct));
});

export const getNewArrivals = catchAsync(async (req: Request, res: Response) => {
  const limit = Math.min(50, Number(req.query.limit) || 50);
  const items = await Product.find({ status: "active", isNewArrival: true })
    .sort({ createdAt: -1 })
    .limit(limit);
  sendSuccess(res, items.map(serializeProduct));
});

export const getOnSale = catchAsync(async (req: Request, res: Response) => {
  const limit = Math.min(50, Number(req.query.limit) || 50);
  const items = await Product.find({ status: "active", isOnSale: true })
    .sort({ price: 1 })
    .limit(limit);
  sendSuccess(res, items.map(serializeProduct));
});

export const listAdminProducts = catchAsync(async (req: Request, res: Response) => {
  const options = parseProductQuery(req);
  const filter = buildProductFilter(options, false);
  const result = await paginateProducts(filter, { ...options, limit: options.limit || 20 });
  sendSuccess(res, result.items.map(serializeProduct), 200, {
    total: result.total,
    page: result.page,
    limit: result.limit,
    totalPages: result.totalPages,
  });
});

export const getAdminProduct = catchAsync(async (req: Request, res: Response) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) throw new AppError("Invalid product ID", 400);
  const product = await Product.findById(req.params.id);
  if (!product) throw new AppError("Product not found", 404);
  sendSuccess(res, serializeProduct(product));
});

export const createProduct = catchAsync(async (req: Request, res: Response) => {
  const body = productSchema.parse(req.body);
  const category = await resolveCategory(body.categorySlug);
  const slug = body.slug?.trim() || generateSlug(body.name);
  const existing = await Product.findOne({ slug });
  if (existing) throw new AppError("Product slug already exists", 409);

  let image = body.image;
  const fileMap = req.files as { image?: Express.Multer.File[]; images?: Express.Multer.File[] } | undefined;
  if (fileMap?.image?.[0]) image = getUploadPublicPath("products", fileMap.image[0].filename);
  if (!image) throw new AppError("Product image is required", 400);
  const galleryFiles = fileMap?.images || [];
  const galleryImages = [
    ...(body.galleryImages || []),
    ...galleryFiles.map((f) => getUploadPublicPath("products", f.filename)),
  ];

  const productData = applyBadgesToProduct({ ...body, slug, image, galleryImages });
  const product = await Product.create({
    ...productData,
    category: category._id,
    categorySlug: category.slug,
    specs: body.specs || {},
  });
  sendSuccess(res, serializeProduct(product), 201);
});

export const updateProduct = catchAsync(async (req: Request, res: Response) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) throw new AppError("Invalid product ID", 400);
  const body = productSchema.partial().parse(req.body);

  const product = await Product.findById(req.params.id);
  if (!product) throw new AppError("Product not found", 404);

  if (body.categorySlug) {
    const category = await resolveCategory(body.categorySlug);
    product.category = category._id;
    product.categorySlug = category.slug;
  }

  if (body.slug && body.slug !== product.slug) {
    const dup = await Product.findOne({ slug: body.slug, _id: { $ne: product._id } });
    if (dup) throw new AppError("Product slug already exists", 409);
    product.slug = body.slug;
  } else if (body.name && !body.slug) {
    product.slug = generateSlug(body.name);
  }

  const fileMap = req.files as { image?: Express.Multer.File[]; images?: Express.Multer.File[] } | undefined;
  if (fileMap?.image?.[0]) {
    product.image = getUploadPublicPath("products", fileMap.image[0].filename);
  } else if (body.image) {
    product.image = body.image;
  }

  const galleryFiles = fileMap?.images || [];
  if (galleryFiles.length) {
    product.galleryImages = [
      ...(body.galleryImages || product.galleryImages || []),
      ...galleryFiles.map((f) => getUploadPublicPath("products", f.filename)),
    ];
  } else if (body.galleryImages) {
    product.galleryImages = body.galleryImages;
  }

  const merged = applyBadgesToProduct({ ...product.toObject(), ...body });
  Object.assign(product, {
    ...body,
    slug: product.slug,
    image: product.image,
    galleryImages: product.galleryImages,
    isFeatured: merged.isFeatured,
    isBestSeller: merged.isBestSeller,
    isNewArrival: merged.isNewArrival,
    isOnSale: merged.isOnSale,
    badges: merged.badges,
  });
  if (body.specs) product.specs = body.specs as Record<string, string>;
  await product.save();
  sendSuccess(res, serializeProduct(product));
});

export const deleteProduct = catchAsync(async (req: Request, res: Response) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) throw new AppError("Invalid product ID", 400);
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) throw new AppError("Product not found", 404);
  sendSuccess(res, { message: "Product deleted" });
});

export const updateProductStatus = catchAsync(async (req: Request, res: Response) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) throw new AppError("Invalid product ID", 400);
  const { status } = statusSchema.parse(req.body);
  const product = await Product.findByIdAndUpdate(req.params.id, { status }, { new: true });
  if (!product) throw new AppError("Product not found", 404);
  sendSuccess(res, serializeProduct(product));
});

export const updateProductStock = catchAsync(async (req: Request, res: Response) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) throw new AppError("Invalid product ID", 400);
  const { inStock, stockQuantity } = stockSchema.parse(req.body);
  const product = await Product.findById(req.params.id);
  if (!product) throw new AppError("Product not found", 404);
  product.inStock = inStock;
  if (stockQuantity !== undefined) product.stockQuantity = stockQuantity;
  await product.save();
  sendSuccess(res, serializeProduct(product));
});

export const listSitemapProducts = catchAsync(async (_req: Request, res: Response) => {
  const products = await Product.find({ status: "active" }).select("slug categorySlug updatedAt");
  sendSuccess(res, products);
});
