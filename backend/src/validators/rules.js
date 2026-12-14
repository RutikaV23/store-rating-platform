const { body } = require('express-validator');

const nameRule = (field = 'name') =>
  body(field)
    .trim()
    .isLength({ min: 20, max: 60 })
    .withMessage('Name must be between 20 and 60 characters.');

const userNameRule = (field = 'name') =>
  body(field)
    .trim()
    .notEmpty()
    .withMessage('Name is required.')
    .matches(/^[A-Za-z ]+$/)
    .withMessage('Name can contain only letters and spaces.')
    .isLength({ max: 60 })
    .withMessage('Name must be at most 60 characters.');

const emailRule = (field = 'email') =>
  body(field)
    .trim()
    .isEmail()
    .withMessage('Must be a valid email address.')
    .normalizeEmail();

const addressRule = (field = 'address') =>
  body(field)
    .trim()
    .isLength({ min: 1, max: 400 })
    .withMessage('Address is required and must be at most 400 characters.');

const passwordRule = (field = 'password') =>
  body(field)
    .isLength({ min: 8, max: 16 })
    .withMessage('Password must be 8-16 characters.')
    .matches(/[A-Z]/)
    .withMessage('Password must contain at least one uppercase letter.')
    .matches(/[^A-Za-z0-9]/)
    .withMessage('Password must contain at least one special character.');

const ratingRule = (field = 'value') =>
  body(field)
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be an integer between 1 and 5.')
    .toInt();

module.exports = { nameRule, userNameRule, emailRule, addressRule, passwordRule, ratingRule };
