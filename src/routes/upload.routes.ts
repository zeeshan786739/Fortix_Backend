import { Router } from "express";
import * as uploadController from "../controllers/upload.controller";
import { authMiddleware } from "../middleware/auth.middleware";
import {
  uploadCategoryImage,
  uploadProductGallery,
  uploadProductImage,
  uploadBlogImage,
  uploadReviewAvatar,
} from "../middleware/upload.middleware";

const router = Router();
router.use(authMiddleware);
router.post("/category", uploadCategoryImage, uploadController.uploadCategory);
router.post("/product", uploadProductImage, uploadController.uploadProduct);
router.post("/product/gallery", uploadProductGallery, uploadController.uploadProductGallery);
router.post("/blog", uploadBlogImage, uploadController.uploadBlog);
router.post("/review-avatar", uploadReviewAvatar, uploadController.uploadReviewAvatarImage);

export default router;
