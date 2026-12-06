import { Router } from 'express';
import {
  handleEligibilityCheck,
  handleGetSchemeBySlug,
  handleGetSchemeStats,
  handleListSchemes,
} from '../controllers/schemeController.ts';

const router = Router();

router.get('/', handleListSchemes);
router.get('/stats', handleGetSchemeStats);
router.post('/eligibility-check', handleEligibilityCheck);
router.get('/:slug', handleGetSchemeBySlug);

export default router;
