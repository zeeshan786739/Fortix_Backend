import { Router } from "express";
import * as dashboardController from "../controllers/dashboard.controller";
import { authMiddleware } from "../middleware/auth.middleware";

const router = Router();
router.use(authMiddleware);
router.get("/stats", dashboardController.getDashboardStats);
router.get("/recent-products", dashboardController.getRecentProducts);
router.get("/recent-blogs", dashboardController.getRecentBlogs);
router.get("/recent-contact-messages", dashboardController.getRecentContactMessages);
router.get("/recent-wholesale-applications", dashboardController.getRecentWholesaleApplications);
router.get("/category-summary", dashboardController.getCategorySummary);

export default router;
