const { body } = require('express-validator');
const { nameRule, emailRule, addressRule } = require('./rules');

const createStoreValidator = [
  nameRule(),
  emailRule(),
  addressRule(),
  body('ownerId')
    .optional({ nullable: true })
    .isInt({ min: 1 })
    .withMessage('ownerId must be a positive integer.')
    .toInt(),
];

module.exports = { createStoreValidator };
