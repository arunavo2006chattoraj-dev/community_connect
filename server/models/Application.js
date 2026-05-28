import mongoose from 'mongoose';
import { createDualModel } from './DualModel.js';

const applicationSchema = new mongoose.Schema({
  eventId: { type: String, required: true },
  eventTitle: { type: String, required: true },
  ngoId: { type: String, required: true },
  ngoName: { type: String, required: true },
  volunteerId: { type: String, required: true },
  volunteerName: { type: String, required: true },
  status: {
    type: String,
    enum: ['Pending', 'Approved', 'Rejected', 'Completed'],
    default: 'Pending'
  },
  hoursLogged: { type: Number, default: 0 }
}, {
  timestamps: true
});

const MongoApplication = mongoose.models.Application || mongoose.model('Application', applicationSchema);

export const Application = createDualModel('Application', MongoApplication);
