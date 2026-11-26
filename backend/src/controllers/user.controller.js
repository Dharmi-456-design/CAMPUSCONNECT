const User = require('../models/User');
const ApiResponse = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');
const { uploadToCloudinary } = require('../middleware/upload.middleware');

const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('-passwordHash');
  if (!user) {
    return ApiResponse.error(res, 'User not found', [], 404);
  }
  return ApiResponse.success(res, 'Profile retrieved successfully', { user: user.toJSON() }, 200);
});

const updateProfile = asyncHandler(async (req, res) => {
  const allowedFields = [
    'name',
    'rollNumber',
    'college',
    'branch',
    'semester',
    'year',
    'bio',
    'skills',
    'photoUrl',
    'gpa',
    'sks'
  ];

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
      return ApiResponse.error(res, 'Failed to upload photo to Cloudinary', [uploadErr.message], 500);
    }
  }

  const updatedUser = await User.findByIdAndUpdate(
    req.user._id,
    { $set: updates },
    { new: true, runValidators: true }
  ).select('-passwordHash');

  if (!updatedUser) {
    return ApiResponse.error(res, 'User not found', [], 404);
  }

  return ApiResponse.success(res, 'Profile updated successfully', { user: updatedUser.toJSON() }, 200);
});

const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    return ApiResponse.error(res, 'Please provide both current and new passwords', [], 400);
  }

  if (newPassword.length < 6) {
    return ApiResponse.error(res, 'New password must be at least 6 characters long', [], 400);
  }

  const user = await User.findById(req.user._id).select('+passwordHash');
  if (!user) {
    return ApiResponse.error(res, 'User not found', [], 404);
  }

  const isMatch = await user.matchPassword(currentPassword);
  if (!isMatch) {
    return ApiResponse.error(res, 'Incorrect current password', [], 400);
  }

  user.passwordHash = await User.hashPassword(newPassword);
  await user.save();

  return ApiResponse.success(res, 'Password changed successfully', {}, 200);
});

const savePushToken = asyncHandler(async (req, res) => {
  const { expoPushToken } = req.body;

  if (!expoPushToken || !expoPushToken.startsWith('ExponentPushToken[')) {
    return ApiResponse.error(res, 'Invalid Expo push token', [], 400);
  }

  await User.findByIdAndUpdate(req.user._id, { expoPushToken });

  return ApiResponse.success(res, 'Push token saved successfully', {});
});

module.exports = {
  getMe,
  updateProfile,
  changePassword,
  savePushToken
};
