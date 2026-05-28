import { SkillProfile } from '../models/SkillProfile.js';
import { ExchangeRequest } from '../models/ExchangeRequest.js';
import { User } from '../models/User.js';
import { Notification } from '../models/Notification.js';

// Calculate Recommendation Match Score between two profiles
const calculateMatchScore = (profileA, profileB) => {
  if (!profileA || !profileB) return 0;

  // Set-based comparisons
  const A_offers = new Set(profileA.skillsOffered.map(s => s.toLowerCase()));
  const A_wants = new Set(profileA.skillsWanted.map(s => s.toLowerCase()));
  const B_offers = new Set(profileB.skillsOffered.map(s => s.toLowerCase()));
  const B_wants = new Set(profileB.skillsWanted.map(s => s.toLowerCase()));

  let hasOfferedToWanted = false; // A offers what B wants
  let hasWantedToOffered = false; // B offers what A wants

  for (let offer of A_offers) {
    if (B_wants.has(offer)) {
      hasOfferedToWanted = true;
      break;
    }
  }

  for (let offer of B_offers) {
    if (A_wants.has(offer)) {
      hasWantedToOffered = true;
      break;
    }
  }

  if (hasOfferedToWanted && hasWantedToOffered) return 100; // Perfect swap!
  if (hasOfferedToWanted || hasWantedToOffered) return 50;  // Half swap (one-way learning)
  return 10; // Basic compatibility
};

// @desc    Get all skill profiles with match recommendations
// @route   GET /api/skills/profiles
// @access  Private
export const getSkillProfiles = async (req, res) => {
  try {
    const profiles = await SkillProfile.find();
    const myProfile = profiles.find(p => p.userId.toString() === req.user._id.toString());

    // Append match recommendation scores
    const results = profiles
      .filter(p => p.userId.toString() !== req.user._id.toString())
      .map(p => {
        const score = myProfile ? calculateMatchScore(myProfile, p) : 10;
        return {
          ...p,
          matchScore: score
        };
      });

    // Sort by highest matchScore
    results.sort((a, b) => b.matchScore - a.matchScore);

    res.json(results);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create/Update user skill profile
// @route   POST /api/skills/profile
// @access  Private
export const createOrUpdateProfile = async (req, res) => {
  try {
    const { skillsOffered, skillsWanted, availability, bio } = req.body;

    if (!skillsOffered || !skillsWanted) {
      res.status(400);
      throw new Error('Skills offered and skills wanted are required.');
    }

    const offeredArr = Array.isArray(skillsOffered) ? skillsOffered : skillsOffered.split(',').map(s => s.trim());
    const wantedArr = Array.isArray(skillsWanted) ? skillsWanted : skillsWanted.split(',').map(s => s.trim());

    let profile = await SkillProfile.findOne({ userId: req.user._id });

    if (profile) {
      profile = await SkillProfile.findByIdAndUpdate(
        profile._id,
        {
          skillsOffered: offeredArr,
          skillsWanted: wantedArr,
          availability: availability || 'Weekends',
          bio: bio || '',
          userName: req.user.name,
          userAvatar: req.user.avatar
        },
        { new: true }
      );
    } else {
      profile = await SkillProfile.create({
        userId: req.user._id,
        userName: req.user.name,
        userAvatar: req.user.avatar,
        skillsOffered: offeredArr,
        skillsWanted: wantedArr,
        availability: availability || 'Weekends',
        bio: bio || '',
        locationName: req.user.location.name
      });
    }

    res.status(200).json(profile);
  } catch (error) {
    res.status(res.statusCode || 500).json({ message: error.message });
  }
};

// @desc    Get user skill profile
// @route   GET /api/skills/profile/:userId
// @access  Private
export const getProfileByUserId = async (req, res) => {
  try {
    const profile = await SkillProfile.findOne({ userId: req.params.userId });
    if (!profile) {
      res.status(404);
      throw new Error('Skill profile not found');
    }
    res.json(profile);
  } catch (error) {
    res.status(res.statusCode || 500).json({ message: error.message });
  }
};

// @desc    Initiate skill exchange swap request
// @route   POST /api/skills/requests
// @access  Private
export const sendExchangeRequest = async (req, res) => {
  try {
    const { receiverId, offeredSkill, wantedSkill } = req.body;

    if (!receiverId || !offeredSkill || !wantedSkill) {
      res.status(400);
      throw new Error('Receiver ID, offered skill, and wanted skill are required');
    }

    const receiver = await User.findById(receiverId);
    if (!receiver) {
      res.status(404);
      throw new Error('Receiver user not found');
    }

    // Check if exchange request already exists
    const requestExists = await ExchangeRequest.findOne({
      senderId: req.user._id,
      receiverId,
      status: 'Pending'
    });

    if (requestExists) {
      res.status(400);
      throw new Error('A pending exchange request already exists between you.');
    }

    const request = await ExchangeRequest.create({
      senderId: req.user._id,
      senderName: req.user.name,
      senderAvatar: req.user.avatar,
      receiverId,
      receiverName: receiver.name,
      receiverAvatar: receiver.avatar,
      offeredSkill,
      wantedSkill,
      status: 'Pending',
      chatHistory: [],
      meetingDetails: { isScheduled: false }
    });

    // Notify receiver
    await Notification.create({
      userId: receiverId,
      title: 'New Skill Exchange Proposal',
      message: `${req.user.name} wants to swap skills: offers you "${offeredSkill}" in exchange for your "${wantedSkill}".`,
      type: 'skill'
    });

    res.status(201).json(request);
  } catch (error) {
    res.status(res.statusCode || 500).json({ message: error.message });
  }
};

// @desc    Get user requests (incoming & outgoing)
// @route   GET /api/skills/requests
// @access  Private
export const getMyRequests = async (req, res) => {
  try {
    const requests = await ExchangeRequest.find();
    const myRequests = requests.filter(
      r => r.senderId.toString() === req.user._id.toString() || r.receiverId.toString() === req.user._id.toString()
    );

    res.json(myRequests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update swap request status (Accept/Reject/Complete)
// @route   PUT /api/skills/requests/:id
// @access  Private
export const updateRequestStatus = async (req, res) => {
  try {
    const { status } = req.body; // 'Accepted', 'Rejected', 'Completed'
    const request = await ExchangeRequest.findById(req.params.id);

    if (!request) {
      res.status(404);
      throw new Error('Exchange request not found');
    }

    // Security check: only receiver can accept/reject, both can complete
    if (status === 'Accepted' || status === 'Rejected') {
      if (request.receiverId.toString() !== req.user._id.toString()) {
        res.status(403);
        throw new Error('Unauthorized to update status of this request.');
      }
    }

    const updated = await ExchangeRequest.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    // Notify the other user
    const notifyId = request.senderId.toString() === req.user._id.toString() ? request.receiverId : request.senderId;
    await Notification.create({
      userId: notifyId,
      title: `Skill Request: ${status}`,
      message: `${req.user.name} has marked your exchange request status as "${status}".`,
      type: 'skill'
    });

    // Award reputation points for completing a skill exchange
    if (status === 'Completed') {
      await User.findByIdAndUpdate(request.senderId, {
        $inc: { reputationScore: 15 },
        $push: {
          badges: { name: 'Skill Sharer', icon: '🧠', awardedAt: new Date() }
        }
      });
      await User.findByIdAndUpdate(request.receiverId, {
        $inc: { reputationScore: 15 },
        $push: {
          badges: { name: 'Skill Sharer', icon: '🧠', awardedAt: new Date() }
        }
      });
    }

    res.json(updated);
  } catch (error) {
    res.status(res.statusCode || 500).json({ message: error.message });
  }
};

// @desc    Add a chat message
// @route   POST /api/skills/requests/:id/chat
// @access  Private
export const addChatMessage = async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) {
      res.status(400);
      throw new Error('Message text cannot be empty');
    }

    const request = await ExchangeRequest.findById(req.params.id);
    if (!request) {
      res.status(404);
      throw new Error('Request chat not found');
    }

    const message = {
      _id: Math.random().toString(36).substring(2, 9),
      senderId: req.user._id,
      senderName: req.user.name,
      text,
      createdAt: new Date()
    };

    const updated = await ExchangeRequest.findByIdAndUpdate(
      req.params.id,
      { $push: { chatHistory: message } },
      { new: true }
    );

    // Live Socket dispatch
    if (global.io) {
      global.io.emit('chatMessage', {
        requestId: request._id,
        message
      });
    }

    res.status(201).json(updated);
  } catch (error) {
    res.status(res.statusCode || 500).json({ message: error.message });
  }
};

// @desc    Schedule meeting details
// @route   POST /api/skills/requests/:id/schedule
// @access  Private
export const scheduleMeeting = async (req, res) => {
  try {
    const { date, time, platform, notes } = req.body;

    if (!date || !time || !platform) {
      res.status(400);
      throw new Error('Date, time, and platform details are required');
    }

    const request = await ExchangeRequest.findById(req.params.id);
    if (!request) {
      res.status(404);
      throw new Error('Exchange request not found');
    }

    const meeting = {
      date,
      time,
      platform,
      notes: notes || '',
      isScheduled: true
    };

    const updated = await ExchangeRequest.findByIdAndUpdate(
      req.params.id,
      { meetingDetails: meeting },
      { new: true }
    );

    // Notify the other user
    const notifyId = request.senderId.toString() === req.user._id.toString() ? request.receiverId : request.senderId;
    await Notification.create({
      userId: notifyId,
      title: 'Meeting Scheduled!',
      message: `${req.user.name} has scheduled a skill exchange session on ${date} at ${time} via ${platform}.`,
      type: 'skill'
    });

    res.json(updated);
  } catch (error) {
    res.status(res.statusCode || 500).json({ message: error.message });
  }
};

// @desc    Get skill swap analytics
// @route   GET /api/skills/analytics
// @access  Public
export const getSkillAnalytics = async (req, res) => {
  try {
    const profiles = await SkillProfile.find();

    const offeredStats = {};
    const wantedStats = {};

    profiles.forEach(p => {
      p.skillsOffered.forEach(s => {
        const item = s.trim().toLowerCase();
        offeredStats[item] = (offeredStats[item] || 0) + 1;
      });

      p.skillsWanted.forEach(s => {
        const item = s.trim().toLowerCase();
        wantedStats[item] = (wantedStats[item] || 0) + 1;
      });
    });

    // Format top 5 offered skills
    const popularOffered = Object.entries(offeredStats)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    // Format top 5 wanted skills
    const popularWanted = Object.entries(wantedStats)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    res.json({
      totalUsers: profiles.length,
      popularOffered,
      popularWanted
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
