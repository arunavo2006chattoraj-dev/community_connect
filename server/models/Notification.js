import mongoose from 'mongoose';
import { createDualModel } from './DualModel.js';

const notificationSchema = new mongoose.Schema({
  userId: { type: String, required: true }, // Recipient userId
  title: { type: String, required: true },
  message: { type: String, required: true },
  type: {
    type: String,
    enum: ['issue', 'skill', 'volunteer', 'system'],
    default: 'system'
  },
  isRead: { type: Boolean, default: false }
}, {
  timestamps: true
});

const MongoNotification = mongoose.models.Notification || mongoose.model('Notification', notificationSchema);

export const Notification = createDualModel('Notification', MongoNotification);
