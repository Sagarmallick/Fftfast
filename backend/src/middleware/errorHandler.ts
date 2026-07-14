import { Request, Response, NextFunction } from 'express';

export interface AppError extends Error {
  statusCode?: number;
  code?: number; // for Mongo error codes
}

export const errorHandler = (
  err: AppError,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  console.error(`[Error Boundary] path: ${req.path} | status: ${statusCode} | error:`, err);

  // Mongoose validation or duplicate key errors
  if (err.name === 'ValidationError') {
    res.status(400).json({
      success: false,
      error: 'Validation Error',
      details: err.message,
    });
    return;
  }

  if (err.code === 11000) {
    res.status(400).json({
      success: false,
      error: 'Duplicate Key Error',
      details: 'A resource with this value already exists.',
    });
    return;
  }

  res.status(statusCode).json({
    success: false,
    error: statusCode === 500 ? 'Internal Server Error' : err.name || 'Error',
    message,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
  });
};
