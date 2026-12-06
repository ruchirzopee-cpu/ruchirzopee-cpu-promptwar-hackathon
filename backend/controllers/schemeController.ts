import type { Request, Response } from 'express';
import {
  containsSensitiveIdentifier,
  isPlainObject,
  isValidSlug,
  sanitizeText,
} from '../middleware/security.ts';
import {
  evaluateVerifiedSchemesForProfile,
  getDirectoryStats,
  getSchemeBySlug,
  listSchemesWithMetadata,
} from '../services/schemeService.ts';

export async function handleGetSchemeStats(_req: Request, res: Response) {
  try {
    const stats = await getDirectoryStats();
    res.setHeader('Cache-Control', 'public, max-age=60');
    return res.json(stats);
  } catch (err) {
    console.error('Failed to compute scheme statistics:', err);
    return res.status(500).json({ error: 'Unable to load scheme statistics right now.' });
  }
}

export async function handleListSchemes(req: Request, res: Response) {
  try {
    const search = sanitizeText(req.query.search, 160);
    const category = sanitizeText(req.query.category, 80);
    const governmentLevel = sanitizeText(req.query.governmentLevel, 30);
    const state = sanitizeText(req.query.state, 60);
    const targetAudience = sanitizeText(req.query.targetAudience, 60);
    const status = sanitizeText(req.query.status, 30);
    const sort = sanitizeText(req.query.sort, 30);

    const { schemes: allFiltered, stats } = await listSchemesWithMetadata({
      search,
      category,
      governmentLevel,
      state,
      targetAudience,
      status,
      sort,
    });

    const rawPage = Number(req.query.page);
    const rawLimit = Number(req.query.limit);
    const hasPagination =
      (Number.isFinite(rawPage) && rawPage >= 1) ||
      (Number.isFinite(rawLimit) && rawLimit >= 1);

    res.setHeader('Cache-Control', 'public, max-age=60');

    if (hasPagination) {
      const limit =
        Number.isFinite(rawLimit) && rawLimit >= 1
          ? Math.min(Math.floor(rawLimit), 50)
          : 12;
      const page =
        Number.isFinite(rawPage) && rawPage >= 1
          ? Math.min(Math.floor(rawPage), 1000)
          : 1;
      const total = allFiltered.length;
      const totalPages = Math.max(1, Math.ceil(total / limit));
      const start = (page - 1) * limit;
      const paged = allFiltered.slice(start, start + limit);

      return res.json({
        count: paged.length,
        total,
        page,
        limit,
        totalPages,
        hasMore: start + paged.length < total,
        totalDirectorySchemes: stats.totalSchemes,
        totalActiveSchemes: stats.totalActiveSchemes,
        totalDiscontinuedSchemes: stats.totalDiscontinuedSchemes,
        categoryCounts: stats.categoryCounts,
        schemes: paged,
      });
    }

    return res.json({
      count: allFiltered.length,
      total: allFiltered.length,
      page: 1,
      limit: allFiltered.length,
      totalPages: 1,
      hasMore: false,
      totalDirectorySchemes: stats.totalSchemes,
      totalActiveSchemes: stats.totalActiveSchemes,
      totalDiscontinuedSchemes: stats.totalDiscontinuedSchemes,
      categoryCounts: stats.categoryCounts,
      schemes: allFiltered,
    });
  } catch (err) {
    console.error('Failed to list schemes:', err);
    return res.status(500).json({ error: 'Unable to load schemes at this moment.' });
  }
}

export async function handleEligibilityCheck(req: Request, res: Response) {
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

    if (!ageGroup || !state || !occupation || !studentStatus || !incomeRange) {
      return res.status(400).json({
        error: 'Please complete all required non-sensitive eligibility questions.',
      });
    }

    const combined = [
      ageGroup,
      state,
      occupation,
      studentStatus,
      incomeRange,
      beneficiaryCategory,
    ].join(' ');
    if (containsSensitiveIdentifier(combined)) {
      return res.status(400).json({
        error: 'For your privacy, do not submit Aadhaar, PAN, or bank account numbers.',
      });
    }

    const evaluation = await evaluateVerifiedSchemesForProfile({
      ageGroup,
      state,
      occupation,
      studentStatus,
      incomeRange,
      beneficiaryCategory,
      language: 'English',
    });

    return res.json({
      matched: evaluation.matched,
      notMatched: evaluation.notMatched,
      totalEvaluated: evaluation.totalEvaluated,
      disclaimer:
        'This comparison uses transparent rule-based matching against active, verified scheme records. Missing or unverified criteria are labelled Unknown. SchemeSaathi never guarantees eligibility; final eligibility is determined solely by the concerned government authority.',
    });
  } catch (err) {
    console.error('Rule-based eligibility check error:', err);
    return res.status(500).json({ error: 'Unable to evaluate eligibility rules right now.' });
  }
}

export async function handleGetSchemeBySlug(req: Request, res: Response) {
  try {
    const slug = sanitizeText(req.params.slug, 120);
    if (!slug || !isValidSlug(slug)) {
      return res.status(400).json({ error: 'Valid scheme identifier is required.' });
    }
    const scheme = await getSchemeBySlug(slug);
    if (!scheme) {
      return res.status(404).json({ error: 'Scheme not found.' });
    }
    res.setHeader('Cache-Control', 'public, max-age=60');
    return res.json({ scheme });
  } catch (err) {
    console.error('Failed to load scheme:', err);
    return res.status(500).json({ error: 'Unable to load scheme details.' });
  }
}
