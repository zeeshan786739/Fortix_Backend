import { Router } from "express";
import * as homepageController from "../controllers/homepage.controller";
import { authMiddleware } from "../middleware/auth.middleware";

const publicRouter = Router();
publicRouter.get("/", homepageController.getPublicHomepage);
publicRouter.get("/hero-cards", homepageController.getPublicHeroCards);
publicRouter.get("/new-arrivals", homepageController.getPublicNewArrivals);
publicRouter.get("/top-picks", homepageController.getPublicTopPicks);
publicRouter.get("/deals", homepageController.getPublicDeals);

const adminRouter = Router();
adminRouter.use(authMiddleware);
adminRouter.get("/", homepageController.listAdminHomepageSections);
adminRouter.get("/:key/preview", homepageController.getAdminHomepageSectionPreview);
adminRouter.get("/:key", homepageController.getAdminHomepageSection);
adminRouter.put("/:key", homepageController.updateAdminHomepageSection);

export { publicRouter as publicHomepageRoutes, adminRouter as adminHomepageRoutes };
