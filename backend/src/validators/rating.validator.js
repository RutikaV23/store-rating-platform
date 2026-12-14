const { param } = require('express-validator');
const { ratingRule } = require('./rules');

const upsertRatingValidator = [
  param('storeId').isInt({ min: 1 }).withMessage('storeId must be a positive integer.').toInt(),
  ratingRule('value'),
];

module.exports = { upsertRatingValidator };
