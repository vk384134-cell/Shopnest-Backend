const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const env = require('../config/env');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');

async function auth(req, _res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return next(new ApiError(401, 'Authentication required'));
  }

  const token = header.slice('Bearer '.length).trim();
  if (!token) {
    return next(new ApiError(401, 'Authentication required'));
  }

  let payload;
  try {
    payload = jwt.verify(token, env.jwtSecret);
  } catch {
    return next(new ApiError(401, 'Invalid or expired token'));
  }

  if (!payload.sub || !mongoose.isValidObjectId(payload.sub)) {
    return next(new ApiError(401, 'Invalid or expired token'));
  }

  const user = await User.findById(payload.sub);
  if (!user) {
    return next(new ApiError(401, 'Invalid or expired token'));
  }

  req.user = user;
  next();
}

module.exports = auth;
