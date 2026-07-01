import multer from "multer";
import path from "path";
import fs from "fs";
import { Request } from "express";
import { AppError } from "../utils/AppError";

const ALLOWED_MIME = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/svg+xml",
  "image/avif",
]);

const MAX_SIZE = 5 * 1024 * 1024; // 5MB

function ensureDir(dir: string) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

type UploadFolder = "categories" | "products" | "blogs" | "reviews";

function storageFor(subfolder: UploadFolder) {
  const dest = path.join(process.cwd(), "uploads", subfolder);
  ensureDir(dest);
  return multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, dest),
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase() || ".jpg";
      const base = path
        .basename(file.originalname, ext)
        .replace(/[^a-zA-Z0-9-_]/g, "-")
        .toLowerCase();
      cb(null, `${base}-${Date.now()}${ext}`);
    },
  });
}

function fileFilter(_req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) {
  if (!ALLOWED_MIME.has(file.mimetype)) {
    return cb(new AppError("Invalid file type. Allowed: jpg, jpeg, png, webp, gif, svg, avif", 400) as unknown as Error);
  }
  cb(null, true);
}

export const uploadCategoryImage = multer({
  storage: storageFor("categories"),
  limits: { fileSize: MAX_SIZE },
  fileFilter,
}).single("image");

export const uploadProductImage = multer({
  storage: storageFor("products"),
  limits: { fileSize: MAX_SIZE },
  fileFilter,
}).single("image");

export const uploadProductGallery = multer({
  storage: storageFor("products"),
  limits: { fileSize: MAX_SIZE, files: 10 },
  fileFilter,
}).array("images", 10);

export const uploadProductFields = multer({
  storage: storageFor("products"),
  limits: { fileSize: MAX_SIZE, files: 11 },
  fileFilter,
}).fields([
  { name: "image", maxCount: 1 },
  { name: "images", maxCount: 10 },
]);

export const uploadBlogImage = multer({
  storage: storageFor("blogs"),
  limits: { fileSize: MAX_SIZE },
  fileFilter,
}).single("image");

export const uploadReviewAvatar = multer({
  storage: storageFor("reviews"),
  limits: { fileSize: MAX_SIZE },
  fileFilter,
}).single("image");

export function getUploadPublicPath(subfolder: UploadFolder, filename: string) {
  return `/uploads/${subfolder}/${filename}`;
}
