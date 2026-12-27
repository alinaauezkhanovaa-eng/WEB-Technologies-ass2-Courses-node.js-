const HttpError = require('../errors/HttpError');

function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  if (err instanceof HttpError) {
    const error = { status: err.status, message: err.message };
    if (err.details) error.details = err.details;
    return res.status(err.status).set(err.headers).json({ error });
  }

  if (err.type === 'entity.parse.failed') {
    return res
      .status(400)
      .json({ error: { status: 400, message: 'Invalid JSON in request body' } });
  }

  console.error(err);
  res.status(500).json({
    error: { status: 500, message: 'Internal server error', requestId: req.id },
  });
}

module.exports = errorHandler;
