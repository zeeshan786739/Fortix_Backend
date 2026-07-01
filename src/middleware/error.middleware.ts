import { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";
import { AppError } from "../utils/AppError";

export function errorMiddleware(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({ success: false, message: err.message });
  }
  if (err instanceof ZodError) {
    const message = err.errors.map((e) => e.message).join("; ") || "Validation failed";
    return res.status(400).json({ success: false, message });
  }
  if (err && typeof err === "object" && "name" in err && err.name === "ValidationError") {
    return res.status(400).json({ success: false, message: (err as Error).message });
  }
  if (err && typeof err === "object" && "code" in err && (err as { code: number }).code === 11000) {
    const dup = err as { keyPattern?: Record<string, number> };
    const field = dup.keyPattern ? Object.keys(dup.keyPattern)[0] : "field";
    return res.status(409).json({ success: false, message: `Duplicate ${field} already exists` });
  }
  console.error(err);
  res.status(500).json({ success: false, message: "Internal server error" });
}
