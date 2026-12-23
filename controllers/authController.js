const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');

const SALT_ROUNDS = 10;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function signToken(user) {
  return jwt.sign({ sub: user._id.toString(), role: user.role }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
}

function formatUser(user) {
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

async function register(req, res) {
  const { name, email, password } = req.body || {};
  const details = [];

  if (typeof name !== 'string' || name.trim() === '') {
    details.push('name is required');
  }
  if (typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
    details.push('A valid email is required');
  }
  if (typeof password !== 'string' || password.length < 8) {
    details.push('password must be at least 8 characters');
  }

  if (details.length > 0) {
    throw new ApiError(400, 'Validation failed', details);
  }

  const normalizedEmail = email.trim().toLowerCase();
  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    throw new ApiError(409, 'Email is already registered');
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  // Explicitly force role to 'user', ignoring any role sent by the client.
  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password: passwordHash,
    role: 'user',
  });

  const token = signToken(user);

  res.status(201).json({
    success: true,
    data: {
      token,
      user: formatUser(user),
    },
  });
}

async function login(req, res) {
  const { email, password } = req.body || {};
  if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
    throw new ApiError(400, 'Validation failed', ['email and password are required']);
  }

  const normalizedEmail = email.trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail }).select('+password');

  // Return the exact same 401 message for unknown email and wrong password.
  if (!user) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const token = signToken(user);

  res.status(200).json({
    success: true,
    data: {
      token,
      user: formatUser(user),
    },
  });
}

module.exports = { register, login };
