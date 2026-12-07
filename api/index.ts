import express from 'express';
import {
  attachApiErrorHandler,
  attachApiMiddlewareAndRoutes,
} from '../backend/app.ts';

const app = express();

// Preserve full /api/* subpaths when Vercel rewrites /api/(.*) -> /api?__path=$1
app.use((req, _res, next) => {
  const rawUrl = req.url || '/';
  if (rawUrl.includes('__path=')) {
    const parsed = new URL(rawUrl, 'http://localhost');
    const rewrittenPath = parsed.searchParams.get('__path');
    if (rewrittenPath !== null) {
      parsed.searchParams.delete('__path');
      const cleanSubPath = rewrittenPath.replace(/^\/+/, '');
      const remainingQuery = parsed.searchParams.toString();
      req.url = `/api${cleanSubPath ? `/${cleanSubPath}` : ''}${remainingQuery ? `?${remainingQuery}` : ''}`;
    }
  } else if (rawUrl === '/' || rawUrl === '' || rawUrl.startsWith('/?')) {
    req.url = `/api${rawUrl.startsWith('/?') ? rawUrl.slice(1) : ''}`;
  } else if (rawUrl === '/api/index' || rawUrl.startsWith('/api/index?')) {
    req.url = `/api${rawUrl.slice('/api/index'.length)}`;
  }
  next();
});

attachApiMiddlewareAndRoutes(app);
attachApiErrorHandler(app);

export default app;
