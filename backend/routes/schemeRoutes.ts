import { Router } from 'express';
import {
  handleGetSchemeBySlug,
  handleListSchemes,
} from '../controllers/schemeController.ts';

const router = Router();

router.get('/', handleListSchemes);
router.get('/:slug', handleGetSchemeBySlug);

export default router;
