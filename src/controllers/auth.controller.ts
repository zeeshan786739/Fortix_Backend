import { Response, NextFunction } from "express";
import bcrypt from "bcryptjs";
import { AdminUser } from "../models/AdminUser";
import { AuthRequest, signToken } from "../middleware/auth.middleware";
import { AppError, catchAsync, sendSuccess } from "../utils/response";
import { loginSchema } from "../utils/validators";

export const login = catchAsync(async (req: AuthRequest, res: Response, _next: NextFunction) => {
  const body = loginSchema.parse(req.body);
  const admin = await AdminUser.findOne({ email: body.email.toLowerCase() }).select("+password");
  if (!admin) throw new AppError("Invalid email or password", 401);
  if (admin.status !== "active") throw new AppError("Account is inactive", 403);

  const valid = await bcrypt.compare(body.password, admin.password);
  if (!valid) throw new AppError("Invalid email or password", 401);

  admin.lastLogin = new Date();
  await admin.save();

  const token = signToken(admin._id.toString());
  sendSuccess(res, {
    token,
    admin: {
      id: admin._id.toString(),
      name: admin.name,
      email: admin.email,
      role: admin.role,
      status: admin.status,
      lastLogin: admin.lastLogin,
    },
  });
});

export const me = catchAsync(async (req: AuthRequest, res: Response) => {
  const admin = req.admin!;
  sendSuccess(res, {
    id: admin._id.toString(),
    name: admin.name,
    email: admin.email,
    role: admin.role,
    status: admin.status,
    lastLogin: admin.lastLogin,
  });
});

export const logout = catchAsync(async (_req: AuthRequest, res: Response) => {
  sendSuccess(res, { message: "Logged out successfully" });
});
