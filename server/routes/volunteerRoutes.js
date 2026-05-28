import express from 'express';
import {
  createVolunteerEvent,
  getVolunteerEvents,
  getEventById,
  applyToEvent,
  getMyApplications,
  getNgoApplications,
  updateApplicationStatus,
  getLeaderboard,
  getCertificateMetadata
} from '../controllers/volunteerController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.route('/events')
  .post(protect, authorize('NGO'), upload.single('image'), createVolunteerEvent)
  .get(protect, getVolunteerEvents);

router.get('/events/:id', protect, getEventById);
router.post('/events/:id/apply', protect, applyToEvent);

router.get('/my-applications', protect, getMyApplications);
router.get('/ngo-applications', protect, authorize('NGO'), getNgoApplications);
router.put('/applications/:id', protect, authorize('NGO'), updateApplicationStatus);

router.get('/leaderboard', protect, getLeaderboard);
router.get('/certificates/:applicationId', protect, getCertificateMetadata);

export default router;
