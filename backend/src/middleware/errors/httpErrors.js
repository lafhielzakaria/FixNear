export class HttpError extends Error {
  constructor(status, message, code = 'HTTP_ERROR', details) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export const badRequest = (message, details) => new HttpError(400, message, 'BAD_REQUEST', details);
export const unauthorized = (message = 'Authentication required') => new HttpError(401, message, 'UNAUTHORIZED');
export const forbidden = (message = 'Access denied') => new HttpError(403, message, 'FORBIDDEN');
export const notFound = (message = 'Resource not found') => new HttpError(404, message, 'NOT_FOUND');
export const conflict = (message) => new HttpError(409, message, 'CONFLICT');
