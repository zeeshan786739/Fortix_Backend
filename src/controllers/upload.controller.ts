import { Request, Response } from "express";
import { env } from "../config/env";
import { catchAsync, sendSuccess } from "../utils/response";
import { getUploadPublicPath } from "../middleware/upload.middleware";

export const uploadCategory = catchAsync(async (req: Request, res: Response) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: "No file uploaded" });
  }
  const path = getUploadPublicPath("categories", req.file.filename);
  sendSuccess(res, { url: `${env.backendUrl}${path}`, path });
});

export const uploadProduct = catchAsync(async (req: Request, res: Response) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: "No file uploaded" });
  }
  const path = getUploadPublicPath("products", req.file.filename);
  sendSuccess(res, { url: `${env.backendUrl}${path}`, path });
});

export const uploadProductGallery = catchAsync(async (req: Request, res: Response) => {
  const files = req.files as Express.Multer.File[];
  if (!files?.length) {
    return res.status(400).json({ success: false, message: "No files uploaded" });
  }
  const urls = files.map((f) => {
    const path = getUploadPublicPath("products", f.filename);
    return { url: `${env.backendUrl}${path}`, path };
  });
  sendSuccess(res, urls);
});

export const uploadBlog = catchAsync(async (req: Request, res: Response) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: "No file uploaded" });
  }
  const path = getUploadPublicPath("blogs", req.file.filename);
  sendSuccess(res, { url: `${env.backendUrl}${path}`, path });
});

export const uploadReviewAvatarImage = catchAsync(async (req: Request, res: Response) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: "No file uploaded" });
  }
  const path = getUploadPublicPath("reviews", req.file.filename);
  sendSuccess(res, { url: `${env.backendUrl}${path}`, path });
});
