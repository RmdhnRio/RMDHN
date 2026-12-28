import crypto from 'node:crypto';

const NOTION_API_BASE = 'https://api.notion.com/v1';
const NOTION_VERSION_LEGACY = '2022-06-28';
const NOTION_VERSION_DATA_SOURCE = '2025-09-03';

const DEFAULT_HUB_PAGE_ID = '436d06b0-4092-8189-8db2-fd9489475f01';
const DEFAULT_NIKKI_DB_ID = '436d06b0-4092-8173-9d24-d286919ef947';
const DEFAULT_KOTOBA_DB_ID = '436d06b0-4092-81ab-ac54-ce64e92da7e3';
const DEFAULT_BUNPOU_DB_ID = '436d06b0-4092-814a-85f1-ed8dd67f563a';

const DEFAULT_NIKKI_DS_ID = '436d06b0-4092-81d3-a83d-000b2e8e62e5';
const DEFAULT_KOTOBA_DS_ID = '436d06b0-4092-8176-9b7c-000bc49dd4d8';
const DEFAULT_BUNPOU_DS_ID = '436d06b0-4092-8170-9a72-000beb529cfb';

const NOTION_UUID_RE = /^[0-9a-f]{8}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{12}$/i;

const SAFE_NOTION_ERROR_CODES = new Set([
  'unauthorized',
  'restricted_resource',
  'object_not_found',
  'validation_error',
  'invalid_request',
  'invalid_request_url',
  'rate_limited',
  'internal_server_error',
  'service_unavailable',
  'multiple_data_sources_for_database',
]);

class NotionUpstreamError extends Error {
  status: number;
  code: string;

  constructor(status: number, code: string) {
    super(`Notion API HTTP ${status} (${code})`);
    this.name = 'NotionUpstreamError';
    this.status = status;
    this.code = SAFE_NOTION_ERROR_CODES.has(code) ? code : 'upstream_error';
  }
}

interface NotionRichText {
  type?: string;
  plain_text?: string;
  mention?: {
    type?: string;
    date?: { start?: string | null };
  };
}

interface NotionPropertyValue {
  type?: string;
  title?: NotionRichText[];
  rich_text?: NotionRichText[];
  select?: { name?: string } | null;
  status?: { name?: string } | null;
  multi_select?: Array<{ name?: string }>;
  checkbox?: boolean;
  relation?: Array<{ id: string }>;
}

interface NotionPage {
  id: string;
  url: string;
  created_time: string;
  last_edited_time: string;
  properties: Record<string, NotionPropertyValue | undefined>;
}

export interface NotionApiGraphNode {
  id: string;
  label: string;
  sublabel?: string;
  group: 'hub' | 'nikki' | 'kotoba' | 'bunpou';
  topic: string;
  notionUrl?: string;
  meta?: {
    hiragana?: string;
    romaji?: string;
    meaningId?: string;
    jlpt?: string;
    wordType?: string;
    status?: string;
    fluency?: string;
    published?: boolean;
    mensetsuRelevant?: boolean;
    date?: string;
    createdTime?: string;
    categories?: string[];
    connectionCount?: number;
  };
  summary: { en: string; id: string; jp: string };
  x: number;
  y: number;
}

export interface NotionApiGraphEdge {
  source: string;
  target: string;
  kind: 'hub-link' | 'nikki-kotoba' | 'nikki-bunpou';
}

export interface NotionGraphApiResult {
  status: number;
  cacheControl: string;
  retryAfter?: number;
  body: Record<string, unknown>;
}

function timingSafeMatch(provided: string, expected: string): boolean {
  const digestA = crypto.createHash('sha256').update(provided, 'utf8').digest();
  const digestB = crypto.createHash('sha256').update(expected, 'utf8').digest();
  return crypto.timingSafeEqual(digestA, digestB);
}

function isValidNotionUuid(id: string | undefined): id is string {
  return Boolean(id && NOTION_UUID_RE.test(id.trim()));
}

function sanitizeNotionUrl(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'https:') return undefined;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'notion.so' ||
      host === 'www.notion.so' ||
      host === 'app.notion.com' ||
      host.endsWith('.notion.site')
    ) {
      return parsed.toString();
    }
    return undefined;
  } catch {
    return undefined;
  }
}

function getPlainText(items: NotionRichText[] | undefined): string {
  if (!Array.isArray(items)) return '';
  return items
    .map((t) => t.plain_text ?? '')
    .join('')
    .trim();
}

function getFirstTitleProperty(
  properties: Record<string, NotionPropertyValue | undefined>,
  preferredKeys: string[]
): NotionRichText[] | undefined {
  for (const key of preferredKeys) {
    const prop = properties[key];
    if (prop?.title) return prop.title;
  }
  for (const prop of Object.values(properties)) {
    if (prop?.type === 'title' && Array.isArray(prop.title)) {
      return prop.title;
    }
  }
  return undefined;
}

function extractTitleAndDate(items: NotionRichText[] | undefined): {
  title: string;
  date: string | undefined;
} {
  if (!Array.isArray(items)) return { title: 'Untitled', date: undefined };
  let date: string | undefined;
  const textParts: string[] = [];

  for (const item of items) {
    if (item.type === 'mention' && item.mention?.type === 'date') {
      date = item.mention.date?.start?.slice(0, 10) ?? date;
    } else if (item.plain_text) {
      textParts.push(item.plain_text);
    }
  }

  const cleaned = textParts.join('').replace(/^[\s‣・-]+/, '').trim();
  return {
    title: cleaned || getPlainText(items) || 'Untitled',
    date,
  };
}

async function queryEndpointPages(
  endpointUrl: string,
  notionVersion: string,
  token: string,
  filter?: Record<string, unknown>
): Promise<NotionPage[]> {
  const pages: NotionPage[] = [];
  let startCursor: string | undefined;
  let guard = 0;

  do {
    guard += 1;
    const body: Record<string, unknown> = { page_size: 100 };
    if (filter) body.filter = filter;
    if (startCursor) body.start_cursor = startCursor;

    const res = await fetch(endpointUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Notion-Version': notionVersion,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(10_000),
    });

    if (!res.ok) {
      let errCode = 'upstream_error';
      try {
        const errBody = (await res.json()) as { code?: unknown };
        if (typeof errBody.code === 'string') {
          errCode = errBody.code;
        }
      } catch {
        // Ignore non-JSON error payloads
      }
      throw new NotionUpstreamError(res.status, errCode);
    }

    const data = (await res.json()) as {
      results?: NotionPage[];
      has_more?: boolean;
      next_cursor?: string | null;
    };

    if (Array.isArray(data.results)) {
      pages.push(...data.results);
    }
    startCursor = data.has_more && data.next_cursor ? data.next_cursor : undefined;
  } while (startCursor && guard < 10);

  return pages;
}

async function queryAllPages(
  databaseId: string,
  dataSourceId: string | undefined,
  token: string,
  filter?: Record<string, unknown>
): Promise<NotionPage[]> {
  if (!isValidNotionUuid(databaseId) && !isValidNotionUuid(dataSourceId)) {
    throw new NotionUpstreamError(400, 'validation_error');
  }

  // Prefer Notion 2025-09-03 Data Sources API when a Data Source ID is available
  if (isValidNotionUuid(dataSourceId)) {
    try {
      return await queryEndpointPages(
        `${NOTION_API_BASE}/data_sources/${dataSourceId.trim()}/query`,
        NOTION_VERSION_DATA_SOURCE,
        token,
        filter
      );
    } catch (err) {
      const canFallbackToLegacy =
        err instanceof NotionUpstreamError &&
        (err.status === 400 || err.status === 404) &&
        isValidNotionUuid(databaseId);

      if (!canFallbackToLegacy) {
        throw err;
      }
    }
  }

  return await queryEndpointPages(
    `${NOTION_API_BASE}/databases/${databaseId.trim()}/query`,
    NOTION_VERSION_LEGACY,
    token,
    filter
  );
}

const RATE_LIMIT_WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 30;
const MAX_FORCE_REFRESH_PER_WINDOW = 4;
const PUBLIC_CACHE_TTL_MS = 15_000;
const MAX_EMBED_TOKEN_LENGTH = 256;
const MIN_EMBED_SECRET_LENGTH = 16;

interface RateLimitBucket {
  count: number;
  refreshCount: number;
  resetAt: number;
}

const rateLimitStore = new Map<string, RateLimitBucket>();
let cachedPublicResult: { expiresAt: number; result: NotionGraphApiResult } | null = null;
let inflightPublicPromise: Promise<NotionGraphApiResult> | null = null;
let lastDevAuthWarnAt = 0;

function checkRateLimit(
  clientKey: string,
  forceRefresh: boolean
): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  // Prune stale buckets periodically to prevent unbounded memory growth
  if (rateLimitStore.size > 500) {
    for (const [key, bucket] of rateLimitStore.entries()) {
      if (bucket.resetAt <= now) rateLimitStore.delete(key);
    }
  }

  const normalizedKey = clientKey.slice(0, 64) || 'anonymous';
  let bucket = rateLimitStore.get(normalizedKey);
  if (!bucket || bucket.resetAt <= now) {
    bucket = { count: 0, refreshCount: 0, resetAt: now + RATE_LIMIT_WINDOW_MS };
    rateLimitStore.set(normalizedKey, bucket);
  }

  const retryAfterSec = Math.max(1, Math.ceil((bucket.resetAt - now) / 1000));
  if (bucket.count >= MAX_REQUESTS_PER_WINDOW) {
    return { allowed: false, retryAfterSec };
  }
  if (forceRefresh && bucket.refreshCount >= MAX_FORCE_REFRESH_PER_WINDOW) {
    return { allowed: false, retryAfterSec };
  }

  bucket.count += 1;
  if (forceRefresh) bucket.refreshCount += 1;
  return { allowed: true, retryAfterSec: 0 };
}

function radialPosition(
  index: number,
  total: number,
  radiusX: number,
  radiusY: number,
  phase = 0
) {
  const angle = (index / Math.max(1, total)) * Math.PI * 2 + phase;
  return {
    x: Number(Math.max(0.1, Math.min(0.9, 0.5 + Math.cos(angle) * radiusX)).toFixed(3)),
    y: Number(Math.max(0.12, Math.min(0.88, 0.5 + Math.sin(angle) * radiusY)).toFixed(3)),
  };
}

export async function buildNotionGraphResponse(
  providedEmbedToken: string,
  options?: { forceRefresh?: boolean; clientIp?: string }
): Promise<NotionGraphApiResult> {
  const forceRefresh = Boolean(options?.forceRefresh);
  const limit = checkRateLimit(options?.clientIp ?? 'anonymous', forceRefresh);
  if (!limit.allowed) {
    return {
      status: 429,
      cacheControl: 'no-store',
      retryAfter: limit.retryAfterSec,
      body: {
        error: 'Too many sync requests. Please wait a moment and try again.',
        reason: 'rate_limited',
      },
    };
  }

  const notionToken = process.env.NOTION_TOKEN?.trim();
  const hubPageId = (process.env.NOTION_HUB_PAGE_ID || DEFAULT_HUB_PAGE_ID).trim();
  const nikkiDbId = (process.env.NOTION_NIKKI_DB_ID || DEFAULT_NIKKI_DB_ID).trim();
  const kotobaDbId = (process.env.NOTION_KOTOBA_DB_ID || DEFAULT_KOTOBA_DB_ID).trim();
  const bunpouDbId = (process.env.NOTION_BUNPOU_DB_ID || DEFAULT_BUNPOU_DB_ID).trim();
  const nikkiDsId = (process.env.NOTION_NIKKI_DS_ID || DEFAULT_NIKKI_DS_ID).trim();
  const kotobaDsId = (process.env.NOTION_KOTOBA_DS_ID || DEFAULT_KOTOBA_DS_ID).trim();
  const bunpouDsId = (process.env.NOTION_BUNPOU_DS_ID || DEFAULT_BUNPOU_DS_ID).trim();
  const embedSecret = process.env.GRAPH_EMBED_TOKEN?.trim();

  if (!notionToken) {
    return {
      status: 503,
      cacheControl: 'no-store',
      body: {
        error: 'Notion API credentials are not configured on the server.',
        reason: 'missing_notion_token',
      },
    };
  }

  if (!isValidNotionUuid(nikkiDbId) || !isValidNotionUuid(kotobaDbId)) {
    return {
      status: 500,
      cacheControl: 'no-store',
      body: {
        error: 'Invalid Notion database configuration.',
        reason: 'invalid_database_id',
      },
    };
  }

  const sanitizedProvidedToken =
    providedEmbedToken.length <= MAX_EMBED_TOKEN_LENGTH ? providedEmbedToken.trim() : '';

  const isAuthenticatedEmbed = Boolean(
    embedSecret &&
      embedSecret.length >= MIN_EMBED_SECRET_LENGTH &&
      sanitizedProvidedToken &&
      timingSafeMatch(sanitizedProvidedToken, embedSecret)
  );

  // Serve short-lived cached public graph to absorb traffic bursts and protect Notion API rate limits
  if (!isAuthenticatedEmbed && !forceRefresh) {
    if (cachedPublicResult && cachedPublicResult.expiresAt > Date.now()) {
      return cachedPublicResult.result;
    }
    if (inflightPublicPromise) {
      return await inflightPublicPromise;
    }
  }

  const executeFetch = async (): Promise<NotionGraphApiResult> => {
    const nikkiFilter = isAuthenticatedEmbed
      ? undefined
      : {
          property: 'Publish to Web',
          checkbox: { equals: true },
        };

    try {
    const queryNikki = async (): Promise<NotionPage[]> => {
      try {
        return await queryAllPages(nikkiDbId, nikkiDsId, notionToken, nikkiFilter);
      } catch (err) {
        if (
          nikkiFilter &&
          err instanceof NotionUpstreamError &&
          err.status === 400 &&
          err.code === 'validation_error'
        ) {
          // Fallback if "Publish to Web" property is missing/renamed: fetch and filter in memory
          const allPages = await queryAllPages(nikkiDbId, nikkiDsId, notionToken);
          const hasPublishProp = allPages.some((p) => 'Publish to Web' in p.properties);
          return hasPublishProp
            ? allPages.filter((p) => Boolean(p.properties['Publish to Web']?.checkbox))
            : allPages;
        }
        throw err;
      }
    };

    const [nikkiPages, kotobaPages, bunpouPages] = await Promise.all([
      queryNikki(),
      queryAllPages(kotobaDbId, kotobaDsId, notionToken),
      isValidNotionUuid(bunpouDbId)
        ? queryAllPages(bunpouDbId, bunpouDsId, notionToken).catch(() => [] as NotionPage[])
        : Promise.resolve([] as NotionPage[]),
    ]);

    const allowedNikkiIds = new Set(nikkiPages.map((p) => p.id));

    // Also collect Kotoba/Bunpou IDs referenced from allowed Nikki entries
    const referencedKotobaIds = new Set<string>();
    const referencedBunpouIds = new Set<string>();

    for (const np of nikkiPages) {
      for (const r of np.properties['Kotoba Kunci']?.relation ?? []) {
        referencedKotobaIds.add(r.id);
      }
      for (const r of np.properties['Bunpou Dipakai']?.relation ?? []) {
        referencedBunpouIds.add(r.id);
      }
    }

    const visibleKotobaPages = isAuthenticatedEmbed
      ? kotobaPages
      : kotobaPages.filter((kp) => {
          if (referencedKotobaIds.has(kp.id)) return true;
          const rels = kp.properties['Dipakai di Nikki']?.relation ?? [];
          return rels.some((r) => allowedNikkiIds.has(r.id));
        });

    const visibleBunpouPages = isAuthenticatedEmbed
      ? bunpouPages
      : bunpouPages.filter((bp) => {
          if (referencedBunpouIds.has(bp.id)) return true;
          const rels = bp.properties['Dipakai di Nikki']?.relation ?? [];
          return rels.some((r) => allowedNikkiIds.has(r.id));
        });

    const visibleKotobaIds = new Set(visibleKotobaPages.map((p) => p.id));
    const visibleBunpouIds = new Set(visibleBunpouPages.map((p) => p.id));

    const hubCompactId = hubPageId.replace(/-/g, '');
    const hubUrl = sanitizeNotionUrl(
      `https://app.notion.com/p/rmdhn-learnings/Hub-${hubCompactId}`
    );

    const nodes: NotionApiGraphNode[] = [
      {
        id: 'hub-nikki-mainichi',
        label: '~日記毎日 Hub',
        sublabel: 'Notion Second Brain',
        group: 'hub',
        topic: 'All',
        notionUrl: hubUrl,
        summary: {
          en: 'Live Notion Hub connecting daily Japanese speaking journals (Nikki Mainichi DB), vocabulary nodes (Kotoba & Context DB), and grammar patterns (Bunpou Quick Guide DB).',
          id: 'Hub Notion live yang menghubungkan jurnal harian bahasa Jepang (Nikki Mainichi DB), node kosakata (Kotoba & Context DB), dan pola tata bahasa (Bunpou Quick Guide DB).',
          jp: '毎日の日本語日記（Nikki Mainichi DB）・語彙ノード（Kotoba & Context DB）・文法ガイド（Bunpou Quick Guide DB）を接続するNotionハブ。',
        },
        x: 0.5,
        y: 0.5,
      },
    ];

    const edges: NotionApiGraphEdge[] = [];
    const edgeDedup = new Set<string>();
    const addEdge = (source: string, target: string, kind: NotionApiGraphEdge['kind']) => {
      const key = [source, target].sort().join('::');
      if (edgeDedup.has(key)) return;
      edgeDedup.add(key);
      edges.push({ source, target, kind });
    };

    // 1. Nikki Mainichi DB nodes (inner orbit)
    nikkiPages.forEach((page, idx) => {
      const titleProp = getFirstTitleProperty(page.properties, ['Judul Entri', 'Name', 'Title']);
      const { title, date } = extractTitleAndDate(titleProp);
      const categories = (page.properties['Kategori']?.multi_select ?? [])
        .map((c) => c.name ?? '')
        .filter(Boolean);
      const status = page.properties['Status Latihan']?.status?.name ?? 'Draft';
      const fluency = page.properties['Tingkat Kelancaran']?.select?.name;
      const published = Boolean(page.properties['Publish to Web']?.checkbox);
      const mensetsuRelevant = Boolean(page.properties['Relevansi Mensetsu']?.checkbox);
      const kotobaRels = page.properties['Kotoba Kunci']?.relation ?? [];
      const bunpouRels = page.properties['Bunpou Dipakai']?.relation ?? [];

      const linkedKotobaCount = kotobaRels.filter((r) => visibleKotobaIds.has(r.id)).length;
      const linkedBunpouCount = bunpouRels.filter((r) => visibleBunpouIds.has(r.id)).length;

      const pos = radialPosition(idx, nikkiPages.length, 0.21, 0.23, -Math.PI / 2);
      const nodeId = `nikki:${page.id}`;

      nodes.push({
        id: nodeId,
        label: title.length > 18 ? `${title.slice(0, 17)}…` : title,
        sublabel: date ?? page.created_time.slice(0, 10),
        group: 'nikki',
        topic: categories[0] ?? 'Japanese & Career',
        notionUrl: sanitizeNotionUrl(page.url),
        meta: {
          status,
          fluency,
          published,
          mensetsuRelevant,
          date: date ?? page.created_time.slice(0, 10),
          createdTime: page.created_time,
          categories,
          connectionCount: linkedKotobaCount + linkedBunpouCount,
        },
        summary: {
          en: `Nikki entry (${status}) · ${linkedKotobaCount} Kotoba${
            linkedBunpouCount > 0 ? `, ${linkedBunpouCount} Bunpou` : ''
          } · Categories: ${categories.join(', ') || 'General'}.`,
          id: `Entri Nikki (${status}) · ${linkedKotobaCount} Kotoba${
            linkedBunpouCount > 0 ? `, ${linkedBunpouCount} Bunpou` : ''
          } · Kategori: ${categories.join(', ') || 'Umum'}.`,
          jp: `日記エントリ（${status}）· 関連語彙 ${linkedKotobaCount}件${
            linkedBunpouCount > 0 ? ` / 文法 ${linkedBunpouCount}件` : ''
          } · カテゴリ: ${categories.join(' / ') || '一般'}。`,
        },
        x: pos.x,
        y: pos.y,
      });

      addEdge('hub-nikki-mainichi', nodeId, 'hub-link');

      for (const rel of kotobaRels) {
        if (visibleKotobaIds.has(rel.id)) {
          addEdge(nodeId, `kotoba:${rel.id}`, 'nikki-kotoba');
        }
      }
      for (const rel of bunpouRels) {
        if (visibleBunpouIds.has(rel.id)) {
          addEdge(nodeId, `bunpou:${rel.id}`, 'nikki-bunpou');
        }
      }
    });

    // 2. Kotoba & Context DB nodes (outer orbit, bridges near center)
    let bridgeIdx = 0;
    visibleKotobaPages.forEach((page, idx) => {
      const titleProp = getFirstTitleProperty(page.properties, ['Kata (JP)', 'Name', 'Title']);
      const word = getPlainText(titleProp) || '語彙';
      const hiragana = getPlainText(page.properties['Bacaan / Hiragana']?.rich_text);
      const romaji = getPlainText(page.properties['Romaji']?.rich_text);
      const meaningId = getPlainText(page.properties['Arti (ID)']?.rich_text);
      const jlpt = page.properties['Level JLPT']?.select?.name;
      const wordType = page.properties['Jenis Kata']?.select?.name;
      const contexts = (page.properties['Konteks']?.multi_select ?? [])
        .map((c) => c.name ?? '')
        .filter(Boolean);
      const nikkiRels = page.properties['Dipakai di Nikki']?.relation ?? [];
      const linkedNikkiSet = new Set(
        nikkiRels.map((r) => r.id).filter((id) => allowedNikkiIds.has(id))
      );

      // Include edges discovered from Nikki's "Kotoba Kunci" direction too
      for (const np of nikkiPages) {
        if ((np.properties['Kotoba Kunci']?.relation ?? []).some((r) => r.id === page.id)) {
          linkedNikkiSet.add(np.id);
        }
      }
      const linkedNikkiIds = Array.from(linkedNikkiSet);

      const isBridge = linkedNikkiIds.length >= 2;
      const pos = isBridge
        ? radialPosition(bridgeIdx++, Math.max(1, 3), 0.12, 0.22, -Math.PI / 2)
        : radialPosition(idx, visibleKotobaPages.length, 0.39, 0.37, Math.PI / 7);

      const nodeId = `kotoba:${page.id}`;

      nodes.push({
        id: nodeId,
        label: word,
        sublabel: romaji || hiragana,
        group: 'kotoba',
        topic: contexts[0] ?? 'Japanese & Career',
        notionUrl: sanitizeNotionUrl(page.url),
        meta: {
          hiragana,
          romaji,
          meaningId,
          jlpt,
          wordType,
          categories: contexts,
          connectionCount: linkedNikkiIds.length,
        },
        summary: {
          en: `${word}${hiragana || romaji ? ` (${hiragana || romaji})` : ''} — ${
            meaningId || 'Vocabulary node'
          } · ${jlpt ?? 'JP'} · Used in ${linkedNikkiIds.length} Nikki entr${
            linkedNikkiIds.length === 1 ? 'y' : 'ies'
          }.`,
          id: `${word}${hiragana || romaji ? ` (${hiragana || romaji})` : ''} — ${
            meaningId || 'Node kosakata'
          } · ${jlpt ?? 'JP'} · Dipakai di ${linkedNikkiIds.length} entri Nikki.`,
          jp: `${word}${hiragana || romaji ? `（${hiragana || romaji}）` : ''}— ${
            meaningId || '語彙ノード'
          } · ${jlpt ?? 'JP'} · 日記 ${linkedNikkiIds.length}件で使用。`,
        },
        x: pos.x,
        y: pos.y,
      });

      for (const nikkiId of linkedNikkiIds) {
        addEdge(`nikki:${nikkiId}`, nodeId, 'nikki-kotoba');
      }
    });

    // 3. Bunpou Quick Guide DB nodes (Phase 2 — automatically included when linked)
    visibleBunpouPages.forEach((page, idx) => {
      const titleProp = getFirstTitleProperty(page.properties, [
        'Pola Bunpou',
        'Bunpou',
        'Name',
        'Title',
      ]);
      const pattern = getPlainText(titleProp) || '文法';
      const meaningId =
        getPlainText(page.properties['Arti / Fungsi']?.rich_text) ||
        getPlainText(page.properties['Arti (ID)']?.rich_text);
      const jlpt = page.properties['Level JLPT']?.select?.name;
      const nikkiRels = page.properties['Dipakai di Nikki']?.relation ?? [];
      const linkedNikkiSet = new Set(
        nikkiRels.map((r) => r.id).filter((id) => allowedNikkiIds.has(id))
      );

      for (const np of nikkiPages) {
        if ((np.properties['Bunpou Dipakai']?.relation ?? []).some((r) => r.id === page.id)) {
          linkedNikkiSet.add(np.id);
        }
      }
      const linkedNikkiIds = Array.from(linkedNikkiSet);

      const pos = radialPosition(idx, visibleBunpouPages.length, 0.34, 0.34, -Math.PI / 4);
      const nodeId = `bunpou:${page.id}`;

      nodes.push({
        id: nodeId,
        label: pattern.length > 16 ? `${pattern.slice(0, 15)}…` : pattern,
        sublabel: jlpt ?? 'Bunpou',
        group: 'bunpou',
        topic: 'Bunpou',
        notionUrl: sanitizeNotionUrl(page.url),
        meta: {
          meaningId,
          jlpt,
          categories: ['Bunpou'],
          connectionCount: linkedNikkiIds.length,
        },
        summary: {
          en: `${pattern} — ${meaningId || 'Grammar pattern'} · ${jlpt ?? 'JP'} · Used in ${
            linkedNikkiIds.length
          } Nikki entr${linkedNikkiIds.length === 1 ? 'y' : 'ies'}.`,
          id: `${pattern} — ${meaningId || 'Pola tata bahasa'} · ${jlpt ?? 'JP'} · Dipakai di ${
            linkedNikkiIds.length
          } entri Nikki.`,
          jp: `${pattern} — ${meaningId || '文法パターン'} · ${jlpt ?? 'JP'} · 日記 ${
            linkedNikkiIds.length
          }件で使用。`,
        },
        x: pos.x,
        y: pos.y,
      });

      if (linkedNikkiIds.length > 0) {
        for (const nikkiId of linkedNikkiIds) {
          addEdge(`nikki:${nikkiId}`, nodeId, 'nikki-bunpou');
        }
      } else {
        addEdge('hub-nikki-mainichi', nodeId, 'hub-link');
      }
    });

    const categories = Array.from(
      new Set(nodes.flatMap((n) => n.meta?.categories ?? []).filter(Boolean))
    );

      const result: NotionGraphApiResult = {
        status: 200,
        cacheControl:
          isAuthenticatedEmbed || forceRefresh
            ? 'private, no-store'
            : 'public, s-maxage=15, stale-while-revalidate=60',
        body: {
          source: 'notion-live',
          scope: isAuthenticatedEmbed ? 'private-embed' : 'public',
          syncedAt: new Date().toISOString(),
          stats: {
            nikkiCount: nikkiPages.length,
            kotobaCount: visibleKotobaPages.length,
            bunpouCount: visibleBunpouPages.length,
            edgeCount: edges.length,
          },
          categories,
          nodes,
          edges,
        },
      };

      if (!isAuthenticatedEmbed) {
        cachedPublicResult = {
          expiresAt: Date.now() + PUBLIC_CACHE_TTL_MS,
          result,
        };
      }

      return result;
    } catch (err) {
      if (err instanceof NotionUpstreamError) {
        if (err.status === 401 && process.env.NODE_ENV !== 'production') {
          const now = Date.now();
          if (now - lastDevAuthWarnAt > 60_000) {
            lastDevAuthWarnAt = now;
            console.warn(
              '[notion-graph] Notion returned 401 (unauthorized). Update NOTION_TOKEN in Settings -> Secrets.'
            );
          }
        } else {
          console.error(`[notion-graph] Notion upstream error: ${err.status} (${err.code})`);
        }
        return {
          status: 502,
          cacheControl: 'no-store',
          body: {
            error: 'Unable to sync Notion databases at this time.',
            reason: err.code,
            upstreamStatus: err.status,
          },
        };
      }
      console.error('[notion-graph] Sync error:', err instanceof Error ? err.message : 'Unknown');
      return {
        status: 502,
        cacheControl: 'no-store',
        body: {
          error: 'Unable to sync Notion databases at this time.',
          reason: 'network_error',
        },
      };
    }
  };

  if (!isAuthenticatedEmbed) {
    const promise = executeFetch().finally(() => {
      if (inflightPublicPromise === promise) {
        inflightPublicPromise = null;
      }
    });
    inflightPublicPromise = promise;
    return await promise;
  }

  return await executeFetch();
}

/**
 * Vercel Serverless Function entrypoint (GET /api/notion-graph).
 */
export async function GET(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const providedToken = request.headers.get('x-graph-embed-token') ?? '';
  const forceRefresh = url.searchParams.get('refresh') === '1';
  const forwardedFor = request.headers.get('x-forwarded-for') ?? '';
  const clientIp =
    request.headers.get('x-real-ip') ||
    forwardedFor.split(',')[0]?.trim() ||
    'vercel-client';

  const result = await buildNotionGraphResponse(providedToken, { forceRefresh, clientIp });

  const headers: Record<string, string> = {
    'Cache-Control': result.cacheControl,
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none';",
  };
  if (result.retryAfter) {
    headers['Retry-After'] = String(result.retryAfter);
  }

  return Response.json(result.body, {
    status: result.status,
    headers,
  });
}
