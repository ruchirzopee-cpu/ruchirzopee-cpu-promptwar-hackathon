import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { env } from './backend/config/env.ts';
import {
  apiRateLimiter,
  createCorsMiddleware,
  securityHeaders,
} from './backend/middleware/security.ts';
import aiRoutes from './backend/routes/aiRoutes.ts';
import schemeRoutes from './backend/routes/schemeRoutes.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();

  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(securityHeaders);
  app.use(createCorsMiddleware());
  app.use(express.json({ limit: '48kb' }));

  app.use(
    (
      err: unknown,
      _req: express.Request,
      res: express.Response,
      next: express.NextFunction
    ) => {
      if (
        err &&
        typeof err === 'object' &&
        'type' in err &&
        (err as { type?: string }).type === 'entity.too.large'
      ) {
        return res.status(413).json({
          error:
            'Request payload exceeds the size limit. Please paste up to 8,000 characters at a time.',
        });
      }
      if (err instanceof SyntaxError && 'body' in err) {
        return res.status(400).json({
          error: 'Invalid JSON request payload.',
        });
      }
      if (err instanceof Error && err.message.includes('CORS policy')) {
        return res.status(403).json({
          error: 'Origin not allowed.',
        });
      }
      return next(err);
    }
  );

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      service: 'SchemeSaathi API',
      aiConfigured: Boolean(env.geminiApiKey || env.openaiApiKey),
      databaseMode: env.supabaseUrl && env.supabaseServiceRoleKey ? 'supabase' : 'verified-local',
    });
  });

  app.use('/api', apiRateLimiter);
  app.use('/api/schemes', schemeRoutes);
  app.use('/api/ai', aiRoutes);

  app.use('/api/*', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  if (env.nodeEnv !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.use(
    (
      err: unknown,
      _req: express.Request,
      res: express.Response,
      _next: express.NextFunction
    ) => {
      console.error('Unhandled server error:', err);
      if (!res.headersSent) {
        res.status(500).json({ error: 'Internal server error.' });
      }
    }
  );

  app.listen(env.port, '0.0.0.0', () => {
    console.log(`SchemeSaathi server listening on http://0.0.0.0:${env.port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start SchemeSaathi server:', err);
  process.exit(1);
});
