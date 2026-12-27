const HttpError = require('../errors/HttpError');

function methodNotAllowed(allowedMethods) {
  return (req, res, next) => {
    next(new HttpError(405, 'Method not allowed', undefined, { Allow: allowedMethods }));
  };
}

module.exports = methodNotAllowed;
