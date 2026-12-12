import { Router } from 'express';
import { auth } from '../middleware/router/auth.js';
import { asyncHandler } from '../middleware/router/asyncHandler.js';
import {
  getInterventions,
  getIntervention,
  getInterventionHistory,
  createIntervention,
  updateIntervention,
  assignTechnician,
  updateInterventionStatus,
  deleteIntervention
} from '../controllers/interventionController.js';

const router = Router();

router.get('/', auth(['client', 'technician']), asyncHandler(getInterventions));
router.get('/:id/history', auth(['client', 'technician']), asyncHandler(getInterventionHistory));
router.get('/:id', auth(['client', 'technician']), asyncHandler(getIntervention));
router.post('/', auth(['client']), asyncHandler(createIntervention));
router.patch('/:id', auth(['client']), asyncHandler(updateIntervention));
router.patch('/:id/assign', auth(['technician']), asyncHandler(assignTechnician));
router.patch('/:id/status', auth(['technician']), asyncHandler(updateInterventionStatus));
router.delete('/:id', auth(['client']), asyncHandler(deleteIntervention));

export default router;
