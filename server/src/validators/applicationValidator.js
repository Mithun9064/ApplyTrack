import { z } from 'zod';
import { DATE_PATTERN, STATUSES, WORK_MODES } from '../models/Application.js';

function isRealDate(value) {
  if (!DATE_PATTERN.test(value)) return false;

  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

function addDays(isoDate, days) {
  const date = new Date(`${isoDate}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function isHttpUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

const today = () => new Date().toISOString().slice(0, 10);

// One day of tolerance covers users whose local calendar date is ahead of UTC.
const latestAppliedDate = () => addDays(today(), 1);

const requiredText = (label, min, max) =>
  z
    .string({
      required_error: `${label} is required.`,
      invalid_type_error: `${label} must be text.`,
    })
    .trim()
    .min(min, `${label} must be at least ${min} characters.`)
    .max(max, `${label} must be at most ${max} characters.`);

const optionalText = (label, max) =>
  z
    .string({ invalid_type_error: `${label} must be text.` })
    .trim()
    .max(max, `${label} must be at most ${max} characters.`)
    .optional()
    .default('');

const appliedDateField = z
  .string({
    required_error: 'Applied date is required.',
    invalid_type_error: 'Applied date must be text.',
  })
  .trim()
  .regex(DATE_PATTERN, 'Use the YYYY-MM-DD format.')
  .refine(isRealDate, 'Applied date is not a real date.')
  .refine(
    (value) => value <= latestAppliedDate(),
    'Applied date cannot be more than one day in the future.'
  );

const followUpDateField = z
  .string({ invalid_type_error: 'Follow-up date must be text.' })
  .trim()
  .nullable()
  .optional()
  .transform((value) => (value ? value : null))
  .refine(
    (value) => value === null || (DATE_PATTERN.test(value) && isRealDate(value)),
    'Enter a valid follow-up date (YYYY-MM-DD).'
  );

const statusField = z
  .enum(STATUSES, {
    errorMap: () => ({ message: `Status must be one of: ${STATUSES.join(', ')}.` }),
  })
  .default('applied');

const workModeField = z
  .enum(WORK_MODES, {
    errorMap: () => ({ message: `Work mode must be one of: ${WORK_MODES.join(', ')}.` }),
  })
  .default('onsite');

export const applicationSchema = z
  .object({
    company: requiredText('Company', 2, 80),
    role: requiredText('Role', 2, 80),
    location: optionalText('Location', 80),
    workMode: workModeField,
    status: statusField,
    appliedDate: appliedDateField,
    followUpDate: followUpDateField,
    jobUrl: z
      .string({ invalid_type_error: 'Job URL must be text.' })
      .trim()
      .max(500, 'Job URL must be at most 500 characters.')
      .refine(
        (value) => value === '' || isHttpUrl(value),
        'Enter a full URL starting with http:// or https://.'
      )
      .optional()
      .default(''),
    notes: optionalText('Notes', 2000),
  })
  .strict()
  .superRefine((data, ctx) => {
    if (data.followUpDate && data.followUpDate < data.appliedDate) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['followUpDate'],
        message: 'Follow-up date cannot be before the applied date.',
      });
    }
  });

export const followUpUpdateSchema = z
  .object({
    completed: z.boolean({
      required_error: 'completed is required.',
      invalid_type_error: 'completed must be true or false.',
    }),
  })
  .strict();
