import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';

export const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      // Get token from header
      token = req.headers.authorization.split(' ')[1];

      // Developer mock token bypass
      if (token && token.startsWith('mock-token-')) {
        const role = token.split('-')[2]; // 'Citizen', 'Volunteer', 'NGO', 'Government'
        let user = await User.findOne({ email: `${role.toLowerCase()}@communityconnect.org` });
        if (!user) {
          const defaultAvatars = {
            Citizen: '/uploads/avatar-citizen.png',
            Volunteer: '/uploads/avatar-volunteer.png',
            NGO: '/uploads/avatar-ngo.png',
            Government: '/uploads/avatar-gov.png'
          };
          user = await User.create({
            name: `Demo ${role}`,
            email: `${role.toLowerCase()}@communityconnect.org`,
            password: 'mockpassword123',
            role: role,
            bio: `Mock developer profile as a ${role}.`,
            location: { lat: 40.7128, lng: -74.0060, name: 'Demo District' },
            avatar: defaultAvatars[role] || '/uploads/default-avatar.png',
            reputationScore: role === 'Volunteer' ? 250 : 100,
            volunteerHours: role === 'Volunteer' ? 12 : 0,
            badges: [{ name: 'Developer Demo', icon: '⚡', awardedAt: new Date() }]
          });
        }
        req.user = user;
        return next();
      }

      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret_key_12345');

      // Get user from the token, exclude password
      const user = await User.findById(decoded.id);
      if (!user) {
        res.status(401);
        throw new Error('Not authorized, user not found');
      }

      req.user = user;
      next();
    } catch (error) {
      console.error(error);
      res.status(401);
      res.json({ message: 'Not authorized, token failed' });
    }
  }

  if (!token) {
    res.status(401);
    res.json({ message: 'Not authorized, no token' });
  }
};

// Role-based authorization middleware
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (req.user && roles.includes(req.user.role)) {
      next();
    } else {
      res.status(403);
      res.json({ message: `Access denied. Role '${req.user?.role}' is not authorized to access this resource` });
    }
  };
};
