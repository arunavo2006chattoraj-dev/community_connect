import mongoose from 'mongoose';
import { createDualModel } from './DualModel.js';

const reviewSchema = new mongoose.Schema({
  targetUserId: { type: String, required: true },
  reviewerId: { type: String, required: true },
  reviewerName: { type: String, required: true },
  reviewerAvatar: { type: String, default: '/uploads/default-avatar.png' },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, required: true },
  type: {
    type: String,
    enum: ['skill', 'volunteer'],
    required: true
  }
}, {
  timestamps: true
});

const MongoReview = mongoose.models.Review || mongoose.model('Review', reviewSchema);

export const Review = createDualModel('Review', MongoReview);
