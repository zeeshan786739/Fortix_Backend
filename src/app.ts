import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import path from "path";
import { env } from "./config/env";
import { errorMiddleware } from "./middleware/error.middleware";
import authRoutes from "./routes/auth.routes";
import { publicCategoryRoutes, adminCategoryRoutes } from "./routes/category.routes";
import { publicProductRoutes, adminProductRoutes } from "./routes/product.routes";
import { publicBlogRoutes, adminBlogRoutes } from "./routes/blog.routes";
import { publicHomepageRoutes, adminHomepageRoutes } from "./routes/homepage.routes";
import { publicReviewRoutes, adminReviewRoutes } from "./routes/review.routes";
import { publicContactRoutes, adminContactRoutes } from "./routes/contact.routes";
import { publicWholesaleRoutes, adminWholesaleRoutes } from "./routes/wholesale.routes";
import dashboardRoutes from "./routes/dashboard.routes";
import uploadRoutes from "./routes/upload.routes";

const app = express();

app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      const allowed = [env.clientUrl, env.adminUrl];
      if (allowed.includes(origin)) return callback(null, true);
      if (
        env.nodeEnv === "development" &&
        /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)
      ) {
        return callback(null, true);
      }
      callback(null, false);
    },
    credentials: true,
  }),
);
app.use(morgan(env.nodeEnv === "development" ? "dev" : "combined"));
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));

app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

app.get("/api/health", (_req, res) => {
  res.json({ success: true, message: "Fortix API is running" });
});

app.use("/api/public/categories", publicCategoryRoutes);
app.use("/api/public/products", publicProductRoutes);
app.use("/api/public/blogs", publicBlogRoutes);
app.use("/api/public/homepage", publicHomepageRoutes);
app.use("/api/public/reviews", publicReviewRoutes);
app.use("/api/public/contact-messages", publicContactRoutes);
app.use("/api/public/wholesale-applications", publicWholesaleRoutes);
app.use("/api/admin/auth", authRoutes);
app.use("/api/admin/categories", adminCategoryRoutes);
app.use("/api/admin/products", adminProductRoutes);
app.use("/api/admin/blogs", adminBlogRoutes);
app.use("/api/admin/homepage-sections", adminHomepageRoutes);
app.use("/api/admin/reviews", adminReviewRoutes);
app.use("/api/admin/contact-messages", adminContactRoutes);
app.use("/api/admin/wholesale-applications", adminWholesaleRoutes);
app.use("/api/admin/dashboard", dashboardRoutes);
app.use("/api/admin/upload", uploadRoutes);

app.use(errorMiddleware);

export default app;
