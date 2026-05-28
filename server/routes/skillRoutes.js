import express from 'express';
import {
  getSkillProfiles,
  createOrUpdateProfile,
  getProfileByUserId,
  sendExchangeRequest,
  getMyRequests,
  updateRequestStatus,
  addChatMessage,
  scheduleMeeting,
  getSkillAnalytics
} from '../controllers/skillController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/profiles', protect, getSkillProfiles);
router.post('/profile', protect, createOrUpdateProfile);
router.get('/profile/:userId', protect, getProfileByUserId);
router.get('/analytics', getSkillAnalytics);

router.route('/requests')
  .post(protect, sendExchangeRequest)
  .get(protect, getMyRequests);

router.put('/requests/:id', protect, updateRequestStatus);
router.post('/requests/:id/chat', protect, addChatMessage);
router.post('/requests/:id/schedule', protect, scheduleMeeting);

export default router;
