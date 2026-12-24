// server/src/middlewares/role.guard.ts
import { Response, NextFunction } from "express";
import { AuthenticatedRequest } from "./guard";
import { sendError } from "../utils";

export const requireRole = (...roles: string[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!roles.includes(req.user?.role)) {
      return sendError(res, {
        message: "Access denied",
        statusCode: 403,
        errorCode: "FORBIDDEN",
      });
    }
    next();
  };
};