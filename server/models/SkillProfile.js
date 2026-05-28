import mongoose from 'mongoose';
import { createDualModel } from './DualModel.js';

const skillProfileSchema = new mongoose.Schema({
  userId: { type: String, required: true, unique: true },
  userName: { type: String, required: true },
  userAvatar: { type: String, default: '/uploads/default-avatar.png' },
  skillsOffered: [{ type: String, required: true }],
  skillsWanted: [{ type: String, required: true }],
  availability: { type: String, default: 'Weekends' }, // e.g. "Weekends", "Evenings", "Flexible"
  locationName: { type: String, default: 'Local Neighborhood' },
  bio: { type: String, default: '' }
}, {
  timestamps: true
});

const MongoSkillProfile = mongoose.models.SkillProfile || mongoose.model('SkillProfile', skillProfileSchema);

export const SkillProfile = createDualModel('SkillProfile', MongoSkillProfile);
