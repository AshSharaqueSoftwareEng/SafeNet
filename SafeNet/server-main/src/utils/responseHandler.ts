import { Request, Response, NextFunction } from "express";

interface SuccessResponse<T = any> {
  status: "success";
  message: string;
  data?: T;
}

interface ErrorResponse {
  status: "error";
  message: string;
  error?: string;
  code?: string;
}

export const sendSuccess = <T = any>(
  res: Response,
  options: {
    data?: T;
    message?: string;
    statusCode?: number;
  } = {}
) => {
  const { data, message = "Success", statusCode = 200 } = options;

  const response: SuccessResponse<T> = {
    status: "success",
    message,
  };

  if (data !== undefined) {
    response.data = data;
  }

  res.status(statusCode).json(response);
};

export const sendError = (
  res: Response,
  options: {
    message: string;
    statusCode?: number;
    error?: Error | unknown;
    errorCode?: string;
    logError?: boolean;
  }
) => {
  const {
    message,
    statusCode = 500,
    error,
    errorCode,
    logError = process.env.NODE_ENV !== "production",
  } = options;

  // Log error in development or if explicitly requested
  if (logError && error) {
    console.error(`[Error ${statusCode}] ${message}:`, error);
  }

  const response: ErrorResponse = {
    status: "error",
    message,
  };

  // Only include error details in development
  if (process.env.NODE_ENV !== "production" && error instanceof Error) {
    response.error = error.message;
    response.code = errorCode || error.name;
  } else if (errorCode) {
    response.code = errorCode;
  }

  res.status(statusCode).json(response);
};

// Optional: Predefined common error responses
export const sendNotFound = (res: Response, message = "Resource not found") => {
  sendError(res, {
    message,
    statusCode: 404,
    errorCode: "NOT_FOUND",
  });
};

export const sendUnauthorized = (res: Response, message = "Unauthorized") => {
  sendError(res, {
    message,
    statusCode: 401,
    errorCode: "UNAUTHORIZED",
  });
};

export const sendValidationError = (
  res: Response,
  message = "Validation failed",
  error?: unknown
) => {
  sendError(res, {
    message,
    statusCode: 422,
    error,
    errorCode: "VALIDATION_ERROR",
  });
};
