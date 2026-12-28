import { LocalizedText } from './portfolioData';

export interface NotionGraphNodeMeta {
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
}

export interface NotionGraphNode {
  id: string;
  label: string;
  sublabel?: string;
  group: 'hub' | 'nikki' | 'kotoba' | 'bunpou';
  topic: string;
  notionUrl?: string;
  meta?: NotionGraphNodeMeta;
  summary: LocalizedText;
  x: number;
  y: number;
}

export interface NotionGraphEdge {
  source: string;
  target: string;
  kind: 'hub-link' | 'nikki-kotoba' | 'nikki-bunpou';
}

export interface NotionGraphPayload {
  source: 'notion-live' | 'poc-snapshot';
  scope: 'public' | 'private-embed';
  syncedAt: string;
  stats: {
    nikkiCount: number;
    kotobaCount: number;
    bunpouCount?: number;
    edgeCount: number;
  };
  categories: string[];
  nodes: NotionGraphNode[];
  edges: NotionGraphEdge[];
}

export function isSafeNotionUrl(raw: string | undefined): raw is string {
  if (!raw) return false;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    return (
      host === 'notion.so' ||
      host === 'www.notion.so' ||
      host === 'app.notion.com' ||
      host.endsWith('.notion.site')
    );
  } catch {
    return false;
  }
}

/**
 * Real POC Snapshot extracted from ~日記毎日 Hub (436d06b0-4092-8189-8db2-fd9489475f01)
 * Linking 📖 Nikki Mainichi DB <-> 🔑 Kotoba & Context DB (+ Bunpou Quick Guide DB ready).
 * Highlights 「面接」 as a multi-entry bridge node connecting 2 Nikki entries.
 */
export const NOTION_GRAPH_POC_SNAPSHOT: NotionGraphPayload = {
  source: 'poc-snapshot',
  scope: 'private-embed',
  syncedAt: '2026-12-14T09:22:00.000Z',
  stats: {
    nikkiCount: 3,
    kotobaCount: 12,
    bunpouCount: 0,
    edgeCount: 16,
  },
  categories: ['Head Thoughts', 'Mensetsu Prep', 'Past / Memory', 'Slice of Life', 'Working'],
  nodes: [
    {
      id: 'hub-nikki-mainichi',
      label: '~日記毎日 Hub',
      sublabel: 'Notion Root',
      group: 'hub',
      topic: 'All',
      notionUrl: 'https://app.notion.com/p/rmdhn-learnings/Hub-436d06b0409281898db2fd9489475f01',
      summary: {
        en: 'Central Notion Hub connecting daily Japanese journals (Nikki Mainichi DB) and vocabulary nodes (Kotoba & Context DB).',
        id: 'Hub utama Notion yang menghubungkan jurnal harian Jepang (Nikki Mainichi DB) dan kosakata (Kotoba & Context DB).',
        jp: '日記毎日DBと語彙・文脈DBを双方向リンクで統合する中枢ハブ。',
      },
      x: 0.5,
      y: 0.52,
    },
    // --- 📖 Nikki Mainichi DB (3 Entries) ---
    {
      id: 'nikki:436d06b0-4092-8049-968e-f3d5dc6dab7e',
      label: '昨日の金曜日の面接として',
      sublabel: '2026-12-14',
      group: 'nikki',
      topic: 'Past / Memory',
      notionUrl: 'https://app.notion.com/p/436d06b040928049968ef3d5dc6dab7e',
      meta: {
        status: 'Draft',
        published: true,
        mensetsuRelevant: true,
        date: '2026-12-14',
        categories: ['Past / Memory', 'Mensetsu Prep'],
        connectionCount: 4,
      },
      summary: {
        en: 'Published Nikki · Reflection after Sankyo 1st-round interview · Linked to 4 Kotoba (面接, 昨日, 金曜日, 良い).',
        id: 'Nikki Publish · Refleksi setelah wawancara tahap 1 Sankyo · Terhubung ke 4 Kotoba (面接, 昨日, 金曜日, 良い).',
        jp: '公開日記 · 三協一次面接の振り返り · 4語彙（面接・昨日・金曜日・良い）と接続。',
      },
      x: 0.3,
      y: 0.36,
    },
    {
      id: 'nikki:436d06b0-4092-80f9-a636-de0c93e342dd',
      label: '今日よくメールチェックした',
      sublabel: '2026-12-14',
      group: 'nikki',
      topic: 'Head Thoughts',
      notionUrl: 'https://app.notion.com/p/436d06b0409280f9a636de0c93e342dd',
      meta: {
        status: 'Draft',
        published: false,
        mensetsuRelevant: false,
        date: '2026-12-14',
        categories: ['Head Thoughts', 'Working'],
        connectionCount: 8,
      },
      summary: {
        en: 'Draft Nikki · Checking email anxiously while waiting for interview results · Linked to 8 Kotoba (shared bridge: 面接).',
        id: 'Nikki Draft · Sering mengecek email sambil menunggu hasil wawancara · Terhubung ke 8 Kotoba (jembatan: 面接).',
        jp: '下書き日記 · 面接結果待ちでメール確認を繰り返した気持ち · 8語彙と接続（面接で他日記と連結）。',
      },
      x: 0.69,
      y: 0.42,
    },
    {
      id: 'nikki:436d06b0-4092-800a-85d9-c70a0be8b872',
      label: '電車は全く嫌いです',
      sublabel: '2026-12-14',
      group: 'nikki',
      topic: 'Slice of Life',
      notionUrl: 'https://app.notion.com/p/436d06b04092800a85d9c70a0be8b872',
      meta: {
        status: 'Draft',
        published: false,
        mensetsuRelevant: false,
        date: '2026-12-14',
        categories: ['Slice of Life'],
        connectionCount: 1,
      },
      summary: {
        en: 'Draft Nikki · Everyday commuting frustration · Linked to 1 Kotoba (電車).',
        id: 'Nikki Draft · Cerita keseharian tentang naik kereta · Terhubung ke 1 Kotoba (電車).',
        jp: '下書き日記 · 通勤電車に関する日常メモ · 1語彙（電車）と接続。',
      },
      x: 0.36,
      y: 0.74,
    },
    // --- 🔑 Kotoba & Context DB (12 Entries, ★ 面接 is the Bridge Node) ---
    {
      id: 'kotoba:436d06b0-4092-813a-9041-dbe3b07f05a7',
      label: '面接',
      sublabel: 'mensetsu · N3',
      group: 'kotoba',
      topic: 'Mensetsu Prep',
      notionUrl: 'https://app.notion.com/p/436d06b04092813a9041dbe3b07f05a7',
      meta: {
        hiragana: 'めんせつ',
        romaji: 'mensetsu',
        meaningId: 'Wawancara (kerja)',
        jlpt: 'N3',
        wordType: 'Kata Benda (名詞)',
        categories: ['Mensetsu Prep', 'Past / Memory'],
        connectionCount: 2,
      },
      summary: {
        en: '★ Bridge Node · 面接 (めんせつ) — Job interview · Shared across 2 Nikki entries.',
        id: '★ Bridge Node · 面接 (めんせつ) — Wawancara kerja · Dipakai di 2 entri Nikki sekaligus.',
        jp: '★ ブリッジ語彙 · 面接（めんせつ）— 就職面接 · 2件の日記エントリを横断接続。',
      },
      x: 0.5,
      y: 0.24,
    },
    {
      id: 'kotoba:436d06b0-4092-813d-ae2e-cc7a12f75852',
      label: '昨日',
      sublabel: 'kinou · N5',
      group: 'kotoba',
      topic: 'Past / Memory',
      notionUrl: 'https://app.notion.com/p/436d06b04092813dae2ecc7a12f75852',
      meta: {
        hiragana: 'きのう',
        romaji: 'kinou',
        meaningId: 'Kemarin',
        jlpt: 'N5',
        wordType: 'Kata Benda (名詞)',
        categories: ['Past / Memory'],
        connectionCount: 1,
      },
      summary: {
        en: '昨日 (きのう) — Yesterday · JLPT N5 · Used in 1 Nikki entry.',
        id: '昨日 (きのう) — Kemarin · JLPT N5 · Dipakai di 1 entri Nikki.',
        jp: '昨日（きのう）— 昨日 · N5 · 日記1件で使用。',
      },
      x: 0.16,
      y: 0.22,
    },
    {
      id: 'kotoba:436d06b0-4092-81b8-9ed3-d6a489c30b42',
      label: '金曜日',
      sublabel: 'kinyoubi · N5',
      group: 'kotoba',
      topic: 'Past / Memory',
      notionUrl: 'https://app.notion.com/p/436d06b0409281b89ed3d6a489c30b42',
      meta: {
        hiragana: 'きんようび',
        romaji: 'kinyoubi',
        meaningId: 'Hari Jumat',
        jlpt: 'N5',
        wordType: 'Kata Benda (名詞)',
        categories: ['Past / Memory'],
        connectionCount: 1,
      },
      summary: {
        en: '金曜日 (きんようび) — Friday · JLPT N5 · Used in 1 Nikki entry.',
        id: '金曜日 (きんようび) — Hari Jumat · JLPT N5 · Dipakai di 1 entri Nikki.',
        jp: '金曜日（きんようび）— 金曜日 · N5 · 日記1件で使用。',
      },
      x: 0.13,
      y: 0.41,
    },
    {
      id: 'kotoba:436d06b0-4092-8147-8ced-dd41977d4cee',
      label: '良い',
      sublabel: 'yoi / ii · N5',
      group: 'kotoba',
      topic: 'Past / Memory',
      notionUrl: 'https://app.notion.com/p/436d06b0409281478ceddd41977d4cee',
      meta: {
        hiragana: 'よい / いい',
        romaji: 'yoi / ii',
        meaningId: 'Baik; bagus',
        jlpt: 'N5',
        wordType: 'Kata Sifat (形容詞)',
        categories: ['Past / Memory'],
        connectionCount: 1,
      },
      summary: {
        en: '良い (よい / いい) — Good · JLPT N5 · Used in 1 Nikki entry.',
        id: '良い (よい / いい) — Baik; bagus · JLPT N5 · Dipakai di 1 entri Nikki.',
        jp: '良い（よい／いい）— 良い · N5 · 日記1件で使用。',
      },
      x: 0.29,
      y: 0.16,
    },
    {
      id: 'kotoba:436d06b0-4092-8189-a452-d8b17a3c4b6f',
      label: 'メールチェック',
      sublabel: 'meeru chekku',
      group: 'kotoba',
      topic: 'Working',
      notionUrl: 'https://app.notion.com/p/436d06b040928189a452d8b17a3c4b6f',
      meta: {
        hiragana: 'めーるちぇっく',
        romaji: 'meeru chekku',
        meaningId: 'Mengecek email',
        jlpt: 'Tech / Katakana',
        wordType: 'Katakana / IT',
        categories: ['Mensetsu Prep', 'Working'],
        connectionCount: 1,
      },
      summary: {
        en: 'メールチェック — Checking email · Tech / Katakana · Used in 1 Nikki entry.',
        id: 'メールチェック — Mengecek email · Katakana / IT · Dipakai di 1 entri Nikki.',
        jp: 'メールチェック — メール確認 · カタカナ/IT · 日記1件で使用。',
      },
      x: 0.72,
      y: 0.16,
    },
    {
      id: 'kotoba:436d06b0-4092-8173-ad19-c89609f9a988',
      label: '結果',
      sublabel: 'kekka · N3',
      group: 'kotoba',
      topic: 'Mensetsu Prep',
      notionUrl: 'https://app.notion.com/p/436d06b040928173ad19c89609f9a988',
      meta: {
        hiragana: 'けっか',
        romaji: 'kekka',
        meaningId: 'Hasil',
        jlpt: 'N3',
        wordType: 'Kata Benda (名詞)',
        categories: ['Mensetsu Prep', 'Head Thoughts'],
        connectionCount: 1,
      },
      summary: {
        en: '結果 (けっか) — Result · JLPT N3 · Used in 1 Nikki entry.',
        id: '結果 (けっか) — Hasil · JLPT N3 · Dipakai di 1 entri Nikki.',
        jp: '結果（けっか）— 結果 · N3 · 日記1件で使用。',
      },
      x: 0.86,
      y: 0.24,
    },
    {
      id: 'kotoba:436d06b0-4092-8130-9f18-f88fceeda8e4',
      label: '楽しみ',
      sublabel: 'tanoshimi · N4',
      group: 'kotoba',
      topic: 'Head Thoughts',
      notionUrl: 'https://app.notion.com/p/436d06b0409281309f18f88fceeda8e4',
      meta: {
        hiragana: 'たのしみ',
        romaji: 'tanoshimi',
        meaningId: 'Kesenangan; hal yang dinantikan',
        jlpt: 'N4',
        wordType: 'Kata Benda (名詞)',
        categories: ['Head Thoughts', 'Mensetsu Prep'],
        connectionCount: 1,
      },
      summary: {
        en: '楽しみ (たのしみ) — Looking forward to · JLPT N4 · Used in 1 Nikki entry.',
        id: '楽しみ (たのしみ) — Kesenangan; hal yang dinantikan · JLPT N4 · Dipakai di 1 entri Nikki.',
        jp: '楽しみ（たのしみ）— 期待・楽しみ · N4 · 日記1件で使用。',
      },
      x: 0.89,
      y: 0.42,
    },
    {
      id: 'kotoba:436d06b0-4092-81a3-b6cd-c066b33ee3d6',
      label: '心',
      sublabel: 'kokoro · N4',
      group: 'kotoba',
      topic: 'Head Thoughts',
      notionUrl: 'https://app.notion.com/p/436d06b0409281a3b6cdc066b33ee3d6',
      meta: {
        hiragana: 'こころ',
        romaji: 'kokoro',
        meaningId: 'Hati; perasaan',
        jlpt: 'N4',
        wordType: 'Kata Benda (名詞)',
        categories: ['Head Thoughts'],
        connectionCount: 1,
      },
      summary: {
        en: '心 (こころ) — Heart; feeling · JLPT N4 · Used in 1 Nikki entry.',
        id: '心 (こころ) — Hati; perasaan · JLPT N4 · Dipakai di 1 entri Nikki.',
        jp: '心（こころ）— 心・気持ち · N4 · 日記1件で使用。',
      },
      x: 0.87,
      y: 0.61,
    },
    {
      id: 'kotoba:436d06b0-4092-81a6-b080-c873ae12e73c',
      label: '不安',
      sublabel: 'fuan · N3',
      group: 'kotoba',
      topic: 'Head Thoughts',
      notionUrl: 'https://app.notion.com/p/436d06b0409281a6b080c873ae12e73c',
      meta: {
        hiragana: 'ふあん',
        romaji: 'fuan',
        meaningId: 'Cemas; gelisah; khawatir',
        jlpt: 'N3',
        wordType: 'Kata Sifat (形容詞)',
        categories: ['Head Thoughts', 'Mensetsu Prep'],
        connectionCount: 1,
      },
      summary: {
        en: '不安 (ふあん) — Anxious; uneasy · JLPT N3 · Used in 1 Nikki entry.',
        id: '不安 (ふあん) — Cemas; gelisah; khawatir · JLPT N3 · Dipakai di 1 entri Nikki.',
        jp: '不安（ふあん）— 不安・心配 · N3 · 日記1件で使用。',
      },
      x: 0.77,
      y: 0.77,
    },
    {
      id: 'kotoba:436d06b0-4092-81bf-b8b1-ddbb8f1cac5f',
      label: '気になる',
      sublabel: 'ki ni naru · N3',
      group: 'kotoba',
      topic: 'Head Thoughts',
      notionUrl: 'https://app.notion.com/p/436d06b0409281bfb8b1ddbb8f1cac5f',
      meta: {
        hiragana: 'きになる',
        romaji: 'ki ni naru',
        meaningId: 'Penasaran; kepikiran; mengganjal di hati',
        jlpt: 'N3',
        wordType: 'Frasa',
        categories: ['Head Thoughts', 'Mensetsu Prep'],
        connectionCount: 1,
      },
      summary: {
        en: '気になる (きになる) — On one’s mind; curious · JLPT N3 · Used in 1 Nikki entry.',
        id: '気になる (きになる) — Penasaran; kepikiran · JLPT N3 · Dipakai di 1 entri Nikki.',
        jp: '気になる（きになる）— 気がかり・関心がある · N3 · 日記1件で使用。',
      },
      x: 0.62,
      y: 0.83,
    },
    {
      id: 'kotoba:436d06b0-4092-813a-aac3-fa73d6a01c1b',
      label: '混ぜる',
      sublabel: 'mazeru · N3',
      group: 'kotoba',
      topic: 'Head Thoughts',
      notionUrl: 'https://app.notion.com/p/436d06b04092813aaac3fa73d6a01c1b',
      meta: {
        hiragana: 'まぜる',
        romaji: 'mazeru',
        meaningId: 'Mencampur (transitif; intransitif: 混ざる)',
        jlpt: 'N3',
        wordType: 'Kata Kerja (動詞)',
        categories: ['Head Thoughts'],
        connectionCount: 1,
      },
      summary: {
        en: '混ぜる (まぜる) — To mix (transitive) · JLPT N3 · Used in 1 Nikki entry.',
        id: '混ぜる (まぜる) — Mencampur (transitif) · JLPT N3 · Dipakai di 1 entri Nikki.',
        jp: '混ぜる（まぜる）— 他動詞：混ぜる · N3 · 日記1件で使用。',
      },
      x: 0.56,
      y: 0.69,
    },
    {
      id: 'kotoba:436d06b0-4092-800e-89e9-f909d796d6f8',
      label: '電車',
      sublabel: 'densha · N5',
      group: 'kotoba',
      topic: 'Slice of Life',
      notionUrl: 'https://app.notion.com/p/436d06b04092800e89e9f909d796d6f8',
      meta: {
        hiragana: 'でんしゃ',
        romaji: 'densha',
        meaningId: 'Kereta',
        jlpt: 'N5',
        wordType: 'Kata Benda (名詞)',
        categories: ['Slice of Life'],
        connectionCount: 1,
      },
      summary: {
        en: '電車 (でんしゃ) — Train · JLPT N5 · Used in 1 Nikki entry.',
        id: '電車 (でんしゃ) — Kereta · JLPT N5 · Dipakai di 1 entri Nikki.',
        jp: '電車（でんしゃ）— 電車 · N5 · 日記1件で使用。',
      },
      x: 0.18,
      y: 0.82,
    },
  ],
  edges: [
    // Hub -> Nikki
    { source: 'hub-nikki-mainichi', target: 'nikki:436d06b0-4092-8049-968e-f3d5dc6dab7e', kind: 'hub-link' },
    { source: 'hub-nikki-mainichi', target: 'nikki:436d06b0-4092-80f9-a636-de0c93e342dd', kind: 'hub-link' },
    { source: 'hub-nikki-mainichi', target: 'nikki:436d06b0-4092-800a-85d9-c70a0be8b872', kind: 'hub-link' },
    // Nikki 1 (昨日の金曜日の面接として) <-> Kotoba
    { source: 'nikki:436d06b0-4092-8049-968e-f3d5dc6dab7e', target: 'kotoba:436d06b0-4092-813a-9041-dbe3b07f05a7', kind: 'nikki-kotoba' },
    { source: 'nikki:436d06b0-4092-8049-968e-f3d5dc6dab7e', target: 'kotoba:436d06b0-4092-813d-ae2e-cc7a12f75852', kind: 'nikki-kotoba' },
    { source: 'nikki:436d06b0-4092-8049-968e-f3d5dc6dab7e', target: 'kotoba:436d06b0-4092-81b8-9ed3-d6a489c30b42', kind: 'nikki-kotoba' },
    { source: 'nikki:436d06b0-4092-8049-968e-f3d5dc6dab7e', target: 'kotoba:436d06b0-4092-8147-8ced-dd41977d4cee', kind: 'nikki-kotoba' },
    // Nikki 2 (今日よくメールチェックした) <-> Kotoba (shares 面接!)
    { source: 'nikki:436d06b0-4092-80f9-a636-de0c93e342dd', target: 'kotoba:436d06b0-4092-813a-9041-dbe3b07f05a7', kind: 'nikki-kotoba' },
    { source: 'nikki:436d06b0-4092-80f9-a636-de0c93e342dd', target: 'kotoba:436d06b0-4092-8189-a452-d8b17a3c4b6f', kind: 'nikki-kotoba' },
    { source: 'nikki:436d06b0-4092-80f9-a636-de0c93e342dd', target: 'kotoba:436d06b0-4092-8173-ad19-c89609f9a988', kind: 'nikki-kotoba' },
    { source: 'nikki:436d06b0-4092-80f9-a636-de0c93e342dd', target: 'kotoba:436d06b0-4092-8130-9f18-f88fceeda8e4', kind: 'nikki-kotoba' },
    { source: 'nikki:436d06b0-4092-80f9-a636-de0c93e342dd', target: 'kotoba:436d06b0-4092-81a3-b6cd-c066b33ee3d6', kind: 'nikki-kotoba' },
    { source: 'nikki:436d06b0-4092-80f9-a636-de0c93e342dd', target: 'kotoba:436d06b0-4092-81a6-b080-c873ae12e73c', kind: 'nikki-kotoba' },
    { source: 'nikki:436d06b0-4092-80f9-a636-de0c93e342dd', target: 'kotoba:436d06b0-4092-81bf-b8b1-ddbb8f1cac5f', kind: 'nikki-kotoba' },
    { source: 'nikki:436d06b0-4092-80f9-a636-de0c93e342dd', target: 'kotoba:436d06b0-4092-813a-aac3-fa73d6a01c1b', kind: 'nikki-kotoba' },
    // Nikki 3 (電車は全く嫌いです) <-> Kotoba
    { source: 'nikki:436d06b0-4092-800a-85d9-c70a0be8b872', target: 'kotoba:436d06b0-4092-800e-89e9-f909d796d6f8', kind: 'nikki-kotoba' },
  ],
};
