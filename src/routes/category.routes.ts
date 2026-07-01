import { Router } from "express";
import * as categoryController from "../controllers/category.controller";
import { authMiddleware } from "../middleware/auth.middleware";
import { uploadCategoryImage } from "../middleware/upload.middleware";

const publicRouter = Router();
publicRouter.get("/", categoryController.listPublicCategories);
publicRouter.get("/:slug", categoryController.getPublicCategory);

const adminRouter = Router();
adminRouter.use(authMiddleware);
adminRouter.get("/", categoryController.listAdminCategories);
adminRouter.patch("/reorder", categoryController.reorderCategories);
adminRouter.get("/:id", categoryController.getAdminCategory);
adminRouter.post("/", uploadCategoryImage, categoryController.createCategory);
adminRouter.put("/:id", uploadCategoryImage, categoryController.updateCategory);
adminRouter.delete("/:id", categoryController.deleteCategory);
adminRouter.patch("/:id/status", categoryController.updateCategoryStatus);

export { publicRouter as publicCategoryRoutes, adminRouter as adminCategoryRoutes };
