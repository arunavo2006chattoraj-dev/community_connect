import mongoose from 'mongoose';
import { createDualModel } from './DualModel.js';

const volunteerEventSchema = new mongoose.Schema({
  ngoId: { type: String, required: true },
  ngoName: { type: String, required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  requiredSkills: [{ type: String, required: true }],
  volunteerCountNeeded: { type: Number, required: true, default: 1 },
  joinedCount: { type: Number, default: 0 },
  urgency: {
    type: String,
    enum: ['High Priority', 'Urgent', 'Today Only'],
    default: 'High Priority'
  },
  dateTime: { type: String, required: true }, // e.g. "2026-06-15 at 10:00 AM"
  location: { type: String, required: true },
  imageUrl: { type: String, default: '/uploads/volunteer-default.png' }
}, {
  timestamps: true
});

const MongoVolunteerEvent = mongoose.models.VolunteerEvent || mongoose.model('VolunteerEvent', volunteerEventSchema);

export const VolunteerEvent = createDualModel('VolunteerEvent', MongoVolunteerEvent);
