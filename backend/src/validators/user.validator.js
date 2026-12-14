const { body } = require('express-validator');
const { nameRule, emailRule, addressRule, passwordRule } = require('./rules');

const createUserValidator = [
  nameRule(),
  emailRule(),
  addressRule(),
  passwordRule(),
  body('role')
    .isIn(['SYSTEM_ADMIN', 'NORMAL_USER', 'STORE_OWNER'])
    .withMessage('Role must be SYSTEM_ADMIN, NORMAL_USER, or STORE_OWNER.'),
];

module.exports = { createUserValidator };
