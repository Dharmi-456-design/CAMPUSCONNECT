const User = require('../models/User');
const {
  uploadToCloudinary
} = require('../middleware/upload.middleware');
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-passwordHash');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    return res.status(200).json({
      success: true,
      message: 'Profile retrieved successfully',
      data: {
        user: user.toJSON()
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
const updateProfile = async (req, res) => {
  try {
    const allowedFields = ['name', 'rollNumber', 'college', 'branch', 'semester', 'year', 'bio', 'skills', 'photoUrl', 'gpa', 'sks'];
    const updates = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }
    if (req.file) {
      try {
        const uploadResult = await uploadToCloudinary(req.file.buffer, 'campusconnect/profiles');
        updates.photoUrl = uploadResult.secure_url;
      } catch (uploadErr) {
        return res.status(500).json({
          success: false,
          message: 'Failed to upload photo to Cloudinary',
          errors: [uploadErr.message]
        });
      }
    }
    const updatedUser = await User.findByIdAndUpdate(req.user._id, {
      $set: updates
    }, {
      new: true,
      runValidators: true
    }).select('-passwordHash');
    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: {
        user: updatedUser.toJSON()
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
const changePassword = async (req, res) => {
  try {
    const {
      currentPassword,
      newPassword
    } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both current and new passwords'
      });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 6 characters long'
      });
    }
    const user = await User.findById(req.user._id).select('+passwordHash');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    const isMatch = await user.matchPassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: 'Incorrect current password'
      });
    }
    user.passwordHash = await User.hashPassword(newPassword);
    await user.save();
    return res.status(200).json({
      success: true,
      message: 'Password changed successfully',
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
const savePushToken = async (req, res) => {
  try {
    const {
      expoPushToken
    } = req.body;
    if (!expoPushToken || !expoPushToken.startsWith('ExponentPushToken[')) {
      return res.status(400).json({
        success: false,
        message: 'Invalid Expo push token'
      });
    }
    await User.findByIdAndUpdate(req.user._id, {
      expoPushToken
    });
    return res.status(200).json({
      success: true,
      message: 'Push token saved successfully',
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
  getMe,
  updateProfile,
  changePassword,
  savePushToken
};
