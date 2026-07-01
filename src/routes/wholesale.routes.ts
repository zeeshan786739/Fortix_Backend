import { Router } from "express";
import rateLimit from "express-rate-limit";
import * as wholesaleController from "../controllers/wholesale.controller";
import { authMiddleware } from "../middleware/auth.middleware";

const formLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 10, standardHeaders: true, legacyHeaders: false });

const publicRouter = Router();
publicRouter.post("/", formLimiter, wholesaleController.submitWholesaleApplication);

const adminRouter = Router();
adminRouter.use(authMiddleware);
adminRouter.get("/", wholesaleController.listAdminWholesaleApplications);
adminRouter.get("/:id", wholesaleController.getAdminWholesaleApplication);
adminRouter.patch("/:id/status", wholesaleController.updateWholesaleApplicationStatus);
adminRouter.patch("/:id/notes", wholesaleController.updateWholesaleApplicationNotes);
adminRouter.delete("/:id", wholesaleController.deleteWholesaleApplication);

export { publicRouter as publicWholesaleRoutes, adminRouter as adminWholesaleRoutes };
