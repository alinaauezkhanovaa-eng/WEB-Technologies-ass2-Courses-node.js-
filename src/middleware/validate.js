const HttpError = require('../errors/HttpError');

function validateBody(validateFn, options) {
  return (req, res, next) => {
    const body = req.body;

    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return next(new HttpError(400, 'Request body must be a JSON object'));
    }

    const { errors, data } = validateFn(body, options);
    if (errors.length > 0) {
      return next(new HttpError(400, 'Validation failed', errors));
    }

    req.body = data;
    next();
  };
}

module.exports = { validateBody };
