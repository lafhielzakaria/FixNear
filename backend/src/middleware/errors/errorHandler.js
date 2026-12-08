export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    code: 'NOT_FOUND',
    message: `Route not found: ${req.method} ${req.originalUrl}`
  });
}

export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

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
