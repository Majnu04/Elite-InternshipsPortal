import { NextFunction, Request, RequestHandler, Response } from 'express';
import mongoose from 'mongoose';
import { ZodError } from 'zod';

export class AppError extends Error {
  statusCode: number;
  code: string;
  details?: unknown;

  constructor(statusCode: number, message: string, code = 'ERROR', details?: unknown) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    Object.setPrototypeOf(this, AppError.prototype);
  }
}

export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>
): RequestHandler {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

export function ensureValidObjectId(id: string | string[], label = 'ID'): mongoose.Types.ObjectId {
  const val = Array.isArray(id) ? id[0] : id;
  if (!val || !mongoose.Types.ObjectId.isValid(val)) {
    throw new AppError(400, `Invalid ${label}`, 'INVALID_ID');
  }
  return new mongoose.Types.ObjectId(val);
}

export function errorMiddleware(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      code: err.code,
      ...(err.details ? { details: err.details } : {}),
    });
    return;
  }

  if (err instanceof ZodError) {
    res.status(400).json({
      success: false,
      message: 'Validation failed',
      code: 'VALIDATION_ERROR',
      details: err.errors.map((e) => ({ path: e.path.join('.'), message: e.message })),
    });
    return;
  }

  const anyErr = err as { code?: number | string; keyValue?: Record<string, unknown>; name?: string; message?: string; path?: string };
  if (anyErr?.name === 'MulterError') {
    const uploadMsg =
      anyErr.code === 'LIMIT_FILE_SIZE'
        ? 'Uploaded file exceeds the 10 MB size limit'
        : anyErr.code === 'LIMIT_FILE_COUNT'
        ? 'Too many files uploaded in a single request'
        : anyErr.message || 'File upload failed';
    res.status(400).json({
      success: false,
      message: uploadMsg,
      code: 'UPLOAD_ERROR',
    });
    return;
  }

  if (anyErr?.name === 'CastError') {
    res.status(400).json({
      success: false,
      message: `Invalid value provided for ${anyErr.path || 'parameter'}`,
      code: 'INVALID_PARAMETER',
    });
    return;
  }

  if (anyErr?.code === 11000) {
    const field = Object.keys(anyErr.keyValue || {})[0] || 'record';
    res.status(409).json({
      success: false,
      message: `A record with this ${field} already exists`,
      code: 'DUPLICATE_KEY',
    });
    return;
  }

  if (anyErr?.name === 'ValidationError') {
    res.status(400).json({
      success: false,
      message: anyErr.message || 'Database validation error',
      code: 'MONGOOSE_VALIDATION_ERROR',
    });
    return;
  }

  console.error('Unhandled API Error:', err);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    code: 'INTERNAL_SERVER_ERROR',
  });
}
