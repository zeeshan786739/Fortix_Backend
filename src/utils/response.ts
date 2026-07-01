import { Response } from "express";
import { AppError } from "./AppError";

export function sendSuccess<T>(res: Response, data: T, statusCode = 200, meta?: Record<string, unknown>) {
  res.status(statusCode).json({ success: true, data, ...(meta ? { meta } : {}) });
}

export function sendError(res: Response, message: string, statusCode = 500) {
  res.status(statusCode).json({ success: false, message });
}

export function catchAsync<T extends (...args: never[]) => Promise<unknown>>(fn: T) {
  return (...args: Parameters<T>) => {
    const next = args[args.length - 1] as (err: unknown) => void;
    Promise.resolve(fn(...args)).catch(next);
  };
}

export { AppError };
