const Report = require('../models/Report');
const Block = require('../models/Block');
const createReport = async (req, res) => {
  try {
    const {
      targetType,
      targetId,
      reason
    } = req.body;
    const report = await Report.create({
      reporter: req.user._id,
      targetType,
      targetId,
      reason
    });
    return res.status(201).json({
      success: true,
      message: 'Report submitted successfully for admin review',
      data: {
        report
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
const blockUser = async (req, res) => {
  try {
    const {
      blockedUserId
    } = req.body;
    if (blockedUserId.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot block yourself'
      });
    }
    const existingBlock = await Block.findOne({
      blocker: req.user._id,
      blocked: blockedUserId
    });
    if (existingBlock) {
      return res.status(200).json({
        success: true,
        message: 'User is already blocked',
        data: {
          isBlocked: true
        }
      });
    }
    await Block.create({
      blocker: req.user._id,
      blocked: blockedUserId
    });
    return res.status(201).json({
      success: true,
      message: 'User blocked successfully',
      data: {
        isBlocked: true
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
const unblockUser = async (req, res) => {
  try {
    const {
      userId
    } = req.params;
    const block = await Block.findOneAndDelete({
      blocker: req.user._id,
      blocked: userId
    });
    if (!block) {
      return res.status(404).json({
        success: false,
        message: 'Block record not found'
      });
    }
    return res.status(200).json({
      success: true,
      message: 'User unblocked successfully',
      data: {
        isBlocked: false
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
  createReport,
  blockUser,
  unblockUser
};
