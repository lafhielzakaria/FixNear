import jwt from 'jsonwebtoken';
import { unauthorized, forbidden } from '../errors/httpErrors.js';

export function auth(requiredRole) {
  return (req, res, next) => {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;

    if (!token) throw unauthorized('Authentication required');

    try {
      const payload = jwt.verify(token, process.env.JWT_SECRET, {
        issuer: 'fixnear-api',
        audience: 'fixnear-app'
      });

      if (requiredRole && payload.role !== requiredRole) throw forbidden();

      req.user = {
        id: payload.sub,
        name: payload.name,
        email: payload.email,
        role: payload.role
      };
      next();
    } catch (error) {
      if (error.status) throw error;
      throw unauthorized('Invalid or expired session');
    }
  };
}
