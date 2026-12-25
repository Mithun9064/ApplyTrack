import mongoose from 'mongoose';
import { Application, STATUSES, WORK_MODES } from '../models/Application.js';
import { AppError } from '../utils/AppError.js';

const SORT_OPTIONS = {
  newest: { appliedDate: -1, createdAt: -1 },
  oldest: { appliedDate: 1, createdAt: 1 },
  company: { company: 1, role: 1 },
};

const ACTIVE_STATUSES = ['applied', 'interview'];

const firstValue = (value) => (Array.isArray(value) ? value[0] : value);

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const today = () => new Date().toISOString().slice(0, 10);

async function findApplicationOrThrow(id) {
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError(400, 'Invalid application id.');
  }

  const application = await Application.findById(id);

  if (!application) {
    throw new AppError(404, 'Application not found.');
  }

  return application;
}

/**
 * GET /api/applications
 * Optional query parameters: search, status, workMode, sort.
 */
export async function listApplications(req, res) {
  const search = String(firstValue(req.query.search) ?? '').trim().slice(0, 80);
  const status = String(firstValue(req.query.status) ?? 'all');
  const workMode = String(firstValue(req.query.workMode) ?? 'all');
  const sort = String(firstValue(req.query.sort) ?? 'newest');

  if (status !== 'all' && !STATUSES.includes(status)) {
    throw new AppError(400, `Unknown status filter. Use one of: all, ${STATUSES.join(', ')}.`);
  }

  if (workMode !== 'all' && !WORK_MODES.includes(workMode)) {
    throw new AppError(400, `Unknown work mode filter. Use one of: all, ${WORK_MODES.join(', ')}.`);
  }

  if (!SORT_OPTIONS[sort]) {
    throw new AppError(400, `Unknown sort option. Use one of: ${Object.keys(SORT_OPTIONS).join(', ')}.`);
  }

  const filter = {};

  if (status !== 'all') filter.status = status;
  if (workMode !== 'all') filter.workMode = workMode;

  if (search) {
    // Escape user input so characters such as "." or "(" are matched literally.
    const pattern = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ company: pattern }, { role: pattern }, { location: pattern }];
  }

  const applications = await Application.find(filter).sort(SORT_OPTIONS[sort]).lean();

  res.json({
    data: applications,
    meta: { total: applications.length },
  });
}

/**
 * GET /api/applications/stats
 * Counts for the dashboard, pipeline chart and follow-up reminders.
 */
export async function getStats(_req, res) {
  const [statusRows, followUpsDue] = await Promise.all([
    Application.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Application.countDocuments({
      status: { $in: ACTIVE_STATUSES },
      followUpDone: false,
      followUpDate: { $ne: null, $lte: today() },
    }),
  ]);

  const byStatus = Object.fromEntries(STATUSES.map((status) => [status, 0]));

  for (const row of statusRows) {
    if (row._id in byStatus) byStatus[row._id] = row.count;
  }

  const total = Object.values(byStatus).reduce((sum, count) => sum + count, 0);

  res.json({
    data: {
      total,
      byStatus,
      inProgress: byStatus.applied + byStatus.interview,
      followUpsDue,
    },
  });
}

/**
 * GET /api/applications/:id
 */
export async function getApplication(req, res) {
  const application = await findApplicationOrThrow(req.params.id);
  res.json({ data: application });
}

/**
 * POST /api/applications
 */
export async function createApplication(req, res) {
  const application = await Application.create(req.body);
  res.status(201).json({ data: application });
}

/**
 * PUT /api/applications/:id
 * Replaces the editable fields. Validation runs before this controller.
 */
export async function updateApplication(req, res) {
  const application = await findApplicationOrThrow(req.params.id);

  const nextFollowUpDate = req.body.followUpDate ?? null;
  const followUpChanged = nextFollowUpDate !== (application.followUpDate ?? null);

  Object.assign(application, req.body);

  // A new follow-up date starts a fresh reminder. If the date was not changed,
  // keep the existing done/not-done state.
  if (followUpChanged) {
    application.followUpDone = false;
  }

  await application.save();

  res.json({ data: application });
}

/**
 * PATCH /api/applications/:id/follow-up
 * Marks a follow-up as done, or reopens it.
 */
export async function updateFollowUpStatus(req, res) {
  const application = await findApplicationOrThrow(req.params.id);

  if (!application.followUpDate) {
    throw new AppError(400, 'Add a follow-up date before changing its status.');
  }

  application.followUpDone = req.body.completed;
  await application.save();

  res.json({ data: application });
}

/**
 * DELETE /api/applications/:id
 */
export async function deleteApplication(req, res) {
  const application = await findApplicationOrThrow(req.params.id);
  await application.deleteOne();

  res.status(204).end();
}
