import mongoose from 'mongoose';

export const STATUSES = ['applied', 'interview', 'offer', 'rejected', 'withdrawn'];
export const WORK_MODES = ['onsite', 'hybrid', 'remote'];
export const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const applicationSchema = new mongoose.Schema(
  {
    company: {
      type: String,
      required: [true, 'Company is required.'],
      trim: true,
      minlength: [2, 'Company must be at least 2 characters.'],
      maxlength: [80, 'Company must be at most 80 characters.'],
    },
    role: {
      type: String,
      required: [true, 'Role is required.'],
      trim: true,
      minlength: [2, 'Role must be at least 2 characters.'],
      maxlength: [80, 'Role must be at most 80 characters.'],
    },
    location: {
      type: String,
      trim: true,
      maxlength: [80, 'Location must be at most 80 characters.'],
      default: '',
    },
    workMode: {
      type: String,
      enum: WORK_MODES,
      default: 'onsite',
    },
    status: {
      type: String,
      enum: STATUSES,
      default: 'applied',
    },
    // Calendar dates are stored as YYYY-MM-DD strings so that a date never
    // shifts by one day when the server and the browser use different time zones.
    appliedDate: {
      type: String,
      required: [true, 'Applied date is required.'],
      match: [DATE_PATTERN, 'Applied date must use the YYYY-MM-DD format.'],
    },
    followUpDate: {
      type: String,
      default: null,
      validate: {
        validator: (value) => value === null || value === undefined || DATE_PATTERN.test(value),
        message: 'Follow-up date must use the YYYY-MM-DD format.',
      },
    },
    followUpDone: {
      type: Boolean,
      default: false,
    },
    jobUrl: {
      type: String,
      trim: true,
      maxlength: [500, 'Job URL must be at most 500 characters.'],
      default: '',
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [2000, 'Notes must be at most 2000 characters.'],
      default: '',
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

applicationSchema.index({ status: 1 });
applicationSchema.index({ followUpDate: 1, followUpDone: 1 });
applicationSchema.index({ appliedDate: -1, createdAt: -1 });

export const Application = mongoose.model('Application', applicationSchema);
