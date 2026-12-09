export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    code: 'NOT_FOUND',
    message: `Route not found: ${req.method} ${req.originalUrl}`
  });
}

export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  if (err.name === 'ValidationError') {
    const details = Object.values(err.errors).map(error => ({
      field: error.path,
      message: error.message
    }));

    return res.status(400).json({
      success: false,
      code: 'VALIDATION_ERROR',
      message: 'Invalid user data',
      details
    });
  }

  if (err.code === 11000) {
    return res.status(409).json({
      success: false,
      code: 'CONFLICT',
      message: 'This email is already registered'
    });
  }

  const status = err.status || 500;
  const response = {
    success: false,
    code: err.code || (status === 500 ? 'INTERNAL_SERVER_ERROR' : 'HTTP_ERROR'),
    message: status === 500 ? 'Internal server error' : err.message
  };

  if (err.details) response.details = err.details;
  if (status === 500) console.error(err);
  res.status(status).json(response);
}
