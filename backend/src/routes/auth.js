import { Router } from 'express';
import { auth } from '../middleware/router/auth.js';
import { validateLogin, validateRegister } from '../middleware/router/validateAuth.js';
import { asyncHandler } from '../middleware/router/asyncHandler.js';
import {
  login,
  registerUser,
  updateLocation,
  getMe,
  logout
} from '../controllers/authController.js';

const router = Router();

router.post('/register', validateRegister, asyncHandler(registerUser));
router.post('/login', validateLogin, asyncHandler(login));
router.patch('/location', auth(['technician']), asyncHandler(updateLocation));
router.post('/logout', auth(['client', 'technician']), logout);
router.get('/me', auth(['client', 'technician']), getMe);

export default router;
