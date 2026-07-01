import { FilterQuery } from "mongoose";
import { Product, IProduct } from "../models/Product";

export interface ProductQueryOptions {
  category?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: string;
  badge?: string;
  inStock?: boolean;
  page?: number;
  limit?: number;
  status?: string;
}

export function buildProductFilter(options: ProductQueryOptions, publicOnly = true): FilterQuery<IProduct> {
  const filter: FilterQuery<IProduct> = {};

  if (publicOnly) {
    filter.status = "active";
  } else if (options.status) {
    filter.status = options.status;
  }

  if (options.category) filter.categorySlug = options.category;
  if (options.inStock !== undefined) filter.inStock = options.inStock;

  if (options.minPrice !== undefined || options.maxPrice !== undefined) {
    filter.price = {};
    if (options.minPrice !== undefined) filter.price.$gte = options.minPrice;
    if (options.maxPrice !== undefined) filter.price.$lte = options.maxPrice;
  }

  if (options.badge === "best-seller") filter.isBestSeller = true;
  if (options.badge === "new") filter.isNewArrival = true;
  if (options.badge === "sale") filter.isOnSale = true;

  if (options.search?.trim()) {
    const q = options.search.trim();
    filter.$or = [
      { name: { $regex: q, $options: "i" } },
      { shortDesc: { $regex: q, $options: "i" } },
      { description: { $regex: q, $options: "i" } },
      { categorySlug: { $regex: q, $options: "i" } },
      { slug: { $regex: q, $options: "i" } },
    ];
  }

  return filter;
}

export function buildProductSort(sort?: string): Record<string, 1 | -1> {
  switch (sort) {
    case "price-asc":
      return { price: 1 };
    case "price-desc":
      return { price: -1 };
    case "rating":
      return { rating: -1 };
    case "newest":
      return { createdAt: -1 };
    default:
      return { createdAt: -1 };
  }
}

export async function paginateProducts(filter: FilterQuery<IProduct>, options: ProductQueryOptions) {
  const page = Math.max(1, options.page || 1);
  const limit = Math.min(100, Math.max(1, options.limit || 50));
  const skip = (page - 1) * limit;
  const sort = buildProductSort(options.sort);

  const [items, total] = await Promise.all([
    Product.find(filter).sort(sort).skip(skip).limit(limit).populate("category"),
    Product.countDocuments(filter),
  ]);

  return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
}
