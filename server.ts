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

async function startServer() {
  const app = express();
  app.disable('x-powered-by');

  // Allow safe Notion iframe embedding strictly on /notes
  app.use('/notes', (_req, res, next) => {
    res.setHeader(
      'Content-Security-Policy',
      "frame-ancestors 'self' https://www.notion.so https://notion.so https://app.notion.com https://*.notion.site;"
    );
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Server-side Notion Graph proxy route (mirrors Vercel /api/notion-graph)
  app.get('/api/notion-graph', async (req, res) => {
    const providedToken = req.header('x-graph-embed-token') ?? '';
    const forceRefresh = req.query.refresh === '1';
    const result = await buildNotionGraphResponse(providedToken, { forceRefresh });
    res
      .status(result.status)
      .setHeader('Cache-Control', result.cacheControl)
      .setHeader('X-Content-Type-Options', 'nosniff')
      .json(result.body);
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
    app.use(express.static(distDir, { extensions: ['html'] }));

    app.get('*', (req, res) => {
      const cleanRoute = req.path.replace(/^\/+|\/+$/g, '').toLowerCase();
      const allowedRoutes = new Set(['projects', 'social', 'notes', 'about']);
      if (cleanRoute && allowedRoutes.has(cleanRoute)) {
        const prerendered = path.join(distDir, `${cleanRoute}.html`);
        if (fs.existsSync(prerendered)) {
          res.sendFile(prerendered);
          return;
        }
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`RMDHN server listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
