import { AppError } from '../utils/AppError.js';

/**
 * Validate and clean req.body with a Zod schema. Invalid requests never reach
 * a controller. Field-level messages are returned so the React form can show
 * them next to the right input.
 */
export function validate(schema) {
  return (req, _res, next) => {
    const result = schema.safeParse(req.body ?? {});

    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join('.') || 'body',
        message: issue.message,
      }));

      next(new AppError(400, 'Please fix the highlighted fields.', details));
      return;
    }

    req.body = result.data;
    next();
  };
}
