import { Request, Response } from "express";
import mongoose from "mongoose";
import { Blog } from "../models/Blog";
import { serializeBlog } from "../services/serializer.service";
import { AppError, catchAsync, sendSuccess } from "../utils/response";
import { blogSchema, blogStatusSchema, blogFeaturedSchema } from "../utils/validators";
import { generateSlug } from "../utils/helpers";
import { getUploadPublicPath } from "../middleware/upload.middleware";

function buildBlogQuery(req: Request, publishedOnly: boolean) {
  const { search, category, tag, page = "1", limit = "12", sort = "newest" } = req.query;
  const filter: Record<string, unknown> = publishedOnly ? { status: "published" } : {};
  if (category) filter.category = String(category);
  if (tag) filter.tags = String(tag);
  if (search) {
    const q = String(search);
    filter.$or = [
      { title: { $regex: q, $options: "i" } },
      { excerpt: { $regex: q, $options: "i" } },
      { content: { $regex: q, $options: "i" } },
    ];
  }
  const pageNum = Math.max(1, parseInt(String(page), 10) || 1);
  const limitNum = Math.min(50, Math.max(1, parseInt(String(limit), 10) || 12));
  const sortMap: Record<string, Record<string, 1 | -1>> = {
    newest: { publishedAt: -1, createdAt: -1 },
    oldest: { publishedAt: 1, createdAt: 1 },
    title: { title: 1 },
  };
  return { filter, pageNum, limitNum, sortBy: sortMap[String(sort)] || sortMap.newest };
}

async function listBlogs(req: Request, res: Response, publishedOnly: boolean) {
  const { filter, pageNum, limitNum, sortBy } = buildBlogQuery(req, publishedOnly);
  const [items, total] = await Promise.all([
    Blog.find(filter).sort(sortBy).skip((pageNum - 1) * limitNum).limit(limitNum),
    Blog.countDocuments(filter),
  ]);
  sendSuccess(res, items.map(serializeBlog), 200, {
    total,
    page: pageNum,
    limit: limitNum,
    totalPages: Math.ceil(total / limitNum),
  });
}

export const listPublicBlogs = catchAsync(async (req: Request, res: Response) => {
  await listBlogs(req, res, true);
});

export const listFeaturedBlogs = catchAsync(async (_req: Request, res: Response) => {
  const items = await Blog.find({ status: "published", isFeatured: true })
    .sort({ publishedAt: -1 })
    .limit(6);
  sendSuccess(res, items.map(serializeBlog));
});

export const getPublicBlogBySlug = catchAsync(async (req: Request, res: Response) => {
  const blog = await Blog.findOne({ slug: req.params.slug, status: "published" });
  if (!blog) throw new AppError("Blog not found", 404);
  sendSuccess(res, serializeBlog(blog));
});

export const getPublicBlogsByCategory = catchAsync(async (req: Request, res: Response) => {
  req.query.category = req.params.category;
  await listBlogs(req, res, true);
});

export const getPublicBlogsByTag = catchAsync(async (req: Request, res: Response) => {
  req.query.tag = req.params.tag;
  await listBlogs(req, res, true);
});

export const listAdminBlogs = catchAsync(async (req: Request, res: Response) => {
  await listBlogs(req, res, false);
});

export const getAdminBlog = catchAsync(async (req: Request, res: Response) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) throw new AppError("Invalid blog ID", 400);
  const blog = await Blog.findById(req.params.id);
  if (!blog) throw new AppError("Blog not found", 404);
  sendSuccess(res, serializeBlog(blog));
});

export const createBlog = catchAsync(async (req: Request, res: Response) => {
  const body = blogSchema.parse(req.body);
  const slug = body.slug?.trim() || generateSlug(body.title);
  if (await Blog.findOne({ slug })) throw new AppError("Blog slug already exists", 409);

  let coverImage = body.coverImage || "";
  if (req.file) coverImage = getUploadPublicPath("blogs", req.file.filename);
  if (!coverImage) throw new AppError("Cover image is required", 400);

  const blog = await Blog.create({
    ...body,
    slug,
    coverImage,
    publishedAt: body.status === "published" ? body.publishedAt || new Date() : body.publishedAt,
  });
  sendSuccess(res, serializeBlog(blog), 201);
});

export const updateBlog = catchAsync(async (req: Request, res: Response) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) throw new AppError("Invalid blog ID", 400);
  const body = blogSchema.parse(req.body);
  const blog = await Blog.findById(req.params.id);
  if (!blog) throw new AppError("Blog not found", 404);

  const slug = body.slug?.trim() || blog.slug;
  if (slug !== blog.slug && (await Blog.findOne({ slug }))) {
    throw new AppError("Blog slug already exists", 409);
  }

  let coverImage = body.coverImage || blog.coverImage;
  if (req.file) coverImage = getUploadPublicPath("blogs", req.file.filename);

  Object.assign(blog, { ...body, slug, coverImage });
  if (body.status === "published" && !blog.publishedAt) blog.publishedAt = new Date();
  await blog.save();
  sendSuccess(res, serializeBlog(blog));
});

export const deleteBlog = catchAsync(async (req: Request, res: Response) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) throw new AppError("Invalid blog ID", 400);
  const blog = await Blog.findByIdAndDelete(req.params.id);
  if (!blog) throw new AppError("Blog not found", 404);
  sendSuccess(res, { id: req.params.id });
});

export const updateBlogStatus = catchAsync(async (req: Request, res: Response) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) throw new AppError("Invalid blog ID", 400);
  const { status } = blogStatusSchema.parse(req.body);
  const blog = await Blog.findById(req.params.id);
  if (!blog) throw new AppError("Blog not found", 404);
  blog.status = status;
  if (status === "published" && !blog.publishedAt) blog.publishedAt = new Date();
  await blog.save();
  sendSuccess(res, serializeBlog(blog));
});

export const updateBlogFeatured = catchAsync(async (req: Request, res: Response) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) throw new AppError("Invalid blog ID", 400);
  const { isFeatured } = blogFeaturedSchema.parse(req.body);
  const blog = await Blog.findById(req.params.id);
  if (!blog) throw new AppError("Blog not found", 404);
  blog.isFeatured = Boolean(isFeatured);
  await blog.save();
  sendSuccess(res, serializeBlog(blog));
});

export const getRelatedBlogs = catchAsync(async (req: Request, res: Response) => {
  const blog = await Blog.findOne({ slug: req.params.slug, status: "published" });
  if (!blog) throw new AppError("Blog not found", 404);
  const related = await Blog.find({
    _id: { $ne: blog._id },
    status: "published",
    $or: [{ category: blog.category }, { tags: { $in: blog.tags } }],
  })
    .sort({ publishedAt: -1 })
    .limit(3);
  sendSuccess(res, related.map(serializeBlog));
});
