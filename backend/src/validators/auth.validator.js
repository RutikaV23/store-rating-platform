const { body } = require('express-validator');
const { nameRule, emailRule, addressRule, passwordRule } = require('./rules');

const registerValidator = [nameRule(), emailRule(), addressRule(), passwordRule()];

const loginValidator = [
  body('email').trim().isEmail().withMessage('Must be a valid email address.').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required.'),
];

const updatePasswordValidator = [
  body('currentPassword').notEmpty().withMessage('Current password is required.'),
  passwordRule('newPassword'),
];

module.exports = { registerValidator, loginValidator, updatePasswordValidator };
