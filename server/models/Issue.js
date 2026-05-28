import mongoose from 'mongoose';
import { createDualModel } from './DualModel.js';

const commentSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  userName: { type: String, required: true },
  userAvatar: { type: String, default: '/uploads/default-avatar.png' },
  text: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

const statusHistorySchema = new mongoose.Schema({
  status: { type: String, required: true },
  updatedBy: { type: String, required: true },
  note: { type: String, default: '' },
  updatedAt: { type: Date, default: Date.now }
});

const issueSchema = new mongoose.Schema({
  reporterId: { type: String, required: true },
  reporterName: { type: String, required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  category: {
    type: String,
    enum: ['potholes', 'broken streetlights', 'garbage overflow', 'water leakage', 'traffic problems', 'illegal dumping'],
    required: true
  },
  imageUrl: { type: String },
  latitude: { type: Number, required: true },
  longitude: { type: Number, required: true },
  status: {
    type: String,
    enum: ['Pending', 'In Progress', 'Resolved'],
    default: 'Pending'
  },
  severity: {
    type: String,
    enum: ['Low', 'Medium', 'High', 'Critical'],
    default: 'Medium'
  },
  isAnonymous: { type: Boolean, default: false },
  upvotes: [{ type: String }], // Array of userIds who upvoted
  comments: [commentSchema],
  history: [statusHistorySchema]
}, {
  timestamps: true
});

const MongoIssue = mongoose.models.Issue || mongoose.model('Issue', issueSchema);

export const Issue = createDualModel('Issue', MongoIssue);
