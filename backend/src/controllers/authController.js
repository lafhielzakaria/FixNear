import { authenticate, register } from '../services/authService.js';
import { unauthorized, conflict } from '../middleware/errors/httpErrors.js';

export async function login(req, res) {
  const session = await authenticate(req.body.email.trim(), req.body.password);
  if (!session) throw unauthorized('Incorrect email or password');
  res.json({ success: true, ...session });
}

export async function registerUser(req, res) {
  try {
    const session = await register(req.body);
    res.status(201).json({ success: true, ...session });
  } catch (error) {
    if (error.status === 409) throw conflict(error.message);
    throw error;
  }
}

export function getMe(req, res) {
  res.json({ success: true, user: req.user });
}

export function logout(req, res) {
  res.json({ success: true, message: 'Logged out successfully' });
}