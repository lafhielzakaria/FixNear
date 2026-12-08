import { badRequest } from '../errors/httpErrors.js';

export function validateLogin(req, res, next) {
  const email = String(req.body.email || '').trim();
  const password = String(req.body.password || '');

  if (!email) throw badRequest('Email is required', { field: 'email' });
  if (!password) throw badRequest('Password is required', { field: 'password' });
  next();
}

export function validateRegister(req, res, next) {
  const name = String(req.body.name || '').trim();
  const email = String(req.body.email || '').trim();
  const password = String(req.body.password || '');
  const role = req.body.role;

  const details = [];
  if (!name) details.push({ field: 'name', message: 'Name is required' });
  if (!email) details.push({ field: 'email', message: 'Email is required' });
  if (password.length < 6) details.push({ field: 'password', message: 'Minimum 6 characters' });
  if (role && !['client', 'technician'].includes(role)) {
    details.push({ field: 'role', message: 'Invalid role' });
  }

  if (details.length) throw badRequest('Invalid registration data', details);
  next();
}
