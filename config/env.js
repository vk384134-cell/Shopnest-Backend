const dotenv = require('dotenv');

dotenv.config();

const REQUIRED_ENV_VARS = [
  'PORT',
  'MONGODB_URI',
  'JWT_SECRET',
  'JWT_EXPIRES_IN',
  'ADMIN_EMAIL',
  'ADMIN_PASSWORD',
];

const missing = REQUIRED_ENV_VARS.filter(
  (key) => !process.env[key] || process.env[key].trim() === ''
);

if (missing.length > 0) {
  console.error(
    `Missing required environment variable(s): ${missing.join(', ')}. Check your .env file.`
  );
  process.exit(1);
}

const port = Number(process.env.PORT);
if (!Number.isInteger(port) || port <= 0 ) {
  console.error(`Invalid PORT value: "${process.env.PORT}". Must be a valid port number.`);
  process.exit(1);
}

module.exports = {
  port,
  mongodbUri: process.env.MONGODB_URI.trim(),
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN.trim(),
  adminEmail: process.env.ADMIN_EMAIL.trim().toLowerCase(),
  adminPassword: process.env.ADMIN_PASSWORD,
};
