const ApiError = require('../utils/ApiError');

function errorHandler(err, _req, res, _next) {
  let status = 500;
  let message = 'Internal server error';
  let details = [];

  if (err instanceof ApiError) {
    status = err.status;
    message = err.message;
    details = Array.isArray(err.details) ? err.details : [];
  } else if (err.type === 'entity.parse.failed' || (err instanceof SyntaxError && err.status === 400 && 'body' in err)) {
    status = 400;
    message = 'Malformed JSON payload';
  } else if (err.name === 'ValidationError' && err.errors) {
    status = 400;
    message = 'Validation failed';
    details = Object.values(err.errors).map((e) => e.message);
  } else if (err.name === 'CastError') {
    status = 400;
    message = 'Invalid ID format';
    details = err.path ? [`Invalid value for ${err.path}`] : [];
  } else if (err.code === 11000) {
    status = 409;
    const fields = err.keyValue ? Object.keys(err.keyValue) : [];
    if (fields.includes('email')) {
      message = 'Email is already registered';
    } else {
      message = 'Duplicate value conflict';
    }
    details = fields.map((f) => `${f} already exists`);
  }

  if (status >= 500) {
    console.error(err);
    message = 'Internal server error';
    details = [];
  }

  res.status(status).json({
    success: false,
    error: {
      status,
      message,
      details,
    },
  });
}

module.exports = errorHandler;
