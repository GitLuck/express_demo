import { Request, Response, NextFunction } from 'express';
import { ErrorResponse } from '../types';
import { config } from '../config';

export class AppError extends Error {
  public statusCode: number;
  public isOperational: boolean;

  constructor(message: string, statusCode: number = 500, isOperational: boolean = true) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;

    Error.captureStackTrace(this, this.constructor);
  }
}

export const errorHandler = (
  err: AppError | Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  let statusCode = 500;
  let message = 'Internal Server Error';

  if (err instanceof AppError) {
    statusCode = err.statusCode;
    message = err.message;
  } else if (err.name === 'ValidationError') {
    statusCode = 400;
    message = 'Validation Error';
  } else if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid ID format';
  } else if (err.message) {
    message = err.message;
  }

  const errorResponse: ErrorResponse = {
    success: false,
    message,
    error: message,
    timestamp: new Date().toISOString()
  };

  // Include stack trace in development
  if (config.app.env === 'development') {
    errorResponse.stack = err.stack;
  }

  // Log error for debugging
  console.error(`Error ${statusCode}: ${message}`);
  if (config.app.env === 'development') {
    console.error(err.stack);
  }

  res.status(statusCode).json(errorResponse);
};
