const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const env = require('../config/env');
const { connectDB } = require('../config/db');
const User = require('../models/User');

const SALT_ROUNDS = 10;

async function seedAdmin() {
  try {
    await connectDB();

    const existing = await User.findOne({ email: env.adminEmail });
    if (existing) {
      console.log(`Admin user already exists for ${env.adminEmail}. Skipping.`);
      return;
    }

    if (env.adminPassword.length < 8) {
      throw new Error('ADMIN_PASSWORD must be at least 8 characters long.');
    }

    const passwordHash = await bcrypt.hash(env.adminPassword, SALT_ROUNDS);
    const admin = await User.create({
      name: 'Admin',
      email: env.adminEmail,
      password: passwordHash,
      role: 'admin',
    });

    console.log(`Admin user created: ${admin.email} (${admin._id})`);
  } finally {
    await mongoose.disconnect();
  }
}

seedAdmin().catch((err) => {
  console.error('Failed to seed admin:', err.message);
  process.exit(1);
});
