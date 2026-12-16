import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';
import {
  buildHeadSeoBlock,
  buildSitemapXml,
  OG_IMAGE_FILENAME,
  ROUTE_SEO_SPECS,
  SeoRouteId,
} from './src/seo/staticRoutes';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(import.meta.dirname, 'dist');
          const srcAssets = path.resolve(import.meta.dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
      // Build-time SEO prerendering: emits route-specific static HTML with
      // tailored metadata, JSON-LD @graph, noscript crawler content, 404.html,
      // sitemap.xml, and root /og-card.jpg for clean Vercel URLs.
      {
        name: 'rmdhn-seo-prerender',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(import.meta.dirname, 'dist');
          const baseHtmlPath = path.resolve(distDir, 'index.html');
          if (!fs.existsSync(baseHtmlPath)) {
            return;
          }

          // Copy generated OG card image to dist/og-card.jpg for stable root og:image resolution
          const srcOgImage = path.resolve(
            import.meta.dirname,
            'src/assets/images',
            OG_IMAGE_FILENAME
          );
          if (fs.existsSync(srcOgImage)) {
            fs.copyFileSync(srcOgImage, path.resolve(distDir, 'og-card.jpg'));
          }

          const templateHtml = fs.readFileSync(baseHtmlPath, 'utf-8');
          const routeIds = Object.keys(ROUTE_SEO_SPECS) as SeoRouteId[];

          for (const routeId of routeIds) {
            const spec = ROUTE_SEO_SPECS[routeId];
            const seoBlock = buildHeadSeoBlock(routeId);
            const staticFallback = [
              '<noscript>',
              '<div style="max-width:780px;margin:40px auto;padding:0 24px;font-family:system-ui,sans-serif;line-height:1.6;">',
              spec.noscriptHtml.trim(),
              '</div>',
              '</noscript>',
              '<div class="sr-only" data-prerendered-seo="true">',
              spec.noscriptHtml.trim(),
              '</div>',
            ].join('\n');

            const renderedHtml = templateHtml
              .replace(
                /<!-- seo:start -->[\s\S]*?<!-- seo:end -->/,
                `<!-- seo:start -->\n    ${seoBlock}\n    <!-- seo:end -->`
              )
              .replace(
                /<!-- prerender:start -->[\s\S]*?<!-- prerender:end -->/,
                `<!-- prerender:start -->\n      ${staticFallback}\n      <!-- prerender:end -->`
              );

            const targetOutPath = path.resolve(distDir, spec.outFile);
            fs.mkdirSync(path.dirname(targetOutPath), { recursive: true });
            fs.writeFileSync(targetOutPath, renderedHtml, 'utf-8');
          }

          // Emit sitemap.xml at dist root
          fs.writeFileSync(path.resolve(distDir, 'sitemap.xml'), buildSitemapXml(), 'utf-8');
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
