import { badRequest } from '../errors/httpErrors.js';

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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
  if (name.length > 0 && name.length < 2) details.push({ field: 'name', message: 'Name must contain at least 2 characters' });
  if (name.length > 100) details.push({ field: 'name', message: 'Name cannot exceed 100 characters' });
  if (!email) details.push({ field: 'email', message: 'Email is required' });
  if (email && !emailRegex.test(email)) details.push({ field: 'email', message: 'Invalid email address' });
  if (email.length > 254) details.push({ field: 'email', message: 'Email cannot exceed 254 characters' });
  if (!password) details.push({ field: 'password', message: 'Password is required' });
  if (password.length > 0 && password.length < 7) details.push({ field: 'password', message: 'Password must contain at least 7 characters' });
  if (!role) details.push({ field: 'role', message: 'Role is required' });
  if (role && !['client', 'technician'].includes(role)) {
    details.push({ field: 'role', message: 'Role must be client or technician' });
  }

  if (details.length) throw badRequest('Invalid registration data', details);
  next();
}
