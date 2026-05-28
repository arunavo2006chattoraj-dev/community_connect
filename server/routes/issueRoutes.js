import express from 'express';
import {
  createIssue,
  getIssues,
  getIssueById,
  upvoteIssue,
  addComment,
  updateIssueStatus,
  getIssueStats
} from '../controllers/issueController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.route('/')
  .post(protect, upload.single('image'), createIssue)
  .get(getIssues);

router.get('/analytics', getIssueStats);

router.route('/:id')
  .get(getIssueById);

router.post('/:id/upvote', protect, upvoteIssue);
router.post('/:id/comments', protect, addComment);
router.put('/:id/status', protect, authorize('Government'), updateIssueStatus);

export default router;
