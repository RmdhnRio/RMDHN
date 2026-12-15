import dotenv from 'dotenv';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildNotionGraphResponse } from './api/notion-graph';

// Load local env files when running outside managed secret injection (never committed)
dotenv.config({ path: '.env.local' });
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const PROD_GLOBAL_CSP =
  "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob:; media-src 'self' blob:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'; upgrade-insecure-requests;";

const PROD_NOTES_CSP =
  "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob:; media-src 'self' blob:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self' https://www.notion.so https://notion.so https://app.notion.com https://*.notion.site; upgrade-insecure-requests;";

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  // Global security headers for all responses
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=()');
    if (IS_PROD) {
      res.setHeader('Strict-Transport-Security', 'max-age=63072000; includeSubDomains; preload');
      res.setHeader('Content-Security-Policy', PROD_GLOBAL_CSP);
    }
    next();
  });

  // Allow safe Notion iframe embedding strictly on /notes
  app.use('/notes', (_req, res, next) => {
    res.setHeader(
      'Content-Security-Policy',
      IS_PROD
        ? PROD_NOTES_CSP
        : "frame-ancestors 'self' https://www.notion.so https://notion.so https://app.notion.com https://*.notion.site;"
    );
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Server-side Notion Graph proxy route (mirrors Vercel /api/notion-graph)
  app.get('/api/notion-graph', async (req, res) => {
    const providedToken = req.header('x-graph-embed-token') ?? '';
    const forceRefresh = req.query.refresh === '1';
    const forwarded = req.header('x-forwarded-for') ?? '';
    const clientIp = forwarded.split(',')[0]?.trim() || req.ip || 'local-client';
    const result = await buildNotionGraphResponse(providedToken, { forceRefresh, clientIp });

    res
      .status(result.status)
      .setHeader('Cache-Control', result.cacheControl)
      .setHeader('X-Content-Type-Options', 'nosniff')
      .setHeader('Referrer-Policy', 'no-referrer')
      .setHeader('Content-Security-Policy', "default-src 'none'; frame-ancestors 'none';");
    if (result.retryAfter) {
      res.setHeader('Retry-After', String(result.retryAfter));
    }
    res.json(result.body);
  });

  app.all('/api/notion-graph', (_req, res) => {
    res
      .status(405)
      .setHeader('Allow', 'GET')
      .setHeader('Cache-Control', 'no-store')
      .json({ error: 'Method not allowed.' });
  });

  app.all('/api/*', (_req, res) => {
    res
      .status(404)
      .setHeader('Cache-Control', 'no-store')
      .json({ error: 'API route not found.' });
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir, { extensions: ['html'], dotfiles: 'ignore' }));

    app.get('*', (req, res) => {
      const cleanRoute = req.path.replace(/^\/+|\/+$/g, '').toLowerCase();
      const allowedRoutes = new Set(['projects', 'social', 'notes', 'about']);
      if (cleanRoute && allowedRoutes.has(cleanRoute)) {
        const prerendered = path.resolve(distDir, `${cleanRoute}.html`);
        if (prerendered.startsWith(distDir + path.sep) && fs.existsSync(prerendered)) {
          res.sendFile(prerendered);
          return;
        }
      }
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`RMDHN server listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
