// Shared zero-dependency SEO metadata & build-time prerender registry
// Consumed by both Vite build-time prerendering and runtime React head sync.

export type SeoRouteId =
  | 'overview'
  | 'projects'
  | 'social'
  | 'notes'
  | 'graph'
  | 'timeline'
  | 'about'
  | 'archive'
  | 'notFound';

export const SITE_URL = 'https://rmdhn.vercel.app';
export const SITE_NAME = 'RMDHN — Rio Ramadhan Portfolio';
export const OG_IMAGE_FILENAME = 'rmdhn_og_card_1796701128669.jpg';
export const OG_IMAGE_URL = `${SITE_URL}/og-card.jpg`;

export interface RouteSeoSpec {
  id: SeoRouteId;
  path: string;
  outFile: string;
  priority?: string;
  robots: string;
  title: string;
  description: string;
  ogType: 'website' | 'profile';
  noscriptHtml: string;
}

export const PERSON_SAME_AS = [
  'https://github.com/RmdhnRio',
  'https://www.linkedin.com/in/rmdhn-rio/',
  'https://dribbble.com/RamadhanRio',
  'https://www.figma.com/@rioramadhan',
  'https://www.threads.com/@ramadhanrio__',
  'https://www.instagram.com/ramadhanrio__/',
];

export const ENGINEERING_LOG_SCHEMA_ITEMS = [
  {
    headline: 'Untangling 5+ Legacy SQL Stored Procedures into Go Hexagonal Services',
    datePublished: '2026-11-18',
    url: `${SITE_URL}/notes`,
    about: 'Go, GORM, Hexagonal Architecture, SQL Server',
  },
  {
    headline: 'Clean Architecture in .NET 8 with Dapper and Two-Container Docker Topology',
    datePublished: '2026-10-25',
    url: `${SITE_URL}/notes`,
    about: '.NET 8, Clean Architecture, Dapper, Docker',
  },
  {
    headline: 'Build-Time SEO Prerendering and Device-Adaptive Brief Mode on Vite',
    datePublished: '2026-12-07',
    url: `${SITE_URL}/notes`,
    about: 'SEO, Vite Prerendering, JSON-LD, Web Performance',
  },
];

const NAV_LINKS_HTML = `
  <nav aria-label="Primary Navigation">
    <ul>
      <li><a href="/">Overview — V2 Bold-Square Console &amp; Digital Meishi</a></li>
      <li><a href="/projects">Projects — 8 GitHub Repositories &amp; Cycle Metric Visualizations</a></li>
      <li><a href="/notes">Notes — Neural Knowledge Graph &amp; Engineering Logs</a></li>
      <li><a href="/social">Social — GitHub, LinkedIn, Dribbble, Figma, Threads, Instagram</a></li>
      <li><a href="/about">About Me — Japanese JIS Rirekisho &amp; Shokumukeirekisho (PDF)</a></li>
    </ul>
  </nav>
`;

export const ROUTE_SEO_SPECS: Record<SeoRouteId, RouteSeoSpec> = {
  overview: {
    id: 'overview',
    path: '/',
    outFile: 'index.html',
    priority: '1.0',
    robots: 'index, follow',
    title: 'Rio Ramadhan (RMDHN) — Full-Stack Engineer & Spatial Console',
    description:
      'Portfolio of Rio Ramadhan, Full-Stack Engineer (5+ yrs .NET, Go, Android, Flutter, React/Three.js). JLPT N3 & TOEIC 840. Console & 60-second Brief Mode.',
    ogType: 'website',
    noscriptHtml: `
      <main>
        <h1>Rio Ramadhan (RMDHN) — Full-Stack Engineer &amp; Interactive UI Craft</h1>
        <p>Full-Stack Software Engineer with 5+ years of enterprise web and mobile delivery at PT. Indomobil Sukses Internasional (.NET 8 Clean Architecture, Go/GORM Hexagonal microservices, Android, Flutter, React &amp; Three.js). JLPT N3 (Jan 2026) and TOEIC L&amp;R 840 (Apr 2026). Open to engineering roles in Japan (Tokyo, Osaka, Fukuoka) and global collaborations.</p>
        ${NAV_LINKS_HTML}
        <section>
          <h2>Digital Meishi (名刺)</h2>
          <ul>
            <li>Name: Rio Ramadhan (リオ・ラマダン)</li>
            <li>Location: Bogor / Jakarta, Indonesia — Japan Relocation Ready</li>
            <li>Core Stack: C#/.NET 8, Go, SQL Server, Flutter, Android, React, TypeScript, Three.js</li>
            <li>Email: mailrioramadhan@gmail.com</li>
            <li>GitHub: <a href="https://github.com/RmdhnRio">github.com/RmdhnRio</a></li>
            <li>LinkedIn: <a href="https://www.linkedin.com/in/rmdhn-rio/">linkedin.com/in/rmdhn-rio</a></li>
          </ul>
        </section>
      </main>
    `,
  },
  projects: {
    id: 'projects',
    path: '/projects',
    outFile: 'projects.html',
    priority: '0.9',
    robots: 'index, follow',
    title: 'Projects & Architecture Tradeoffs — Rio Ramadhan (RMDHN)',
    description:
      'Explore 8 curated GitHub repositories by Rio Ramadhan (RMDHN, mozza, Buruan-Manglayang, Gym-Pro, Kejarin, Piring-Makanku-Android, Skinyeobo, JJLC) plus UI studies on Dribbble & Figma.',
    ogType: 'website',
    noscriptHtml: `
      <main>
        <h1>Selected GitHub Repositories &amp; Architecture Tradeoffs — Rio Ramadhan</h1>
        <p>Direct shortcuts to 8 public repositories by Rio Ramadhan along with interactive architecture tradeoffs, error-state simulations, and Dribbble/Figma UI studies.</p>
        ${NAV_LINKS_HTML}
        <ul>
          <li><a href="https://github.com/RmdhnRio/RMDHN">RmdhnRio/RMDHN</a> — Interactive 3D Spatial Portfolio Console (React 19, Three.js, TypeScript)</li>
          <li><a href="https://github.com/RmdhnRio/mozza">RmdhnRio/mozza</a> — Digital Product &amp; Catalog Application</li>
          <li><a href="https://github.com/RmdhnRio/Buruan-Manglayang">RmdhnRio/Buruan-Manglayang</a> — Local Community &amp; Destination Web Platform</li>
          <li><a href="https://github.com/RmdhnRio/Gym-Pro">RmdhnRio/Gym-Pro</a> — Fitness &amp; Workout Companion Application</li>
          <li><a href="https://github.com/RmdhnRio/Kejarin">RmdhnRio/Kejarin</a> — Goal Tracking &amp; Productivity Application</li>
          <li><a href="https://github.com/RmdhnRio/Piring-Makanku-Android">RmdhnRio/Piring-Makanku-Android</a> — Balanced Meal Guide Android App</li>
          <li><a href="https://github.com/RmdhnRio/Skinyeobo">RmdhnRio/Skinyeobo</a> — Skincare Catalog &amp; Routine Web Platform</li>
          <li><a href="https://github.com/RmdhnRio/JJLC">RmdhnRio/JJLC</a> — Japanese Language &amp; Learning Center Project</li>
        </ul>
      </main>
    `,
  },
  archive: {
    id: 'archive',
    path: '/archive',
    outFile: 'archive.html',
    priority: '0.6',
    robots: 'index, follow',
    title: 'UI Version Archive (V1 Frosted Console) — Rio Ramadhan (RMDHN)',
    description:
      'Interactive UI Version Archive preserving RMDHN V1 (frosted-glass rounded spatial console, procedural ASCII hardware plates, and classic cards) alongside the V2 Bold-Square release.',
    ogType: 'website',
    noscriptHtml: `
      <main>
        <h1>UI Version Archive — RMDHN V1 Preserved Design System</h1>
        <p>Historical UI time capsule preserving the original V1 frosted-glass rounded spatial console, procedural ASCII hardware blueprints, and V1 project plates.</p>
        ${NAV_LINKS_HTML}
      </main>
    `,
  },
  notes: {
    id: 'notes',
    path: '/notes',
    outFile: 'notes.html',
    priority: '0.85',
    robots: 'index, follow',
    title: 'Neural Knowledge Graph & Engineering Logs — Rio Ramadhan (RMDHN)',
    description:
      'Interactive 2D Neural Knowledge Graph (POC) and dated Engineering Logs covering Go Hexagonal refactoring, .NET 8 Clean Architecture, JLPT N2 study, and Three.js performance.',
    ogType: 'website',
    noscriptHtml: `
      <main>
        <h1>Neural Knowledge Graph &amp; Engineering Logs — Rio Ramadhan</h1>
        <p>Structured engineering study notes, interactive 2D knowledge graph preview, and technical changelog documenting Go microservices, .NET 8 Clean Architecture, JLPT N2 preparation, and spatial web performance.</p>
        ${NAV_LINKS_HTML}
        <section>
          <h2>Featured Engineering Notes</h2>
          <ul>
            <li>Untangling 5+ Legacy SQL Stored Procedures into Go Hexagonal Services (2026-11-18)</li>
            <li>Clean Architecture in .NET 8 with Dapper &amp; Two-Container Docker Topology (2026-10-25)</li>
            <li>From JLPT N4 to N3 &amp; TOEIC 840 While Working Full-Time — Next Stop N2 (2026-11-30)</li>
            <li>Build-Time SEO Prerendering and Device-Adaptive Brief Mode on Vite (2026-12-07)</li>
          </ul>
        </section>
      </main>
    `,
  },
  graph: {
    id: 'graph',
    path: '/notes/graph',
    outFile: 'notes/graph.html',
    robots: 'noindex, follow',
    title: 'Neural Constellation Graph — Rio Ramadhan (RMDHN)',
    description:
      'Immersive fullscreen constellation explorer for Rio Ramadhan’s ~日記毎日 (Nikki ↔ Kotoba) and Engineering Index knowledge graph.',
    ogType: 'website',
    noscriptHtml: `
      <main>
        <h1>Neural Constellation Graph — Rio Ramadhan</h1>
        <p>Fullscreen interactive constellation view for Nikki Mainichi and Engineering Index notes. Return to <a href="/notes">/notes</a> to browse all notes and audio logs.</p>
      </main>
    `,
  },
  timeline: {
    id: 'timeline',
    path: '/notes/timeline',
    outFile: 'notes/timeline.html',
    priority: '0.75',
    robots: 'index, follow',
    title: 'Japanese 0 → N3 1-Year Roadmap Timeline — Rio Ramadhan (RMDHN)',
    description:
      'Interactive fullscreen horizontal milestone timeline documenting Rio Ramadhan’s 1-year Japanese learning journey from Zero Kana to JLPT N3 (Jan 2025 – Jan 2026) with galaxy dust backdrop and Sagittarius constellation easter egg.',
    ogType: 'website',
    noscriptHtml: `
      <main>
        <h1>Japanese 0 → N3 · 1-Year Milestone Timeline — Rio Ramadhan</h1>
        <p>Chronological 12-month Japanese roadmap from Zero Kana to JLPT N4 (Aug 2025) and JLPT N3 (Jan 2026) while working full-time. Return to <a href="/notes">/notes</a> for engineering logs and the neural knowledge graph.</p>
      </main>
    `,
  },
  social: {
    id: 'social',
    path: '/social',
    outFile: 'social.html',
    priority: '0.7',
    robots: 'index, follow',
    title: 'Social Channels & Contact — Rio Ramadhan (RMDHN)',
    description:
      'Connect directly with Rio Ramadhan across GitHub, LinkedIn, Dribbble, Figma, Threads, Instagram, or send a structured inquiry to mailrioramadhan@gmail.com.',
    ogType: 'profile',
    noscriptHtml: `
      <main>
        <h1>Social Channels &amp; Direct Contact — Rio Ramadhan</h1>
        <p>Verified social profiles and direct project/recruitment email automation (mailrioramadhan@gmail.com).</p>
        ${NAV_LINKS_HTML}
        <ul>
          <li><a href="https://github.com/RmdhnRio">GitHub @RmdhnRio</a></li>
          <li><a href="https://www.linkedin.com/in/rmdhn-rio/">LinkedIn in/rmdhn-rio</a></li>
          <li><a href="https://dribbble.com/RamadhanRio">Dribbble @RamadhanRio</a></li>
          <li><a href="https://www.figma.com/@rioramadhan">Figma @rioramadhan</a></li>
          <li><a href="https://www.threads.com/@ramadhanrio__">Threads @ramadhanrio__</a></li>
          <li><a href="https://www.instagram.com/ramadhanrio__/">Instagram @ramadhanrio__</a></li>
        </ul>
      </main>
    `,
  },
  about: {
    id: 'about',
    path: '/about',
    outFile: 'about.html',
    priority: '0.9',
    robots: 'index, follow',
    title: 'About Me · 履歴書 & 職務経歴書 — Rio Ramadhan (RMDHN)',
    description:
      'Official Japanese JIS-standard Rirekisho (履歴書) and Shokumukeirekisho (職務経歴書) for Rio Ramadhan with 1-click A4 PDF export. 5+ years full-stack, JLPT N3, TOEIC 840.',
    ogType: 'profile',
    noscriptHtml: `
      <main>
        <h1>Rio Ramadhan (リオ・ラマダン) — 履歴書 (Rirekisho) &amp; 職務経歴書 (Shokumukeirekisho)</h1>
        <p>Full-Stack Software Engineer at PT. Indomobil Sukses Internasional (Feb 2022 – Present). State University of Jakarta (UNJ, 2021). Certified JLPT N3 (Jan 2026) and TOEIC Listening &amp; Reading 840 (Apr 2026). Available for long-term software engineering roles in Tokyo, Osaka, or Fukuoka.</p>
        ${NAV_LINKS_HTML}
      </main>
    `,
  },
  notFound: {
    id: 'notFound',
    path: '/404',
    outFile: '404.html',
    robots: 'noindex, follow',
    title: '404 · Signal Lost — RMDHN Spatial Console',
    description:
      'The requested module could not be located on rmdhn.vercel.app. Return to Rio Ramadhan’s Overview, Projects, Notes, or Resume.',
    ogType: 'website',
    noscriptHtml: `
      <main>
        <h1>404 — Signal Lost / Module Not Found</h1>
        <p>The requested route does not exist on rmdhn.vercel.app. Use the links below to return to Rio Ramadhan’s portfolio.</p>
        ${NAV_LINKS_HTML}
      </main>
    `,
  },
};

export function escapeJsonLd(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

export function buildJsonLdGraph(route: SeoRouteId): Record<string, unknown> {
  const graph: Array<Record<string, unknown>> = [
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: `${SITE_URL}/`,
      name: 'RMDHN — Retro-Futuristic Spatial Console',
      alternateName: ['RMDHN Portfolio', 'Rio Ramadhan Portfolio', 'rmdhn.vercel.app'],
      inLanguage: ['en', 'id', 'ja'],
    },
    {
      '@type': 'Person',
      '@id': `${SITE_URL}/#person`,
      url: `${SITE_URL}/`,
      name: 'Rio Ramadhan',
      alternateName: 'リオ・ラマダン',
      jobTitle: 'Full-Stack Software Engineer & Interactive UI Craft',
      description:
        'Full-Stack Software Engineer with 5+ years of enterprise experience in .NET 8, Go, SQL Server, Android, Flutter, and Three.js/React. Certified JLPT N3 and TOEIC 840.',
      image: OG_IMAGE_URL,
      email: 'mailto:mailrioramadhan@gmail.com',
      knowsLanguage: ['Indonesian', 'English', 'Japanese'],
      worksFor: {
        '@type': 'Organization',
        name: 'PT. Indomobil Sukses Internasional',
      },
      sameAs: PERSON_SAME_AS,
    },
  ];

  if (route === 'notes') {
    for (const item of ENGINEERING_LOG_SCHEMA_ITEMS) {
      graph.push({
        '@type': 'BlogPosting',
        headline: item.headline,
        datePublished: item.datePublished,
        url: item.url,
        about: item.about,
        author: { '@id': `${SITE_URL}/#person` },
        isPartOf: { '@id': `${SITE_URL}/#website` },
      });
    }
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}

export function buildHeadSeoBlock(route: SeoRouteId): string {
  const spec = ROUTE_SEO_SPECS[route];
  const canonicalUrl = spec.path === '/' ? `${SITE_URL}/` : `${SITE_URL}${spec.path}`;
  const jsonLd = escapeJsonLd(buildJsonLdGraph(route));

  return [
    `<title>${spec.title}</title>`,
    `<meta name="description" content="${spec.description}" />`,
    `<meta name="robots" content="${spec.robots}" />`,
    `<link rel="canonical" href="${canonicalUrl}" />`,
    `<meta property="og:type" content="${spec.ogType}" />`,
    `<meta property="og:site_name" content="${SITE_NAME}" />`,
    `<meta property="og:url" content="${canonicalUrl}" />`,
    `<meta property="og:title" content="${spec.title}" />`,
    `<meta property="og:description" content="${spec.description}" />`,
    `<meta property="og:image" content="${OG_IMAGE_URL}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="RMDHN Retro-Futuristic Spatial Console by Rio Ramadhan" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${spec.title}" />`,
    `<meta name="twitter:description" content="${spec.description}" />`,
    `<meta name="twitter:image" content="${OG_IMAGE_URL}" />`,
    `<script id="rmdhn-jsonld" type="application/ld+json">${jsonLd}</script>`,
  ].join('\n    ');
}

export function buildSitemapXml(): string {
  const today = '2026-12-07';
  const indexableRoutes = (Object.values(ROUTE_SEO_SPECS) as RouteSeoSpec[]).filter(
    (spec) => spec.id !== 'notFound' && spec.id !== 'graph'
  );

  const urls = indexableRoutes
    .map((spec) => {
      const loc = spec.path === '/' ? `${SITE_URL}/` : `${SITE_URL}${spec.path}`;
      return [
        '  <url>',
        `    <loc>${loc}</loc>`,
        `    <lastmod>${today}</lastmod>`,
        `    <priority>${spec.priority ?? '0.8'}</priority>`,
        '  </url>',
      ].join('\n');
    })
    .join('\n');

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    urls,
    '</urlset>',
    '',
  ].join('\n');
}
