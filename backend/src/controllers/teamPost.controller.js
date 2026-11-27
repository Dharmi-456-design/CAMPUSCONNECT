const TeamPost = require('../models/TeamPost');
const TeamRequest = require('../models/TeamRequest');
const createTeamPost = async (req, res) => {
  try {
    const {
      title,
      description,
      department,
      requiredSkills,
      teamSizeMax,
      deadline
    } = req.body;
    const parsedSkills = Array.isArray(requiredSkills) ? requiredSkills : typeof requiredSkills === 'string' ? requiredSkills.split(',').map(s => s.trim()).filter(Boolean) : [];
    const post = await TeamPost.create({
      title,
      description,
      department: department || 'Faculty of Engineering (SSIT)',
      requiredSkills: parsedSkills.length > 0 ? parsedSkills : ['General Collaboration'],
      teamSizeMax: Number(teamSizeMax) || 4,
      currentTeamSize: 1,
      deadline: deadline ? new Date(deadline) : undefined,
      owner: req.user._id,
      status: 'open'
    });
    const populatedPost = await TeamPost.findById(post._id).populate('owner', 'name college branch photoUrl');
    try {
      const {
        sendBroadcastPush
      } = require('../services/pushNotification.service');
      const skillStr = parsedSkills.slice(0, 2).join(', ');
      await sendBroadcastPush('👥 New Squad Looking for Members!', `${req.user.name} created: "${post.title}" — Skills: ${skillStr || 'Open to all'}`, {
        tab: 'team',
        postId: post._id.toString()
      });
    } catch (pushErr) {
      console.error('[Team Post Push] Failed:', pushErr.message);
    }
    return res.status(201).json({
      success: true,
      message: 'Team post created successfully',
      data: {
        post: populatedPost
      }
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: error.message || "Server error"
    });
  }
};
const getTeamPosts = async (req, res) => {
  try {
    const {
      department,
      skill,
      search,
      status = 'open',
      page = 1,
      limit = 10
    } = req.query;
    const query = {
      status
    };
    if (department && department !== 'All') {
      const escaped = department.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      query.department = new RegExp(escaped, 'i');
    }
    if (skill) query.requiredSkills = skill;
    if (search && search.trim()) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      query.$or = [{
        title: new RegExp(escaped, 'i')
      }, {
        description: new RegExp(escaped, 'i')
      }, {
        department: new RegExp(escaped, 'i')
      }, {
        requiredSkills: new RegExp(escaped, 'i')
      }];
    }
    const skip = (Number(page) - 1) * Number(limit);
    const posts = await TeamPost.find(query).populate('owner', 'name college branch photoUrl').sort({
      createdAt: -1
    }).skip(skip).limit(Number(limit));
    const total = await TeamPost.countDocuments(query);
    return res.status(200).json({
      success: true,
      message: 'Team posts retrieved successfully',
      data: {
        posts,
        pagination: {
          total,
          page: Number(page),
          limit: Number(limit),
          pages: Math.ceil(total / Number(limit))
        }
      }
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: error.message || "Server error"
    });
  }
};
const getTeamPostById = async (req, res) => {
  try {
    const post = await TeamPost.findById(req.params.id).populate('owner', 'name college branch photoUrl');
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Team post not found'
      });
    }
    let requests = [];
    if (req.user && post.owner._id.toString() === req.user._id.toString()) {
      requests = await TeamRequest.find({
        teamPost: req.params.id
      }).populate('requester', 'name college branch skills photoUrl');
    }
    return res.status(200).json({
      success: true,
      message: 'Team post details retrieved',
      data: {
        post,
        requests
      }
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: error.message || "Server error"
    });
  }
};
const createTeamRequest = async (req, res) => {
  try {
    const post = await TeamPost.findById(req.params.id);
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Team post not found'
      });
    }
    if (post.status !== 'open') {
      return res.status(400).json({
        success: false,
        message: 'This team post is closed or full'
      });
    }
    if (post.owner.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'Owner cannot send a join request to their own team post'
      });
    }
    const existingRequest = await TeamRequest.findOne({
      teamPost: post._id,
      requester: req.user._id
    });
    if (existingRequest) {
      return res.status(400).json({
        success: false,
        message: 'You have already submitted a join request for this post'
      });
    }
    const teamRequest = await TeamRequest.create({
      teamPost: post._id,
      requester: req.user._id,
      message: req.body.message || `Hi, I would love to join your team for "${post.title}"!`
    });
    const Notification = require('../models/Notification');
    await Notification.create({
      user: post.owner,
      type: 'team_request',
      message: `🚀 ${req.user.name} applied to join your team "${post.title}"!`,
      relatedId: post._id,
      isRead: false
    });
    const {
      sendNotification
    } = require('../sockets/notification.socket');
    const io = req.app.get('io');
    if (io) {
      await sendNotification(io, {
        userId: post.owner,
        type: 'team_request',
        message: `🚀 ${req.user.name} applied to join your team "${post.title}"!`,
        relatedId: post._id
      });
    }
    try {
      const User = require('../models/User');
      const {
        sendExpoPush
      } = require('../services/pushNotification.service');
      const teamOwner = await User.findById(post.owner).select('expoPushToken').lean();
      if (teamOwner?.expoPushToken) {
        await sendExpoPush(teamOwner.expoPushToken, '👥 New Squad Join Request!', `${req.user.name} wants to join your team "${post.title}"`, {
          tab: 'team',
          postId: post._id.toString()
        });
      }
    } catch (pushErr) {
      console.error('[Team Request Push] Failed:', pushErr.message);
    }
    return res.status(201).json({
      success: true,
      message: 'Team join request submitted successfully',
      data: {
        teamRequest
      }
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: error.message || "Server error"
    });
  }
};
const respondToTeamRequest = async (req, res) => {
  try {
    const {
      status
    } = req.body;
    const teamRequest = await TeamRequest.findById(req.params.id).populate('teamPost');
    if (!teamRequest) {
      return res.status(404).json({
        success: false,
        message: 'Team request not found'
      });
    }
    const post = await TeamPost.findById(teamRequest.teamPost._id);
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Associated team post not found'
      });
    }
    if (post.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Only the team post owner can respond to requests'
      });
    }
    teamRequest.status = status;
    await teamRequest.save();
    if (status === 'accepted') {
      post.currentTeamSize = (post.currentTeamSize || 1) + 1;
      if (post.currentTeamSize >= post.teamSizeMax) {
        post.status = 'closed';
      }
      await post.save();
    }
    const Notification = require('../models/Notification');
    await Notification.create({
      user: teamRequest.requester,
      type: 'team_request',
      message: status === 'accepted' ? `🎉 SUCCESS! Your request to join "${post.title}" has been ACCEPTED by ${req.user.name}! You are now an official team member.` : `Your join request for "${post.title}" was not accepted. Keep looking for teams!`,
      relatedId: post._id,
      isRead: false
    });
    const {
      sendNotification
    } = require('../sockets/notification.socket');
    const io = req.app.get('io');
    if (io) {
      await sendNotification(io, {
        userId: teamRequest.requester,
        type: 'team_request',
        message: status === 'accepted' ? `🎉 SUCCESS! Your request to join "${post.title}" was ACCEPTED!` : `Your join request for "${post.title}" was declined.`,
        relatedId: post._id
      });
    }
    try {
      const User = require('../models/User');
      const {
        sendExpoPush
      } = require('../services/pushNotification.service');
      const requesterUser = await User.findById(teamRequest.requester).select('expoPushToken').lean();
      if (requesterUser?.expoPushToken) {
        await sendExpoPush(requesterUser.expoPushToken, status === 'accepted' ? '🚀 Squad Request Accepted!' : '❌ Squad Request Update', status === 'accepted' ? `You are now part of the team "${post.title}"! Welcome aboard!` : `Your request to join "${post.title}" was not accepted this time.`, {
          tab: 'team',
          postId: post._id.toString()
        });
      }
    } catch (pushErr) {
      console.error('[Team Accept Push] Failed:', pushErr.message);
    }
    return res.status(200).json({
      success: true,
      message: `Team request ${status} successfully`,
      data: {
        teamRequest,
        post
      }
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: error.message || "Server error"
    });
  }
};
module.exports = {
  createTeamPost,
  getTeamPosts,
  getTeamPostById,
  createTeamRequest,
  respondToTeamRequest
};
