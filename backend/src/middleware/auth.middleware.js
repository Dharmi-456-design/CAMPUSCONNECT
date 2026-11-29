const jwt = require('jsonwebtoken');
const env = require('../config/env');
const { User } = require('../models');
const protect = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }
  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized, no token provided'
    });
  }
  if (token.startsWith('demo_jwt_token') && env.NODE_ENV !== 'production') {
    let demoUser = await User.findOne({
      email: 'dharmi.patel@campus.edu'
    });
    if (!demoUser) {
      demoUser = await User.findOne();
    }
    req.user = demoUser || {
      _id: '674b00000000000000000101',
      name: 'Dharmi Patel',
      email: 'dharmi.patel@campus.edu',
      role: 'student',
      branch: 'Computer Science & Engineering',
      semester: 6
    };
    return next();
  }
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-passwordHash');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized, user not found'
      });
    }
    req.user = user;
    return next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token expired, please login again'
      });
    }
    return res.status(401).json({
      success: false,
      message: 'Not authorized, token invalid'
    });
  }
};
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized, please authenticate first'
      });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `User role '${req.user.role}' is not authorized to access this resource`
      });
    }
    next();
  };
};
const optionalAuth = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }
  if (token) {
    if (token.startsWith('demo_jwt_token') && env.NODE_ENV !== 'production') {
      let demoUser = await User.findOne({
        email: 'dharmi.patel@campus.edu'
      });
      if (!demoUser) demoUser = await User.findOne();
      req.user = demoUser || {
        _id: '674b00000000000000000101',
        name: 'Dharmi Patel',
        email: 'dharmi.patel@campus.edu',
        role: 'student',
        branch: 'Computer Science & Engineering',
        semester: 6
      };
      return next();
    }
    try {
      const decoded = jwt.verify(token, env.JWT_SECRET);
      req.user = await User.findById(decoded.id).select('-passwordHash');
    } catch (e) {}
  }
  next();
};
module.exports = {
  protect,
  optionalAuth,
  authorize
};
