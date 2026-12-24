import jwt from "jsonwebtoken";
import config from "../config/config";
import { sendError } from "../utils";
import { NextFunction, Request, Response } from "express";

export interface AuthenticatedRequest extends Request {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  user?: any;
}

export const useGuard = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) => {
  const token = req.cookies.token || req.headers.authorization?.split(" ")[1];

  if (!token) {
    return sendError(res, {
      message: "No token provided",
      statusCode: 401,
    });
  }

  try {
    if (!config.JWT_SECRET) {
      return sendError(res, {
        message: "JWT secret is not configured",
        statusCode: 500,
      });
    }
    const decoded = jwt.verify(token, config.JWT_SECRET as string);
    req.user = decoded;
    next();
  } catch (error) {
    console.error("Failed to authenticate token", error);
    return sendError(res, {
      message: "Failed to authenticate token",
      statusCode: 401,
      errorCode: "UNAUTHORIZED",
    });
  }
};
