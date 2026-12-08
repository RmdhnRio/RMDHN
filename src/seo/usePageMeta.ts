import { useEffect } from 'react';
import { Locale } from '../i18n/translations';
import {
  buildJsonLdGraph,
  OG_IMAGE_URL,
  ROUTE_SEO_SPECS,
  SeoRouteId,
  SITE_NAME,
} from './staticRoutes';

function upsertMeta(attr: 'name' | 'property', key: string, content: string): void {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string): void {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

export function usePageMeta(route: SeoRouteId, locale: Locale): void {
  useEffect(() => {
    const spec = ROUTE_SEO_SPECS[route];
    const origin =
      typeof window !== 'undefined' && window.location.origin
        ? window.location.origin
        : 'https://rmdhn.vercel.app';
    const canonicalUrl =
      spec.path === '/' ? `${origin}/` : `${origin}${spec.path}`;

    const localeSuffix = locale === 'jp' ? ' · 日本語' : locale === 'id' ? ' · ID' : '';
    document.title = `${spec.title}${localeSuffix}`;

    upsertMeta('name', 'description', spec.description);
    upsertMeta('name', 'robots', spec.robots);
    upsertCanonical(canonicalUrl);

    upsertMeta('property', 'og:type', spec.ogType);
    upsertMeta('property', 'og:site_name', SITE_NAME);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:title', spec.title);
    upsertMeta('property', 'og:description', spec.description);
    upsertMeta('property', 'og:image', OG_IMAGE_URL);

    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', spec.title);
    upsertMeta('name', 'twitter:description', spec.description);
    upsertMeta('name', 'twitter:image', OG_IMAGE_URL);

    let jsonLdScript = document.getElementById('rmdhn-jsonld') as HTMLScriptElement | null;
    if (!jsonLdScript) {
      jsonLdScript = document.createElement('script');
      jsonLdScript.id = 'rmdhn-jsonld';
      jsonLdScript.type = 'application/ld+json';
      document.head.appendChild(jsonLdScript);
    }
    jsonLdScript.textContent = JSON.stringify(buildJsonLdGraph(route));
  }, [route, locale]);
}
