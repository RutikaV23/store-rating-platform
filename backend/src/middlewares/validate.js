const { validationResult } = require('express-validator');

function validate(req, res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) return next();

  const errors = result.array({ onlyFirstError: true }).map((err) => ({
    field: err.path,
    msg: err.msg,
  }));

  return res.status(400).json({ message: 'Validation failed', errors });
}

module.exports = validate;
