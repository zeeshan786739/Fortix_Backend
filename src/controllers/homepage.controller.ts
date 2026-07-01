import { Request, Response } from "express";
import mongoose from "mongoose";
import { HomepageSection, HomepageSectionKey } from "../models/HomepageSection";
import { Product } from "../models/Product";
import { getAllHomepageSections, resolveSectionProducts } from "../services/homepage.service";
import { serializeProduct } from "../services/serializer.service";
import { AppError, catchAsync, sendSuccess } from "../utils/response";
import { homepageSectionSchema } from "../utils/validators";

const VALID_KEYS: HomepageSectionKey[] = ["hero_cards", "new_arrivals", "top_picks", "deals"];

function assertKey(key: string): HomepageSectionKey {
  if (!VALID_KEYS.includes(key as HomepageSectionKey)) {
    throw new AppError("Invalid homepage section key", 400);
  }
  return key as HomepageSectionKey;
}

export const getPublicHomepage = catchAsync(async (_req: Request, res: Response) => {
  sendSuccess(res, await getAllHomepageSections());
});

export const getPublicHeroCards = catchAsync(async (_req: Request, res: Response) => {
  sendSuccess(res, await resolveSectionProducts("hero_cards"));
});

export const getPublicNewArrivals = catchAsync(async (_req: Request, res: Response) => {
  sendSuccess(res, await resolveSectionProducts("new_arrivals"));
});

export const getPublicTopPicks = catchAsync(async (_req: Request, res: Response) => {
  sendSuccess(res, await resolveSectionProducts("top_picks"));
});

export const getPublicDeals = catchAsync(async (_req: Request, res: Response) => {
  sendSuccess(res, await resolveSectionProducts("deals"));
});

export const listAdminHomepageSections = catchAsync(async (_req: Request, res: Response) => {
  const sections = await HomepageSection.find().sort({ sortOrder: 1 });
  const populated = await Promise.all(
    sections.map(async (section) => {
      const products = await Product.find({ _id: { $in: section.selectedProducts } });
      const map = new Map(products.map((p) => [p._id.toString(), p]));
      const ordered = section.selectedProducts
        .map((id) => map.get(id.toString()))
        .filter((p) => p != null)
        .map((p) => serializeProduct(p!));
      const resolved = await resolveSectionProducts(section.key);
      return {
        key: section.key,
        title: section.title,
        subtitle: section.subtitle,
        mode: section.mode,
        status: section.status,
        sortOrder: section.sortOrder,
        limit: section.limit,
        settings: section.settings,
        selectedProducts: section.selectedProducts.map((id) => id.toString()),
        products: ordered,
        resolvedProducts: resolved.products,
      };
    }),
  );
  sendSuccess(res, populated);
});

export const getAdminHomepageSection = catchAsync(async (req: Request, res: Response) => {
  const key = assertKey(req.params.key);
  let section = await HomepageSection.findOne({ key });
  if (!section) {
    section = await HomepageSection.create({
      key,
      mode: key === "hero_cards" || key === "top_picks" ? "manual" : "auto",
      limit: key === "hero_cards" ? 3 : 12,
    });
  }
  const products = await Product.find({ _id: { $in: section.selectedProducts } });
  const map = new Map(products.map((p) => [p._id.toString(), p]));
  const ordered = section.selectedProducts
    .map((id) => map.get(id.toString()))
    .filter((p) => p != null)
    .map((p) => serializeProduct(p!));
  const resolved = await resolveSectionProducts(key);
  sendSuccess(res, {
    key: section.key,
    title: section.title,
    subtitle: section.subtitle,
    mode: section.mode,
    status: section.status,
    sortOrder: section.sortOrder,
    limit: section.limit,
    settings: section.settings,
    selectedProducts: section.selectedProducts.map((id) => id.toString()),
    products: ordered,
    resolvedProducts: resolved.products,
  });
});

export const getAdminHomepageSectionPreview = catchAsync(async (req: Request, res: Response) => {
  const key = assertKey(req.params.key);
  const resolved = await resolveSectionProducts(key);
  sendSuccess(res, {
    key: resolved.key,
    mode: resolved.mode,
    products: resolved.products,
  });
});

export const updateAdminHomepageSection = catchAsync(async (req: Request, res: Response) => {
  const key = assertKey(req.params.key);
  const body = homepageSectionSchema.parse(req.body);

  if (key === "hero_cards") {
    if (body.selectedProducts && body.selectedProducts.length > 3) {
      throw new AppError("Hero cards support a maximum of 3 products", 400);
    }
    body.mode = "manual";
    body.limit = 3;
    body.status = body.status ?? "active";
  }

  if (key === "top_picks") {
    body.mode = "manual";
    body.status = body.status ?? "active";
  }

  if (key === "new_arrivals" || key === "deals") {
    body.status = body.status ?? "active";
    if (!body.limit) body.limit = 12;
  }

  const productIds = body.selectedProducts?.map((id) => {
    if (!mongoose.Types.ObjectId.isValid(id)) throw new AppError(`Invalid product ID: ${id}`, 400);
    return new mongoose.Types.ObjectId(id);
  });

  if (productIds?.length) {
    const existing = await Product.find({ _id: { $in: productIds } }).select("_id");
    if (existing.length !== productIds.length) {
      throw new AppError("One or more selected products are invalid or no longer exist", 400);
    }
  }

  let section = await HomepageSection.findOne({ key });
  if (!section) {
    section = new HomepageSection({
      key,
      mode: key === "hero_cards" || key === "top_picks" ? "manual" : "auto",
      limit: key === "hero_cards" ? 3 : 12,
      status: "active",
    });
  }

  if (body.title !== undefined) section.title = body.title;
  if (body.subtitle !== undefined) section.subtitle = body.subtitle;
  if (body.mode !== undefined) section.mode = body.mode;
  if (body.status !== undefined) section.status = body.status;
  if (body.sortOrder !== undefined) section.sortOrder = body.sortOrder;
  if (body.limit !== undefined) section.limit = body.limit;
  if (body.settings !== undefined) section.settings = body.settings;
  if (productIds !== undefined) section.selectedProducts = productIds;

  await section.save();

  const resolved = await resolveSectionProducts(key);
  sendSuccess(res, { section: section.toObject(), resolved });
});
