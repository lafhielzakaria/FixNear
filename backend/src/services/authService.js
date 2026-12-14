import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { authRepository } from '../repositories/authRepository.js';

function publicUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    location: user.location || null
  };
}

function createToken(user) {
  const publicData = publicUser(user);
  return jwt.sign(
    { sub: publicData.id, name: publicData.name, email: publicData.email, role: publicData.role },
    process.env.JWT_SECRET,
    { expiresIn: '8h', issuer: 'fixnear-api', audience: 'fixnear-app' }
  );
}

export async function authenticate(email, password) {
  const normalizedEmail = email.trim().toLowerCase();
  const user = await authRepository.findByEmail(normalizedEmail);

  if (!user || !(await bcrypt.compare(password, user.password))) return null;

  return { token: createToken(user), user: publicUser(user) };
}

export async function register({ name, email, password, role }) {
  const normalizedEmail = email.trim().toLowerCase();
  const existingUser = await authRepository.findByEmail(normalizedEmail);

  if (existingUser) {
    const error = new Error('This email is already registered');
    error.status = 409;
    throw error;
  }

  const user = await authRepository.create({
    name: name.trim(),
    email: normalizedEmail,
    password: await bcrypt.hash(password, 10),
    role: role === 'technician' ? 'technician' : 'client'
  });

  return { token: createToken(user), user: publicUser(user) };
}

export async function updateTechnicianLocation(userId, location) {
  const user = await authRepository.update(userId, { location });
  if (!user) return null;

  return publicUser(user);
}
