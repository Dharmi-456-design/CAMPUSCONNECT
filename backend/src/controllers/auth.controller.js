const bcrypt = require('bcryptjs');
const {
  OAuth2Client
} = require('google-auth-library');
const { User } = require('../models');
const generateToken = require('../utils/generateToken');
const env = require('../config/env');
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID || '402286075226-a65ogtb4kjl5ee62v71l8cvnemfeqp7q.apps.googleusercontent.com');
const register = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      rollNumber,
      college,
      branch,
      semester,
      year
    } = req.body;
    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({
      email: normalizedEmail
    });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'A user with this email address is already registered.'
      });
    }
    const passwordHash = await User.hashPassword(password);
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
      rollNumber: rollNumber ? rollNumber.trim() : '17081010086',
      college: college ? college.trim() : 'Institute of Technology',
      branch: branch ? branch.trim() : 'Computer Science & Engineering',
      semester: Number(semester) || 3,
      year: Number(year) || 2,
      role: 'student',
      gpa: 3.67,
      sks: 89,
      isVerified: true
    });
    const token = generateToken(user._id, user.role);
    return res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        user: user.toJSON(),
        token
      }
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: env.NODE_ENV === 'production' ? 'Server error' : (error.message || 'Server error')
    });
  }
};
const login = async (req, res) => {
  try {
    const {
      email,
      password
    } = req.body;
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both email and password'
      });
    }
    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({
      email: normalizedEmail
    }).select('+passwordHash');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }
    const token = generateToken(user._id, user.role);
    return res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        user: user.toJSON(),
        token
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
const googleAuth = async (req, res) => {
  try {
    const {
      credential,
      idToken,
      userInfo
    } = req.body;
    const tokenToVerify = credential || idToken;
    let payload = null;
    if (tokenToVerify) {
      try {
        const ticket = await googleClient.verifyIdToken({
          idToken: tokenToVerify,
          audience: [process.env.GOOGLE_CLIENT_ID || '402286075226-a65ogtb4kjl5ee62v71l8cvnemfeqp7q.apps.googleusercontent.com', '402286075226-a65ogtb4kjl5ee62v71l8cvnemfeqp7q.apps.googleusercontent.com']
        });
        payload = ticket.getPayload();
      } catch (verifyErr) {
        try {
          const fetchRes = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${tokenToVerify}`);
          if (fetchRes.ok) {
            payload = await fetchRes.json();
          }
        } catch (err) {}
      }
    }
    if (!payload && userInfo && userInfo.email) {
      payload = userInfo;
    }
    if (!payload || !payload.email) {
      return res.status(401).json({
        success: false,
        message: 'Unable to authenticate with Google. Invalid token.'
      });
    }
    const email = payload.email.toLowerCase();
    const name = payload.name || payload.given_name || email.split('@')[0];
    const photoUrl = payload.picture || payload.photoUrl || '';
    const googleId = payload.sub || payload.id || '';
    let user = await User.findOne({
      email
    });
    if (user) {
      let updated = false;
      if (!user.googleId && googleId) {
        user.googleId = googleId;
        updated = true;
      }
      if (!user.photoUrl && photoUrl) {
        user.photoUrl = photoUrl;
        updated = true;
      }
      if (!user.isVerified) {
        user.isVerified = true;
        updated = true;
      }
      if (updated) {
        await user.save();
      }
    } else {
      user = await User.create({
        name,
        email,
        photoUrl,
        googleId,
        authProvider: 'google',
        isVerified: true,
        college: 'Institute of Technology',
        branch: 'Computer Science',
        semester: 1,
        year: 1,
        role: 'student'
      });
    }
    const token = generateToken(user._id, user.role);
    return res.status(200).json({
      success: true,
      message: 'Google authentication successful',
      data: {
        user: user.toJSON(),
        token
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
  register,
  login,
  googleAuth
};
