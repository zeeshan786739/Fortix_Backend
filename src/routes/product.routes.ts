import { Router } from "express";
import * as productController from "../controllers/product.controller";
import { authMiddleware } from "../middleware/auth.middleware";
import { uploadProductFields } from "../middleware/upload.middleware";

const publicRouter = Router();
publicRouter.get("/", productController.listPublicProducts);
publicRouter.get("/search", productController.searchPublicProducts);
publicRouter.get("/featured", productController.getFeaturedProducts);
publicRouter.get("/best-sellers", productController.getBestSellers);
publicRouter.get("/new-arrivals", productController.getNewArrivals);
publicRouter.get("/on-sale", productController.getOnSale);
publicRouter.get("/category/:categorySlug", productController.getProductsByCategory);
publicRouter.get("/:slug", productController.getPublicProduct);

const adminRouter = Router();
adminRouter.use(authMiddleware);
adminRouter.get("/", productController.listAdminProducts);
adminRouter.get("/:id", productController.getAdminProduct);
adminRouter.post("/", uploadProductFields, productController.createProduct);
adminRouter.put("/:id", uploadProductFields, productController.updateProduct);
adminRouter.delete("/:id", productController.deleteProduct);
adminRouter.patch("/:id/status", productController.updateProductStatus);
adminRouter.patch("/:id/stock", productController.updateProductStock);

export { publicRouter as publicProductRoutes, adminRouter as adminProductRoutes };
