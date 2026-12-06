import type { Request, Response } from 'express';
import { sanitizeText } from '../middleware/security.ts';
import { getSchemeBySlug, listSchemes } from '../services/schemeService.ts';

export async function handleListSchemes(req: Request, res: Response) {
  try {
    const search = sanitizeText(req.query.search, 160);
    const category = sanitizeText(req.query.category, 60);
    const governmentLevel = sanitizeText(req.query.governmentLevel, 30);
    const state = sanitizeText(req.query.state, 60);

    const schemes = await listSchemes({
      search,
      category,
      governmentLevel,
      state,
    });

    res.json({
      count: schemes.length,
      schemes,
    });
  } catch (err) {
    console.error('Failed to list schemes:', err);
    res.status(500).json({ error: 'Unable to load schemes at this moment.' });
  }
}

export async function handleGetSchemeBySlug(req: Request, res: Response) {
  try {
    const slug = sanitizeText(req.params.slug, 120);
    if (!slug) {
      return res.status(400).json({ error: 'Scheme identifier is required.' });
    }
    const scheme = await getSchemeBySlug(slug);
    if (!scheme) {
      return res.status(404).json({ error: 'Scheme not found.' });
    }
    return res.json({ scheme });
  } catch (err) {
    console.error('Failed to load scheme:', err);
    return res.status(500).json({ error: 'Unable to load scheme details.' });
  }
}
