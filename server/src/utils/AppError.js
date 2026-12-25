/**
 * An error that is safe to show to an API client. Anything that is not an
 * AppError is treated as an unexpected server error and hidden from clients.
 */
export class AppError extends Error {
  constructor(statusCode, message, details) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.details = details;
    Error.captureStackTrace?.(this, AppError);
  }
}
