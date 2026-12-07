import type { Request, Response } from 'express';
import {
  containsSensitiveIdentifier,
  isPlainObject,
  isValidPublicHttpUrl,
  isValidSlug,
  sanitizeText,
  validateLanguage,
} from '../middleware/security.ts';
import {
  chatWithAssistant,
  explainSchemeInLanguage,
  getEligibilityGuidance,
  simplifyUserDocument,
  translateContent,
} from '../services/aiService.ts';
import { getSchemeBySlug } from '../services/schemeService.ts';

function formatAiError(err: unknown): { status: number; message: string } {
  const msg = err instanceof Error ? err.message : String(err);
  const name = err instanceof Error ? err.name : '';
  if (msg.includes('not configured on the server')) {
    return {
      status: 503,
      message:
        'The AI service key is not configured on the server. Please add GEMINI_API_KEY in your deployment environment variables.',
    };
  }
  if (msg.includes('API_KEY_INVALID') || msg.includes('PERMISSION_DENIED')) {
    return {
      status: 502,
      message: 'The AI service key is missing or invalid. Please check your Gemini API key in Settings > Secrets.',
    };
  }
  if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429')) {
    return {
      status: 429,
      message: 'The AI service is currently busy. Please wait a moment and try again.',
    };
  }
  if (
    name === 'TimeoutError' ||
    name === 'AbortError' ||
    msg.includes('timed out') ||
    msg.includes('aborted')
  ) {
    return {
      status: 504,
      message: 'The AI service took too long to respond. Please try again shortly.',
    };
  }
  if (msg.includes('503') || msg.includes('UNAVAILABLE')) {
    return {
      status: 503,
      message: 'The AI service is temporarily unavailable. Please try again shortly.',
    };
  }
  return {
    status: 500,
    message: 'Unable to process AI request right now. Please try again shortly.',
  };
}

export async function handleChat(req: Request, res: Response) {
  try {
    if (!isPlainObject(req.body)) {
      return res.status(400).json({ error: 'Invalid request payload.' });
    }
    const question = sanitizeText(req.body.question, 1200);
    const language = validateLanguage(req.body.language);
    if (!question) {
      return res.status(400).json({ error: 'Please enter a question about government schemes.' });
    }
    if (containsSensitiveIdentifier(question)) {
      return res.status(400).json({
        error: 'For your privacy, please do not enter Aadhaar, PAN, or bank account numbers.',
      });
    }

    const rawHistory = Array.isArray(req.body?.history) ? req.body.history : [];
    const history = rawHistory
      .slice(-6)
      .filter(
        (item: unknown): item is { role: 'user' | 'assistant'; text: string } =>
          Boolean(item && typeof item === 'object')
      )
      .map((item: { role: 'user' | 'assistant'; text: string }) => ({
        role: (item.role === 'assistant' ? 'assistant' : 'user') as 'user' | 'assistant',
        text: sanitizeText(item.text, 800),
      }))
      .filter(
        (item: { role: 'user' | 'assistant'; text: string }) =>
          item.text.length > 0 && !containsSensitiveIdentifier(item.text)
      );

    const result = await chatWithAssistant({ question, language, history });
    return res.json(result);
  } catch (err) {
    console.error('AI chat error:', err);
    const formatted = formatAiError(err);
    return res.status(formatted.status).json({ error: formatted.message });
  }
}

export async function handleExplainScheme(req: Request, res: Response) {
  try {
    if (!isPlainObject(req.body)) {
      return res.status(400).json({ error: 'Invalid request payload.' });
    }
    const slug = sanitizeText(req.body.slug, 120);
    const language = validateLanguage(req.body.language);
    if (!slug || !isValidSlug(slug)) {
      return res.status(400).json({ error: 'Valid scheme slug is required.' });
    }
    const scheme = await getSchemeBySlug(slug);
    if (!scheme) {
      return res.status(404).json({ error: 'Verified scheme record not found.' });
    }
    if (scheme.verification_status !== 'verified') {
      return res.status(400).json({
        error: 'This record is currently unverified and cannot be summarized by the assistant.',
      });
    }
    const result = await explainSchemeInLanguage({ scheme, language });
    return res.json(result);
  } catch (err) {
    console.error('AI explain-scheme error:', err);
    const formatted = formatAiError(err);
    return res.status(formatted.status).json({ error: formatted.message });
  }
}

export async function handleTranslate(req: Request, res: Response) {
  try {
    if (!isPlainObject(req.body)) {
      return res.status(400).json({ error: 'Invalid request payload.' });
    }
    const title = sanitizeText(req.body.title, 200);
    const content = sanitizeText(req.body.content, 4000);
    const targetLanguage = validateLanguage(req.body.language);
    const officialUrls = Array.isArray(req.body.officialUrls)
      ? req.body.officialUrls
          .slice(0, 5)
          .map((u: unknown) => sanitizeText(u, 300))
          .filter((u: string) => isValidPublicHttpUrl(u))
      : [];

    if (!content) {
      return res.status(400).json({ error: 'Content to translate is required.' });
    }

    const result = await translateContent({
      title: title || 'Government Scheme Information',
      content,
      targetLanguage,
      officialUrls,
    });
    return res.json(result);
  } catch (err) {
    console.error('AI translate error:', err);
    const formatted = formatAiError(err);
    return res.status(formatted.status).json({ error: formatted.message });
  }
}

export async function handleSimplifyDocument(req: Request, res: Response) {
  try {
    if (!isPlainObject(req.body)) {
      return res.status(400).json({ error: 'Invalid request payload.' });
    }
    const rawText = typeof req.body.documentText === 'string' ? req.body.documentText.trim() : '';
    if (rawText.length > 8000) {
      return res.status(413).json({
        error: 'Document text exceeds the 8,000-character safety limit. Please paste one section or notice at a time.',
      });
    }

    const documentText = sanitizeText(rawText, 8000);
    const language = validateLanguage(req.body.language);

    if (!documentText || documentText.length < 30) {
      return res.status(400).json({
        error: 'Please paste at least a short paragraph of the government notice or scheme circular.',
      });
    }
    if (containsSensitiveIdentifier(documentText)) {
      return res.status(400).json({
        error: 'Please remove sensitive personal identifiers (Aadhaar, PAN, or bank account numbers) before simplifying.',
      });
    }

    const result = await simplifyUserDocument({ documentText, language });
    return res.json(result);
  } catch (err) {
    console.error('AI simplify-document error:', err);
    const formatted = formatAiError(err);
    return res.status(formatted.status).json({ error: formatted.message });
  }
}

export async function handleEligibilityHelp(req: Request, res: Response) {
  try {
    if (!isPlainObject(req.body)) {
      return res.status(400).json({ error: 'Invalid request payload.' });
    }
    const ageGroup = sanitizeText(req.body.ageGroup, 40);
    const state = sanitizeText(req.body.state, 60);
    const occupation = sanitizeText(req.body.occupation, 80);
    const studentStatus = sanitizeText(req.body.studentStatus, 60);
    const incomeRange = sanitizeText(req.body.incomeRange, 60);
    const beneficiaryCategory = sanitizeText(req.body.beneficiaryCategory, 60);
    const language = validateLanguage(req.body.language);

    if (!ageGroup || !state || !occupation || !studentStatus || !incomeRange) {
      return res.status(400).json({
        error: 'Please complete all required non-sensitive eligibility questions.',
      });
    }

    const joined = [ageGroup, state, occupation, studentStatus, incomeRange, beneficiaryCategory].join(' ');
    if (containsSensitiveIdentifier(joined)) {
      return res.status(400).json({
        error: 'Do not enter Aadhaar, PAN, or bank account numbers.',
      });
    }

    const result = await getEligibilityGuidance({
      ageGroup,
      state,
      occupation,
      studentStatus,
      incomeRange,
      beneficiaryCategory,
      language,
    });
    return res.json(result);
  } catch (err) {
    console.error('AI eligibility-help error:', err);
    const formatted = formatAiError(err);
    return res.status(formatted.status).json({ error: formatted.message });
  }
}
