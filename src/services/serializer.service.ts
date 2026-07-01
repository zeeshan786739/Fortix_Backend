import { env } from "../config/env";
import { IBlog } from "../models/Blog";
import { IReview } from "../models/Review";
import { ICategory } from "../models/Category";
import { IProduct } from "../models/Product";
import { badgesFromFlags, toPublicUrl } from "../utils/helpers";

export function serializeCategory(cat: ICategory, productCount?: number) {
  return {
    id: cat._id.toString(),
    slug: cat.slug,
    name: cat.name,
    image: toPublicUrl(cat.image, env.backendUrl),
    tagline: cat.tagline,
    description: cat.description,
    imageAlt: cat.imageAlt,
    status: cat.status,
    sortOrder: cat.sortOrder,
    seoTitle: cat.seoTitle,
    seoDescription: cat.seoDescription,
    isFeatured: cat.isFeatured,
    productCount,
    createdAt: cat.createdAt,
    updatedAt: cat.updatedAt,
  };
}

export function serializeProduct(product: IProduct) {
  const specsObj =
    product.specs instanceof Map
      ? Object.fromEntries(product.specs.entries())
      : (product.specs as Record<string, string>) || {};

  const badges = badgesFromFlags({
    badges: product.badges,
    isBestSeller: product.isBestSeller,
    isNewArrival: product.isNewArrival,
    isOnSale: product.isOnSale,
  });

  return {
    id: product.legacyId || product._id.toString(),
    _id: product._id.toString(),
    slug: product.slug,
    name: product.name,
    category: product.categorySlug,
    categorySlug: product.categorySlug,
    price: product.price,
    originalPrice: product.originalPrice,
    rating: product.rating,
    reviews: product.reviews,
    image: toPublicUrl(product.image, env.backendUrl),
    galleryImages: (product.galleryImages || []).map((img) => toPublicUrl(img, env.backendUrl)),
    shortDesc: product.shortDesc,
    description: product.description,
    features: product.features,
    specs: specsObj,
    badges,
    inStock: product.inStock,
    stockQuantity: product.stockQuantity,
    sku: product.sku,
    brand: product.brand,
    status: product.status,
    isFeatured: product.isFeatured,
    isBestSeller: product.isBestSeller,
    isNewArrival: product.isNewArrival,
    isOnSale: product.isOnSale,
    seoTitle: product.seoTitle,
    seoDescription: product.seoDescription,
    seoKeywords: product.seoKeywords,
    createdAt: product.createdAt,
    updatedAt: product.updatedAt,
  };
}

export function serializeBlog(blog: IBlog) {
  return {
    id: blog._id.toString(),
    title: blog.title,
    slug: blog.slug,
    excerpt: blog.excerpt,
    content: blog.content,
    coverImage: toPublicUrl(blog.coverImage, env.backendUrl),
    coverImageAlt: blog.coverImageAlt,
    authorName: blog.authorName,
    authorRole: blog.authorRole,
    category: blog.category,
    tags: blog.tags,
    status: blog.status,
    isFeatured: blog.isFeatured,
    publishedAt: blog.publishedAt,
    readTime: blog.readTime,
    seoTitle: blog.seoTitle,
    seoDescription: blog.seoDescription,
    seoKeywords: blog.seoKeywords,
    canonicalUrl: blog.canonicalUrl,
    createdAt: blog.createdAt,
    updatedAt: blog.updatedAt,
  };
}

export function serializeReview(review: IReview) {
  return {
    id: review._id.toString(),
    customerName: review.customerName,
    customerTitle: review.customerTitle,
    customerAvatar: review.customerAvatar ? toPublicUrl(review.customerAvatar, env.backendUrl) : undefined,
    rating: review.rating,
    comment: review.comment,
    productName: review.productName,
    product: review.product?.toString(),
    location: review.location,
    status: review.status,
    isFeatured: review.isFeatured,
    sortOrder: review.sortOrder,
    createdAt: review.createdAt,
    updatedAt: review.updatedAt,
  };
}
