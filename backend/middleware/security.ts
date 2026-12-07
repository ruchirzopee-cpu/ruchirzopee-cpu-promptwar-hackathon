import cors from 'cors';
import rateLimit from 'express-rate-limit';
import type { NextFunction, Request, Response } from 'express';
import { env } from '../config/env.ts';

export const SUPPORTED_LANGUAGES = [
  'English',
  'Assamese',
  'Bengali',
  'Bodo',
  'Dogri',
  'Gujarati',
  'Hindi',
  'Kannada',
  'Kashmiri',
  'Konkani',
  'Maithili',
  'Malayalam',
  'Manipuri',
  'Marathi',
  'Nepali',
  'Odia',
  'Punjabi',
  'Sanskrit',
  'Santali',
  'Sindhi',
  'Tamil',
  'Telugu',
  'Urdu',
] as const;

export function createCorsMiddleware() {
  return cors((req, callback) => {
    const rawOrigin = req.headers.origin;
    const origin = Array.isArray(rawOrigin) ? rawOrigin[0] : rawOrigin;
    // Allow same-origin / server-side requests without Origin header
    if (!origin) {
      return callback(null, {
        origin: true,
        methods: ['GET', 'POST', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'X-Requested-With'],
        maxAge: 600,
      });
    }

    const rawForwardedHost = req.headers['x-forwarded-host'] || req.headers.host || '';
    const forwardedHost = (Array.isArray(rawForwardedHost) ? rawForwardedHost[0] : rawForwardedHost)
      .split(',')[0]
      .trim();
    const rawForwardedProto = req.headers['x-forwarded-proto'] || 'https';
    const forwardedProto = (
      Array.isArray(rawForwardedProto) ? rawForwardedProto[0] : rawForwardedProto
    )
      .split(',')[0]
      .trim();

    const sameOriginCandidates = new Set<string>();
    if (forwardedHost) {
      sameOriginCandidates.add(`${forwardedProto}://${forwardedHost}`);
      sameOriginCandidates.add(`https://${forwardedHost}`);
      sameOriginCandidates.add(`http://${forwardedHost}`);
    }

    const allowedDefaults = [
      'http://localhost:3000',
      'http://127.0.0.1:3000',
      'http://localhost:5173',
      'http://127.0.0.1:5173',
    ];
    if (env.appUrl) {
      try {
        allowedDefaults.push(new URL(env.appUrl).origin);
      } catch {
        // ignore malformed env URL
      }
    }
    for (const vercelHost of [
      process.env.VERCEL_URL,
      process.env.VERCEL_BRANCH_URL,
      process.env.VERCEL_PROJECT_PRODUCTION_URL,
    ]) {
      if (vercelHost && typeof vercelHost === 'string') {
        const normalized = vercelHost.replace(/^https?:\/\//i, '').trim();
        if (normalized) {
          allowedDefaults.push(`https://${normalized}`);
        }
      }
    }
    const allAllowed = new Set([...allowedDefaults, ...env.allowedOrigins]);

    if (
      sameOriginCandidates.has(origin) ||
      allAllowed.has(origin) ||
      (env.nodeEnv !== 'production' &&
        /^https:\/\/[a-zA-Z0-9-]+\.[a-zA-Z0-9.-]*run\.app$/.test(origin))
    ) {
      return callback(null, {
        origin: true,
        methods: ['GET', 'POST', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'X-Requested-With'],
        maxAge: 600,
      });
    }

    return callback(new Error('Origin not allowed by CORS policy'));
  });
}

export const apiRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Too many requests. Please wait a minute before trying again.',
  },
});

export const aiRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'AI request limit reached. Please wait a minute before sending another request.',
  },
});

export function securityHeaders(_req: Request, res: Response, next: NextFunction) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('X-DNS-Prefetch-Control', 'off');
  res.setHeader('X-Permitted-Cross-Domain-Policies', 'none');
  if (env.nodeEnv === 'production') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  next();
}

export function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === 'object' && !Array.isArray(value));
}

export function isValidSlug(slug: string): boolean {
  return /^[a-z0-9-]{2,120}$/i.test(slug);
}

export function isValidHttpUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function isValidPublicHttpUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return false;
    }
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '::1' ||
      host === '0.0.0.0' ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      host.startsWith('169.254.') ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(host) ||
      host.endsWith('.local') ||
      host.endsWith('.internal')
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function isValidOfficialGovUrl(rawUrl: string): boolean {
  if (!isValidPublicHttpUrl(rawUrl)) return false;
  try {
    const host = new URL(rawUrl.trim()).hostname.toLowerCase();
    return (
      host.endsWith('.gov.in') ||
      host.endsWith('.nic.in') ||
      host.endsWith('.org.in') ||
      host.endsWith('.ac.in')
    );
  } catch {
    return false;
  }
}

export function sanitizeText(input: unknown, maxLength = 4000): string {
  if (typeof input !== 'string') {
    return '';
  }
  return input
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, ' ')
    .trim()
    .slice(0, maxLength);
}

export function validateLanguage(input: unknown): string {
  const cleaned = sanitizeText(input, 40);
  const found = SUPPORTED_LANGUAGES.find(
    (lang) => lang.toLowerCase() === cleaned.toLowerCase()
  );
  return found || 'English';
}

/**
 * Prevents accidental submission of Aadhaar (12 digits) or long bank account numbers.
 */
export function containsSensitiveIdentifier(text: string): boolean {
  const aadhaarPattern = /\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/;
  const longNumericAccount = /\b\d{11,18}\b/;
  const panPattern = /\b[A-Z]{5}\d{4}[A-Z]\b/i;
  return aadhaarPattern.test(text) || longNumericAccount.test(text) || panPattern.test(text);
}
