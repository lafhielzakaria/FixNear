import { Router } from 'express';
import { auth } from '../middleware/router/auth.js';
import { asyncHandler } from '../middleware/router/asyncHandler.js';
import { getSectors } from '../controllers/sectorController.js';

const router = Router();

router.get('/', auth(['client', 'technician']), asyncHandler(getSectors));

export default router;
