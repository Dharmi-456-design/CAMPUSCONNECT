const { Notification } = require('../models');
const getNotifications = async (req, res) => {
  try {
    if (!req.user || !req.user._id) {
      return res.status(200).json({
        success: true,
        message: 'Notifications retrieved',
        data: {
          notifications: [],
          unreadCount: 0
        }
      });
    }
    const notifications = await Notification.find({
      user: req.user._id
    }).sort({
      createdAt: -1
    }).limit(30).lean();
    const unreadCount = await Notification.countDocuments({
      user: req.user._id,
      isRead: false
    });
    return res.status(200).json({
      success: true,
      message: 'Notifications retrieved',
      data: {
        notifications: notifications || [],
        unreadCount: unreadCount || 0
      }
    });
  } catch (error) {
    return res.status(200).json({
      success: true,
      message: 'Notifications fallback',
      data: {
        notifications: [],
        unreadCount: 0
      }
    });
  }
};
const markAsRead = async (req, res) => {
  try {
    const notification = await Notification.findOneAndUpdate({
      _id: req.params.id,
      user: req.user._id
    }, {
      isRead: true
    }, {
      new: true
    });
    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found'
      });
    }
    return res.status(200).json({
      success: true,
      message: 'Notification marked as read',
      data: {
        notification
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
const markAllAsRead = async (req, res) => {
  try {
    await Notification.updateMany({
      user: req.user._id,
      isRead: false
    }, {
      isRead: true
    });
    return res.status(200).json({
      success: true,
      message: 'All notifications marked as read',
      data: {}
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
  getNotifications,
  markAsRead,
  markAllAsRead
};
