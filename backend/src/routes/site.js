import { Router } from 'express';
import { auth } from '../middleware/router/auth.js';
import { asyncHandler } from '../middleware/router/asyncHandler.js';
import {
  getClientSites,
  getClientSite,
  createSite,
  updateSite,
  deleteSite
} from '../controllers/siteController.js';

const router = Router();

router.get('/', auth(['client']), asyncHandler(getClientSites));
router.get('/:id', auth(['client']), asyncHandler(getClientSite));
router.post('/', auth(['client']), asyncHandler(createSite));
router.patch('/:id', auth(['client']), asyncHandler(updateSite));
router.delete('/:id', auth(['client']), asyncHandler(deleteSite));

export default router;
