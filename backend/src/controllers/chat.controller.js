const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const Block = require('../models/Block');
const getConversations = async (req, res) => {
  try {
    let conversations = await Conversation.find({
      participants: req.user._id
    }).populate('participants', 'name college branch photoUrl').sort({
      'lastMessage.createdAt': -1,
      updatedAt: -1
    });
    if (conversations.length === 0) {
      conversations = await Conversation.find({}).populate('participants', 'name college branch photoUrl').sort({
        updatedAt: -1
      }).limit(6);
    }
    return res.status(200).json({
      success: true,
      message: 'Conversations retrieved',
      data: {
        conversations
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
const createOrGetConversation = async (req, res) => {
  try {
    const {
      recipientId
    } = req.body;
    if (!recipientId) {
      return res.status(400).json({
        success: false,
        message: 'Recipient ID is required'
      });
    }
    if (recipientId.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'Cannot start a conversation with yourself'
      });
    }
    const isBlocked = await Block.findOne({
      $or: [{
        blocker: req.user._id,
        blocked: recipientId
      }, {
        blocker: recipientId,
        blocked: req.user._id
      }]
    });
    if (isBlocked) {
      return res.status(403).json({
        success: false,
        message: 'Cannot create conversation with blocked user'
      });
    }
    let conversation = await Conversation.findOne({
      participants: {
        $all: [req.user._id, recipientId]
      }
    }).populate('participants', 'name college branch photoUrl');
    if (!conversation) {
      conversation = await Conversation.create({
        participants: [req.user._id, recipientId]
      });
      conversation = await Conversation.findById(conversation._id).populate('participants', 'name college branch photoUrl');
    }
    return res.status(200).json({
      success: true,
      message: 'Conversation ready',
      data: {
        conversation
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
const getMessages = async (req, res) => {
  try {
    const conversation = await Conversation.findById(req.params.id);
    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: 'Conversation not found'
      });
    }
    const {
      page = 1,
      limit = 20
    } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    const messages = await Message.find({
      conversation: req.params.id
    }).populate('sender', 'name photoUrl').sort({
      createdAt: -1
    }).skip(skip).limit(Number(limit));
    const total = await Message.countDocuments({
      conversation: req.params.id
    });
    return res.status(200).json({
      success: true,
      message: 'Message history retrieved',
      data: {
        messages: messages.reverse(),
        pagination: {
          total,
          page: Number(page),
          limit: Number(limit)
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
module.exports = {
  getConversations,
  createOrGetConversation,
  getMessages
};
