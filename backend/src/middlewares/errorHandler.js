const { Prisma } = require('@prisma/client');
const ApiError = require('../utils/ApiError');
const { nodeEnv } = require('../config/env');

function notFound(req, res, next) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

function errorHandler(err, req, res, next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';
  let errors = err.errors;

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      statusCode = 409;
      const fields = err.meta?.target || [];
      message = 'A record with this value already exists';
      errors = Array.isArray(fields)
        ? fields.map((field) => ({ field, msg: `${field} already exists` }))
        : undefined;
    } else if (err.code === 'P2025') {
      statusCode = 404;
      message = 'Requested record not found';
    } else if (err.code === 'P2003') {
      statusCode = 400;
      message = 'Invalid related record reference';
    }
  }

  if (err instanceof Prisma.PrismaClientValidationError) {
    statusCode = 400;
    message = 'Invalid data provided';
  }

  if (statusCode >= 500 && nodeEnv !== 'test') {
    console.error(err);
  }

  const payload = { message };
  if (errors) payload.errors = errors;
  if (nodeEnv === 'development' && statusCode >= 500) {
    payload.stack = err.stack;
  }

  res.status(statusCode).json(payload);
}

module.exports = { notFound, errorHandler };
