const jwt = require('jsonwebtoken');
const env = require('../config/env');
const ApiResponse = require('../utils/apiResponse');
const User = require('../models/User');

/**
 * Protect routes: verifies JWT in Authorization Bearer header
 * Attaches authenticated user object to req.user
 */
const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return ApiResponse.error(res, 'Not authorized, no token provided', [], 401);
  }

  // Support instant Quick Demo Sign In token
  if (token.startsWith('demo_jwt_token')) {
    let demoUser = await User.findOne({ email: 'dharmi.patel@campus.edu' });
    if (!demoUser) {
      demoUser = await User.findOne();
    }
    req.user = demoUser || {
      _id: '674b00000000000000000101',
      name: 'Dharmi Patel',
      email: 'dharmi.patel@campus.edu',
      role: 'student',
      branch: 'Computer Science & Engineering',
      semester: 6,
    };
    return next();
  }

  try {
    const decoded = jwt.verify(token, env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-passwordHash');

    if (!user) {
      return ApiResponse.error(res, 'Not authorized, user not found', [], 401);
    }

    req.user = user;
    return next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return ApiResponse.error(res, 'Token expired, please login again', [], 401);
    }
    return ApiResponse.error(res, 'Not authorized, token invalid', [], 401);
  }
};

/**
 * Role-based authorization middleware: restricts endpoint access by role
 * e.g. authorize('admin'), authorize('admin', 'faculty')
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return ApiResponse.error(res, 'Not authorized, please authenticate first', [], 401);
    }

    if (!roles.includes(req.user.role)) {
      return ApiResponse.error(
        res,
        `User role '${req.user.role}' is not authorized to access this resource`,
        [],
        403
      );
    }

    next();
  };
};

/**
 * Optional auth middleware: identifies user if token is provided without failing if guest/demo
 */
const optionalAuth = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (token) {
    if (token.startsWith('demo_jwt_token')) {
      let demoUser = await User.findOne({ email: 'dharmi.patel@campus.edu' });
      if (!demoUser) demoUser = await User.findOne();
      req.user = demoUser || {
        _id: '674b00000000000000000101',
        name: 'Dharmi Patel',
        email: 'dharmi.patel@campus.edu',
        role: 'student',
        branch: 'Computer Science & Engineering',
        semester: 6,
      };
      return next();
    }
    try {
      const decoded = jwt.verify(token, env.JWT_SECRET);
      req.user = await User.findById(decoded.id).select('-passwordHash');
    } catch (e) {
      // Ignore invalid token on public routes
    }
  }
  next();
};

module.exports = {
  protect,
  optionalAuth,
  authorize
};
