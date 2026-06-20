export function notFound(req, res, next) {
  res.status(404);
  next(new Error(`Not found: ${req.method} ${req.originalUrl}`));
}

// Centralised error handler. Express routes errors here via next(err).
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  // If a controller set a status before throwing, honour it; else 500.
  let status = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;

  // Mongoose duplicate-key (e.g. email already taken).
  if (err.code === 11000) {
    status = 409;
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    err.message = `${field} already in use`;
  }

  // Mongoose validation errors.
  if (err.name === 'ValidationError') {
    status = 400;
  }

  res.status(status).json({
    message: err.message || 'Server error',
    ...(process.env.NODE_ENV === 'production' ? {} : { stack: err.stack }),
  });
}
