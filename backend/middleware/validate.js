const { validationResult } = require('express-validator');
const ApiError = require('../utils/apiError');

// Runs after express-validator chains; throws a formatted ApiError on failure
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const message = errors
      .array()
      .map((e) => e.msg)
      .join(', ');
    throw new ApiError(400, message);
  }
  next();
};

module.exports = validate;
