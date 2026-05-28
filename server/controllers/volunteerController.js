import { VolunteerEvent } from '../models/VolunteerEvent.js';
import { Application } from '../models/Application.js';
import { User } from '../models/User.js';
import { Notification } from '../models/Notification.js';
import { uploadImage } from '../config/cloudinary.js';

// @desc    Create a new volunteer opportunity (NGO only)
// @route   POST /api/volunteers/events
// @access  Private (NGO Role)
export const createVolunteerEvent = async (req, res) => {
  try {
    const { title, description, requiredSkills, volunteerCountNeeded, urgency, dateTime, location } = req.body;

    if (!title || !description || !requiredSkills || !volunteerCountNeeded || !dateTime || !location) {
      res.status(400);
      throw new Error('Please enter all required fields');
    }

    let imageUrl = '/uploads/volunteer-default.png';
    if (req.file) {
      imageUrl = await uploadImage(req.file);
    }

    const skillsArr = Array.isArray(requiredSkills) 
      ? requiredSkills 
      : requiredSkills.split(',').map(s => s.trim());

    const event = await VolunteerEvent.create({
      ngoId: req.user._id,
      ngoName: req.user.name,
      title,
      description,
      requiredSkills: skillsArr,
      volunteerCountNeeded: parseInt(volunteerCountNeeded),
      joinedCount: 0,
      urgency: urgency || 'High Priority',
      dateTime,
      location,
      imageUrl
    });

    res.status(201).json(event);
  } catch (error) {
    res.status(res.statusCode || 500).json({ message: error.message });
  }
};

// @desc    Get all volunteer opportunities
// @route   GET /api/volunteers/events
// @access  Private
export const getVolunteerEvents = async (req, res) => {
  try {
    const events = await VolunteerEvent.find();
    
    // Sort by urgency hierarchy: 'Today Only' > 'Urgent' > 'High Priority', then newest
    const urgencyWeight = {
      'Today Only': 3,
      'Urgent': 2,
      'High Priority': 1
    };

    events.sort((a, b) => {
      const weightA = urgencyWeight[a.urgency] || 0;
      const weightB = urgencyWeight[b.urgency] || 0;
      if (weightB !== weightA) return weightB - weightA;
      return new Date(b.createdAt) - new Date(a.createdAt);
    });

    res.json(events);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get opportunity by ID
// @route   GET /api/volunteers/events/:id
// @access  Private
export const getEventById = async (req, res) => {
  try {
    const event = await VolunteerEvent.findById(req.params.id);
    if (!event) {
      res.status(404);
      throw new Error('Volunteer event not found');
    }
    res.json(event);
  } catch (error) {
    res.status(res.statusCode || 500).json({ message: error.message });
  }
};

// @desc    Apply to volunteer opportunity
// @route   POST /api/volunteers/events/:id/apply
// @access  Private (Volunteer/Citizen Role)
export const applyToEvent = async (req, res) => {
  try {
    const event = await VolunteerEvent.findById(req.params.id);
    if (!event) {
      res.status(404);
      throw new Error('Event not found');
    }

    // Check if already applied
    const applications = await Application.find({
      eventId: req.params.id,
      volunteerId: req.user._id
    });

    if (applications.length > 0) {
      res.status(400);
      throw new Error('You have already applied to this opportunity');
    }

    const application = await Application.create({
      eventId: event._id,
      eventTitle: event.title,
      ngoId: event.ngoId,
      ngoName: event.ngoName,
      volunteerId: req.user._id,
      volunteerName: req.user.name,
      status: 'Pending',
      hoursLogged: 0
    });

    // Notify NGO
    await Notification.create({
      userId: event.ngoId,
      title: 'New Volunteer Application',
      message: `${req.user.name} applied for "${event.title}".`,
      type: 'volunteer'
    });

    res.status(201).json(application);
  } catch (error) {
    res.status(res.statusCode || 500).json({ message: error.message });
  }
};

// @desc    Get current volunteer's applications
// @route   GET /api/volunteers/my-applications
// @access  Private
export const getMyApplications = async (req, res) => {
  try {
    const applications = await Application.find({ volunteerId: req.user._id });
    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get NGO's received applications
// @route   GET /api/volunteers/ngo-applications
// @access  Private (NGO Role)
export const getNgoApplications = async (req, res) => {
  try {
    const applications = await Application.find({ ngoId: req.user._id });
    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update volunteer application status (Approve/Reject/Complete)
// @route   PUT /api/volunteers/applications/:id
// @access  Private (NGO Role)
export const updateApplicationStatus = async (req, res) => {
  try {
    const { status, hoursLogged } = req.body; // 'Approved', 'Rejected', 'Completed'
    const application = await Application.findById(req.params.id);

    if (!application) {
      res.status(404);
      throw new Error('Application record not found');
    }

    if (application.ngoId.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Unauthorized to modify this application');
    }

    const updatedFields = { status };
    if (status === 'Completed' && hoursLogged) {
      updatedFields.hoursLogged = parseFloat(hoursLogged);
    }

    const updatedApp = await Application.findByIdAndUpdate(
      req.params.id,
      updatedFields,
      { new: true }
    );

    // If approved, increment event joined count
    if (status === 'Approved') {
      await VolunteerEvent.findByIdAndUpdate(application.eventId, {
        $inc: { joinedCount: 1 }
      });
    }

    // Award hours & gamification badges if marked Completed
    if (status === 'Completed' && hoursLogged) {
      const volunteer = await User.findById(application.volunteerId);
      const newHours = (volunteer.volunteerHours || 0) + parseFloat(hoursLogged);
      const repIncrement = parseFloat(hoursLogged) * 10; // 10 rep points per hour

      const badgesAwarded = [];
      const currentBadges = volunteer.badges.map(b => b.name);

      if (newHours >= 10 && !currentBadges.includes('Bronze Helper')) {
        badgesAwarded.push({ name: 'Bronze Helper', icon: '🥉', awardedAt: new Date() });
      }
      if (newHours >= 50 && !currentBadges.includes('Silver Server')) {
        badgesAwarded.push({ name: 'Silver Server', icon: '🥈', awardedAt: new Date() });
      }
      if (newHours >= 100 && !currentBadges.includes('Golden Pillar')) {
        badgesAwarded.push({ name: 'Golden Pillar', icon: '🥇', awardedAt: new Date() });
      }

      await User.findByIdAndUpdate(application.volunteerId, {
        $inc: { volunteerHours: parseFloat(hoursLogged), reputationScore: repIncrement },
        $push: { badges: { $each: badgesAwarded } }
      });
    }

    // Notify Volunteer
    await Notification.create({
      userId: application.volunteerId,
      title: `Application Status: ${status}`,
      message: `Your application to "${application.eventTitle}" was marked as "${status}" by ${req.user.name}.${status === 'Completed' ? ` You logged ${hoursLogged} hours!` : ''}`,
      type: 'volunteer'
    });

    res.json(updatedApp);
  } catch (error) {
    res.status(res.statusCode || 500).json({ message: error.message });
  }
};

// @desc    Get volunteer leaderboard ranked by volunteer hours
// @route   GET /api/volunteers/leaderboard
// @access  Private
export const getLeaderboard = async (req, res) => {
  try {
    const users = await User.find({ role: { $in: ['Volunteer', 'Citizen'] } });
    
    // Sort by hours desc, reputation desc
    const leaderboard = users
      .map(u => ({
        _id: u._id,
        name: u.name,
        avatar: u.avatar,
        volunteerHours: u.volunteerHours || 0,
        reputationScore: u.reputationScore || 0,
        badges: u.badges || []
      }))
      .sort((a, b) => {
        if (b.volunteerHours !== a.volunteerHours) {
          return b.volunteerHours - a.volunteerHours;
        }
        return b.reputationScore - a.reputationScore;
      })
      .slice(0, 10); // Top 10

    res.json(leaderboard);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Verify and compile digital certificate details
// @route   GET /api/volunteers/certificates/:applicationId
// @access  Private
export const getCertificateMetadata = async (req, res) => {
  try {
    const application = await Application.findById(req.params.applicationId);
    if (!application) {
      res.status(404);
      throw new Error('Application details not found');
    }

    if (application.status !== 'Completed') {
      res.status(400);
      throw new Error('Certificates are only generated for completed assignments.');
    }

    const event = await VolunteerEvent.findById(application.eventId);

    const certificate = {
      id: `CERT-${application._id.toUpperCase()}`,
      volunteerName: application.volunteerName,
      eventTitle: application.eventTitle,
      ngoName: application.ngoName,
      hoursLogged: application.hoursLogged,
      dateAwarded: application.updatedAt,
      location: event ? event.location : 'Community Office',
      digest: Math.random().toString(36).substring(2, 15).toUpperCase() // Simulated digital signature hash
    };

    res.json(certificate);
  } catch (error) {
    res.status(res.statusCode || 500).json({ message: error.message });
  }
};
