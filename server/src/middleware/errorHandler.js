import { AppError } from '../utils/AppError.js';

export function notFound(req, _res, next) {
  next(new AppError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

/**
 * One central place that turns every error into the same JSON shape:
 * { error: { message, details? } }
 */
export function errorHandler(err, _req, res, _next) {
  let statusCode = err.statusCode || err.status || 500;
  let message = err.message || 'Something went wrong.';
  let details = err.details;

  if (err.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'Request body must be valid JSON.';
    details = undefined;
  } else if (err.type === 'entity.too.large') {
    statusCode = 413;
    message = 'Request body is too large.';
    details = undefined;
  } else if (err.name === 'ValidationError') {
    // Mongoose model validation (a second line of defence behind Zod).
    statusCode = 400;
    message = 'Validation failed.';
    details = Object.values(err.errors).map((error) => ({
      field: error.path,
      message: error.message,
    }));
  } else if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid identifier.';
    details = undefined;
  } else if (err.code === 11000) {
    // MongoDB duplicate-key error (E11000). Return a conflict instead of a 500
    // so clients can show a clear "already exists" message.
    statusCode = 409;
    message = 'This application already exists.';
    details = undefined;
  } else if (
    err.name === 'MongooseServerSelectionError' ||
    err.name === 'MongoServerSelectionError' ||
    err.name === 'MongoNetworkError'
  ) {
    // Genuine database unavailability. Report 503 instead of a generic 500.
    statusCode = 503;
    message = 'Database temporarily unavailable. Please try again later.';
    details = undefined;
  }

  if (statusCode >= 500 && statusCode !== 503) {
    console.error('Unexpected error:', err);
    message = 'Something went wrong on the server. Please try again.';
    details = undefined;
  } else if (statusCode === 503) {
    console.error('Database unavailable:', err);
  }

  const body = { error: { message } };
  if (details) body.error.details = details;

  res.status(statusCode).json(body);
}
