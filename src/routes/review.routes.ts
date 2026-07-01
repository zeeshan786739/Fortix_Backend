import { Router } from "express";
import * as reviewController from "../controllers/review.controller";
import { authMiddleware } from "../middleware/auth.middleware";
import { uploadReviewAvatar } from "../middleware/upload.middleware";

const publicRouter = Router();
publicRouter.get("/", reviewController.listPublicReviews);
publicRouter.get("/featured", reviewController.listFeaturedReviews);

const adminRouter = Router();
adminRouter.use(authMiddleware);
adminRouter.get("/", reviewController.listAdminReviews);
adminRouter.patch("/reorder", reviewController.reorderReviews);
adminRouter.get("/:id", reviewController.getAdminReview);
adminRouter.post("/", uploadReviewAvatar, reviewController.createReview);
adminRouter.put("/:id", uploadReviewAvatar, reviewController.updateReview);
adminRouter.delete("/:id", reviewController.deleteReview);
adminRouter.patch("/:id/status", reviewController.updateReviewStatus);

export { publicRouter as publicReviewRoutes, adminRouter as adminReviewRoutes };
