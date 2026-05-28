import mongoose from 'mongoose';
import { createDualModel } from './DualModel.js';

const chatMessageSchema = new mongoose.Schema({
  senderId: { type: String, required: true },
  senderName: { type: String, required: true },
  text: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

const meetingSchema = new mongoose.Schema({
  date: { type: String }, // e.g. "2026-06-01"
  time: { type: String }, // e.g. "15:00"
  platform: { type: String }, // e.g. "Google Meet", "Central Park", "Zoom"
  notes: { type: String, default: '' },
  isScheduled: { type: Boolean, default: false }
});

const exchangeRequestSchema = new mongoose.Schema({
  senderId: { type: String, required: true },
  senderName: { type: String, required: true },
  senderAvatar: { type: String, default: '/uploads/default-avatar.png' },
  receiverId: { type: String, required: true },
  receiverName: { type: String, required: true },
  receiverAvatar: { type: String, default: '/uploads/default-avatar.png' },
  offeredSkill: { type: String, required: true },
  wantedSkill: { type: String, required: true },
  status: {
    type: String,
    enum: ['Pending', 'Accepted', 'Rejected', 'Completed'],
    default: 'Pending'
  },
  chatHistory: [chatMessageSchema],
  meetingDetails: { type: meetingSchema, default: () => ({}) }
}, {
  timestamps: true
});

const MongoExchangeRequest = mongoose.models.ExchangeRequest || mongoose.model('ExchangeRequest', exchangeRequestSchema);

export const ExchangeRequest = createDualModel('ExchangeRequest', MongoExchangeRequest);
