import { Router } from "express";
import rateLimit from "express-rate-limit";
import * as contactController from "../controllers/contact.controller";
import { authMiddleware } from "../middleware/auth.middleware";

const formLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 10, standardHeaders: true, legacyHeaders: false });

const publicRouter = Router();
publicRouter.post("/", formLimiter, contactController.submitContactMessage);

const adminRouter = Router();
adminRouter.use(authMiddleware);
adminRouter.get("/", contactController.listAdminContactMessages);
adminRouter.get("/:id", contactController.getAdminContactMessage);
adminRouter.patch("/:id/status", contactController.updateContactMessageStatus);
adminRouter.patch("/:id/notes", contactController.updateContactMessageNotes);
adminRouter.delete("/:id", contactController.deleteContactMessage);

export { publicRouter as publicContactRoutes, adminRouter as adminContactRoutes };
