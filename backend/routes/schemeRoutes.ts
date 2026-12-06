import { Router } from 'express';
import {
  handleEligibilityCheck,
  handleGetSchemeBySlug,
  handleListSchemes,
} from '../controllers/schemeController.ts';

const router = Router();

router.get('/', handleListSchemes);
router.post('/eligibility-check', handleEligibilityCheck);
router.get('/:slug', handleGetSchemeBySlug);

export default router;
