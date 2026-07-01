import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { AdminUser, IAdminUser } from "../models/AdminUser";
import { AppError } from "../utils/AppError";

export interface AuthRequest extends Request {
  admin?: IAdminUser;
}

interface JwtPayload {
  id: string;
}

export const authMiddleware = async (req: AuthRequest, _res: Response, next: NextFunction) => {
  try {
    const header = req.headers.authorization;
    if (!header?.startsWith("Bearer ")) {
      throw new AppError("Authentication required", 401);
    }
    const token = header.split(" ")[1];
    const decoded = jwt.verify(token, env.jwtSecret) as JwtPayload;
    const admin = await AdminUser.findById(decoded.id);
    if (!admin || admin.status !== "active") {
      throw new AppError("Invalid or inactive admin account", 401);
    }
    req.admin = admin;
    next();
  } catch (err) {
    if (err instanceof AppError) return next(err);
    next(new AppError("Invalid or expired token", 401));
  }
};

export function signToken(adminId: string): string {
  return jwt.sign({ id: adminId }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn as jwt.SignOptions["expiresIn"],
  });
}
