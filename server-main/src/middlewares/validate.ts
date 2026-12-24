import { Request, Response, NextFunction } from "express";
import { ZodError, ZodSchema } from "zod";

function zodReject(res: Response, error: unknown) {
  if (error instanceof ZodError) {
    return res.status(400).json({
      status: "error",
      message: "Validation failed",
      errors: error.issues,
    });
  }
  return res.status(500).json({ status: "error", message: "Internal server error" });
}

export function validateData(schema: ZodSchema) {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      req.body = schema.parse(req.body);
      next();
    } catch (error) {
      return zodReject(res, error);
    }
  };
}

export function validateQuery(schema: ZodSchema) {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      req.query = schema.parse(req.query) as any;
      next();
    } catch (error) {
      return zodReject(res, error);
    }
  };
}

export function validateParams(schema: ZodSchema) {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      req.params = schema.parse(req.params) as any;
      next();
    } catch (error) {
      return zodReject(res, error);
    }
  };
}