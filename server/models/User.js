import mongoose from 'mongoose';
import { createDualModel } from './DualModel.js';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { 
    type: String, 
    enum: ['Citizen', 'Volunteer', 'NGO', 'Government'], 
    default: 'Citizen' 
  },
  location: {
    lat: { type: Number, default: 0 },
    lng: { type: Number, default: 0 },
    name: { type: String, default: 'Local Neighborhood' }
  },
  avatar: { type: String, default: '/uploads/default-avatar.png' },
  bio: { type: String, default: 'Proud member of the community.' },
  volunteerHours: { type: Number, default: 0 },
  reputationScore: { type: Number, default: 100 },
  badges: [
    {
      name: { type: String },
      icon: { type: String },
      awardedAt: { type: Date, default: Date.now }
    }
  ]
}, {
  timestamps: true
});

const MongoUser = mongoose.models.User || mongoose.model('User', userSchema);

export const User = createDualModel('User', MongoUser);
