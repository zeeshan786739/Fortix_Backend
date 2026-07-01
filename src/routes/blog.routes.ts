import { Router } from "express";
import rateLimit from "express-rate-limit";
import * as blogController from "../controllers/blog.controller";
import { authMiddleware } from "../middleware/auth.middleware";
import { uploadBlogImage } from "../middleware/upload.middleware";

const formLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 20, standardHeaders: true, legacyHeaders: false });

const publicRouter = Router();
publicRouter.get("/", blogController.listPublicBlogs);
publicRouter.get("/featured", blogController.listFeaturedBlogs);
publicRouter.get("/category/:category", blogController.getPublicBlogsByCategory);
publicRouter.get("/tag/:tag", blogController.getPublicBlogsByTag);
publicRouter.get("/:slug/related", blogController.getRelatedBlogs);
publicRouter.get("/:slug", blogController.getPublicBlogBySlug);

const adminRouter = Router();
adminRouter.use(authMiddleware);
adminRouter.get("/", blogController.listAdminBlogs);
adminRouter.get("/:id", blogController.getAdminBlog);
adminRouter.post("/", uploadBlogImage, blogController.createBlog);
adminRouter.put("/:id", uploadBlogImage, blogController.updateBlog);
adminRouter.delete("/:id", blogController.deleteBlog);
adminRouter.patch("/:id/status", blogController.updateBlogStatus);
adminRouter.patch("/:id/featured", blogController.updateBlogFeatured);

export { publicRouter as publicBlogRoutes, adminRouter as adminBlogRoutes, formLimiter };
