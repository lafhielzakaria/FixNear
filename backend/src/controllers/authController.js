import {
  authenticate,
  register,
  updateTechnicianLocation
} from '../services/authService.js';
import {
  badRequest,
  unauthorized,
  conflict,
  notFound
} from '../middleware/errors/httpErrors.js';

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

export async function updateLocation(req, res) {
  const { location } = req.body;
  const coordinates = location?.coordinates;

  if (
    location?.type !== 'Point'
    || !Array.isArray(coordinates)
    || coordinates.length !== 2
  ) {
    throw badRequest('Location must be a GeoJSON Point');
  }

  const [longitude, latitude] = coordinates;
  if (
    !Number.isFinite(longitude)
    || !Number.isFinite(latitude)
    || longitude < -180
    || longitude > 180
    || latitude < -90
    || latitude > 90
  ) {
    throw badRequest('Location coordinates are invalid');
  }

  const user = await updateTechnicianLocation(req.user.id, location);
  if (!user) throw notFound('Technician not found');

  res.json({ success: true, user });
}

export function getMe(req, res) {
  res.json({ success: true, user: req.user });
}

export function logout(req, res) {
  res.json({ success: true, message: 'Logged out successfully' });
}
