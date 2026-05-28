import { Issue } from '../models/Issue.js';
import { Notification } from '../models/Notification.js';
import { User } from '../models/User.js';
import { uploadImage } from '../config/cloudinary.js';

// Simulated AI Image Classification Engine
const simulateAIClassification = (title = '', description = '', category = '') => {
  const text = `${title} ${description} ${category}`.toLowerCase();
  
  let detectedCategory = category || 'potholes';
  let severity = 'Medium';
  let confidence = 85.5;

  if (text.includes('pothole') || text.includes('crater') || text.includes('hole') || text.includes('crack')) {
    detectedCategory = 'potholes';
    severity = text.includes('huge') || text.includes('deep') || text.includes('dangerous') ? 'Critical' : 'High';
    confidence = 94.2;
  } else if (text.includes('light') || text.includes('dark') || text.includes('bulb') || text.includes('lamp')) {
    detectedCategory = 'broken streetlights';
    severity = 'Medium';
    confidence = 89.8;
  } else if (text.includes('garbage') || text.includes('trash') || text.includes('dump') || text.includes('waste') || text.includes('smell')) {
    detectedCategory = text.includes('illegal') ? 'illegal dumping' : 'garbage overflow';
    severity = text.includes('toxic') || text.includes('roadblock') ? 'High' : 'Medium';
    confidence = 91.1;
  } else if (text.includes('water') || text.includes('leak') || text.includes('pipe') || text.includes('burst') || text.includes('flood')) {
    detectedCategory = 'water leakage';
    severity = text.includes('flood') || text.includes('gushing') ? 'Critical' : 'High';
    confidence = 93.4;
  } else if (text.includes('traffic') || text.includes('car') || text.includes('jam') || text.includes('accident') || text.includes('signal')) {
    detectedCategory = 'traffic problems';
    severity = text.includes('accident') || text.includes('blocked') ? 'High' : 'Low';
    confidence = 87.6;
  }

  return { detectedCategory, severity, confidence };
};

// @desc    Report a new issue
// @route   POST /api/issues
// @access  Private
export const createIssue = async (req, res) => {
  try {
    const { title, description, category, latitude, longitude, isAnonymous } = req.body;

    if (!title || !description || !category || !latitude || !longitude) {
      res.status(400);
      throw new Error('Please fill in all required fields');
    }

    let imageUrl = '/uploads/issue-default.png';
    if (req.file) {
      imageUrl = await uploadImage(req.file);
    }

    // Run AI simulator
    const aiAnalysis = simulateAIClassification(title, description, category);

    const issue = await Issue.create({
      reporterId: req.user._id,
      reporterName: isAnonymous === 'true' || isAnonymous === true ? 'Anonymous' : req.user.name,
      title,
      description,
      category: aiAnalysis.detectedCategory,
      imageUrl,
      latitude: parseFloat(latitude),
      longitude: parseFloat(longitude),
      status: 'Pending',
      severity: aiAnalysis.severity,
      isAnonymous: isAnonymous === 'true' || isAnonymous === true,
      upvotes: [],
      comments: [],
      history: [
        {
          status: 'Pending',
          updatedBy: 'System AI',
          note: `Issue reported and analyzed by CommunityConnect AI. Confidence: ${aiAnalysis.confidence}%. Severity indexed as ${aiAnalysis.severity}.`,
          updatedAt: new Date()
        }
      ]
    });

    // Create system-wide notice for the reporter
    await Notification.create({
      userId: req.user._id,
      title: 'Issue Logged Successfully',
      message: `Your report on '${title}' has been submitted. AI classified it as ${aiAnalysis.detectedCategory} (${aiAnalysis.severity} severity).`,
      type: 'issue'
    });

    // Trigger Socket notification wrapper (handled in server.js)
    if (global.io) {
      global.io.emit('newIssue', {
        _id: issue._id,
        title: issue.title,
        category: issue.category,
        severity: issue.severity,
        latitude: issue.latitude,
        longitude: issue.longitude
      });
    }

    res.status(201).json(issue);
  } catch (error) {
    res.status(res.statusCode || 500).json({ message: error.message });
  }
};

// @desc    Get all issues with filters
// @route   GET /api/issues
// @access  Public
export const getIssues = async (req, res) => {
  try {
    const { category, status, area } = req.query;
    const filter = {};

    if (category) filter.category = category;
    if (status) filter.status = status;

    let issues = await Issue.find(filter);

    // Filter by area keyword matching title/description if area parameter is supplied
    if (area) {
      const areaLower = area.toLowerCase();
      issues = issues.filter(issue => 
        issue.title.toLowerCase().includes(areaLower) || 
        issue.description.toLowerCase().includes(areaLower)
      );
    }

    // Sort by latest
    issues.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.json(issues);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get issue by ID
// @route   GET /api/issues/:id
// @access  Public
export const getIssueById = async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.id);
    if (!issue) {
      res.status(404);
      throw new Error('Issue not found');
    }
    res.json(issue);
  } catch (error) {
    res.status(res.statusCode || 500).json({ message: error.message });
  }
};

// @desc    Upvote/Downvote an issue
// @route   POST /api/issues/:id/upvote
// @access  Private
export const upvoteIssue = async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.id);
    if (!issue) {
      res.status(404);
      throw new Error('Issue not found');
    }

    const userId = req.user._id;
    let upvotes = issue.upvotes || [];
    let updatedIssue;

    if (upvotes.includes(userId)) {
      // Pull upvote
      updatedIssue = await Issue.findByIdAndUpdate(
        req.params.id,
        { $pull: { upvotes: userId } },
        { new: true }
      );
    } else {
      // Push upvote
      updatedIssue = await Issue.findByIdAndUpdate(
        req.params.id,
        { $push: { upvotes: userId } },
        { new: true }
      );

      // Increment reputation score of the original reporter for highly upvoted items
      if (issue.reporterId.toString() !== 'Anonymous' && issue.reporterId.toString() !== userId.toString()) {
        await User.findByIdAndUpdate(issue.reporterId, { $inc: { reputationScore: 5 } });
      }
    }

    res.json(updatedIssue);
  } catch (error) {
    res.status(res.statusCode || 500).json({ message: error.message });
  }
};

// @desc    Add comment on issue
// @route   POST /api/issues/:id/comments
// @access  Private
export const addComment = async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) {
      res.status(400);
      throw new Error('Comment text cannot be empty');
    }

    const issue = await Issue.findById(req.params.id);
    if (!issue) {
      res.status(404);
      throw new Error('Issue not found');
    }

    const comment = {
      _id: Math.random().toString(36).substring(2, 9),
      userId: req.user._id,
      userName: req.user.name,
      userAvatar: req.user.avatar,
      text,
      createdAt: new Date()
    };

    const updatedIssue = await Issue.findByIdAndUpdate(
      req.params.id,
      { $push: { comments: comment } },
      { new: true }
    );

    // Notify original reporter if the comment isn't by themselves
    if (issue.reporterId.toString() !== req.user._id.toString()) {
      await Notification.create({
        userId: issue.reporterId,
        title: 'New Comment on Report',
        message: `${req.user.name} commented on your report: "${issue.title.substring(0, 20)}..."`,
        type: 'issue'
      });
    }

    res.status(201).json(updatedIssue);
  } catch (error) {
    res.status(res.statusCode || 500).json({ message: error.message });
  }
};

// @desc    Update complaint status (Gov/Admin only)
// @route   PUT /api/issues/:id/status
// @access  Private (Government Authority)
export const updateIssueStatus = async (req, res) => {
  try {
    const { status, note } = req.body;

    if (!status) {
      res.status(400);
      throw new Error('Status field is required');
    }

    const issue = await Issue.findById(req.params.id);
    if (!issue) {
      res.status(404);
      throw new Error('Issue not found');
    }

    const historyItem = {
      status,
      updatedBy: req.user.name,
      note: note || `Status updated to ${status} by authority representative.`,
      updatedAt: new Date()
    };

    const updatedIssue = await Issue.findByIdAndUpdate(
      req.params.id,
      { 
        status,
        $push: { history: historyItem }
      },
      { new: true }
    );

    // Award reputation points to citizen if solved
    if (status === 'Resolved' && issue.reporterId) {
      await User.findByIdAndUpdate(issue.reporterId, { 
        $inc: { reputationScore: 25 },
        $push: {
          badges: {
            name: 'Civic Guardian',
            icon: '🛡️',
            awardedAt: new Date()
          }
        }
      });
    }

    // Notify the reporter
    await Notification.create({
      userId: issue.reporterId,
      title: `Report Status Updated: ${status}`,
      message: `Your issue regarding "${issue.title}" has been updated to "${status}". Note: ${historyItem.note}`,
      type: 'issue'
    });

    if (global.io) {
      global.io.emit('issueStatusUpdate', {
        issueId: issue._id,
        status,
        reporterId: issue.reporterId
      });
    }

    res.json(updatedIssue);
  } catch (error) {
    res.status(res.statusCode || 500).json({ message: error.message });
  }
};

// @desc    Get Analytics & GIS stats (Gov/NGO/Public)
// @route   GET /api/issues/analytics
// @access  Public
export const getIssueStats = async (req, res) => {
  try {
    const issues = await Issue.find();

    const total = issues.length;
    const pending = issues.filter(i => i.status === 'Pending').length;
    const inProgress = issues.filter(i => i.status === 'In Progress').length;
    const resolved = issues.filter(i => i.status === 'Resolved').length;

    // Categories
    const categoriesCount = {
      potholes: 0,
      'broken streetlights': 0,
      'garbage overflow': 0,
      'water leakage': 0,
      'traffic problems': 0,
      'illegal dumping': 0
    };

    issues.forEach(i => {
      if (categoriesCount[i.category] !== undefined) {
        categoriesCount[i.category]++;
      }
    });

    // Heatmap markers
    const heatmap = issues.map(i => ({
      id: i._id,
      lat: i.latitude,
      lng: i.longitude,
      category: i.category,
      severity: i.severity,
      status: i.status
    }));

    res.json({
      total,
      stats: {
        Pending: pending,
        'In Progress': inProgress,
        Resolved: resolved,
        resolutionRate: total > 0 ? Math.round((resolved / total) * 100) : 0
      },
      categories: categoriesCount,
      heatmap
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
