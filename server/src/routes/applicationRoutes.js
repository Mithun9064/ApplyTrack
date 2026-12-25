import { Router } from 'express';
import {
  createApplication,
  deleteApplication,
  getApplication,
  getStats,
  listApplications,
  updateApplication,
  updateFollowUpStatus,
} from '../controllers/applicationController.js';
import { validate } from '../middleware/validate.js';
import { applicationSchema, followUpUpdateSchema } from '../validators/applicationValidator.js';

const router = Router();

router.route('/').get(listApplications).post(validate(applicationSchema), createApplication);

// Keep /stats before /:id so that "stats" is not read as an id.
router.get('/stats', getStats);

router
  .route('/:id')
  .get(getApplication)
  .put(validate(applicationSchema), updateApplication)
  .delete(deleteApplication);

router.patch('/:id/follow-up', validate(followUpUpdateSchema), updateFollowUpStatus);

export default router;
