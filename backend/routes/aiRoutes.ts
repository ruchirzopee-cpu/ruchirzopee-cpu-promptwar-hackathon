import { Router } from 'express';
import {
  handleChat,
  handleEligibilityHelp,
  handleExplainScheme,
  handleSimplifyDocument,
  handleTranslate,
} from '../controllers/aiController.ts';
import { aiRateLimiter } from '../middleware/security.ts';

const router = Router();

router.use(aiRateLimiter);

router.post('/chat', handleChat);
router.post('/explain-scheme', handleExplainScheme);
router.post('/translate', handleTranslate);
router.post('/simplify-document', handleSimplifyDocument);
router.post('/eligibility-help', handleEligibilityHelp);

export default router;
