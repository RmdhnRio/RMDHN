import { LocalizedText, SOCIAL_LINKS } from './portfolioData';

export interface TradeoffOption {
  label: LocalizedText;
  verdict: LocalizedText;
  chosen: boolean;
  summary: LocalizedText;
  pros: {
    en: string[];
    id: string[];
    jp: string[];
  };
  constraints: {
    en: string[];
    id: string[];
    jp: string[];
  };
  diagram: string;
}

export interface TradeoffDecision {
  id: string;
  title: LocalizedText;
  context: LocalizedText;
  responsibility: LocalizedText;
  optionA: TradeoffOption;
  optionB: TradeoffOption;
}

export const FEATURED_TRADEOFFS: TradeoffDecision[] = [
  {
    id: 'seo-prerender-vs-ssr',
    title: {
      en: 'SEO Crawling: Build-Time Prerender vs. Full SSR Rewrite',
      id: 'SEO Crawler: Prerender Build-Time vs. Migrasi SSR Penuh',
      jp: 'SEO対策：ビルド時プリレンダー vs. フルSSR移行',
    },
    context: {
      en: 'Standard Vite CSR returned an empty HTML shell to crawlers and link scrapers, hiding Rio’s profile, resume, and project links.',
      id: 'Vite CSR standar hanya mengirim shell HTML kosong ke crawler dan scraper tautan, sehingga profil, resume, dan daftar proyek tidak terbaca.',
      jp: '通常のVite CSRでは検索クローラーやSNSカード取得時に空のHTMLシェルしか返らず、経歴や制作実績が認識されませんでした。',
    },
    responsibility: {
      en: 'Solo ownership: route metadata registry, Vite closeBundle prerenderer, escaped JSON-LD @graph, sitemap.xml, llms.txt, and genuine HTTP 404.',
      id: 'Tanggung jawab penuh: registri metadata rute, plugin prerender Vite, JSON-LD @graph ter-escape, sitemap.xml, llms.txt, dan HTTP 404 asli.',
      jp: '単独担当：ルート別メタデータ設計、Viteプリレンダープラグイン、JSON-LD出力、sitemap.xml・llms.txt・404.html生成を一貫実装。',
    },
    optionA: {
      chosen: true,
      label: {
        en: 'Approach A · Vite Prerender + Clean URLs (Chosen)',
        id: 'Pendekatan A · Vite Prerender + Clean URLs (Dipilih)',
        jp: 'アプローチ A · Viteプリレンダー＋クリーンURL（採用）',
      },
      verdict: {
        en: 'Selected for zero runtime server cost and immediate WebGL compatibility',
        id: 'Dipilih karena biaya server nol dan kompatibilitas langsung dengan WebGL',
        jp: 'サーバーコストゼロかつ既存Three.js構成を崩さず即導入できるため採用',
      },
      summary: {
        en: 'Injects per-route OpenGraph, JSON-LD, and crawler-readable static content during build while keeping static Vercel CDN speed and real 404.html.',
        id: 'Menyuntikkan OpenGraph, JSON-LD, dan konten statis terbaca crawler saat build dengan kecepatan CDN statis Vercel dan 404.html asli.',
        jp: 'ビルド時に各ルートのOGP・JSON-LD・静的HTMLを埋め込み、Vercel CDNの高速配信と正規404応答を両立します。',
      },
      pros: {
        en: [
          'Instant static HTML per route (/, /projects, /notes, /social, /about, /404)',
          'Zero server cold starts; preserves Three.js + Lenis client architecture cleanly',
          'Single shared metadata source keeps build-time HTML and runtime head in sync',
        ],
        id: [
          'HTML statis instan untuk tiap rute (/, /projects, /notes, /social, /about, /404)',
          'Tanpa cold start server; mempertahankan arsitektur Three.js + Lenis dengan rapi',
          'Satu sumber metadata menjaga keselarasan HTML build-time dan runtime browser',
        ],
        jp: [
          '各主要ルートおよび404.htmlを静的HTMLとして即時配信可能',
          'サーバーコールドスタート不要で、既存のThree.js／Lenis資産を維持',
          '単一のメタデータ定義によりビルド時と実行時の乖離を防止',
        ],
      },
      constraints: {
        en: [
          'Best suited for portfolio routes known at build time rather than user-generated dynamic pages',
        ],
        id: [
          'Paling ideal untuk rute portofolio yang sudah diketahui saat build, bukan halaman dinamis buatan pengguna',
        ],
        jp: [
          'ビルド時に確定するポートフォリオ向けルートに最適（動的なユーザー投稿ページには不向き）',
        ],
      },
      diagram: [
        '+------------------+   build   +-------------------------+',
        '| Route Meta Spec  | --------> | dist/index.html + OG    |',
        '| JSON-LD @graph   |           | dist/projects.html      |',
        '+------------------+           | dist/notes.html + 404   |',
        '                               +------------+------------+',
        '                                            v',
        '                               [ Vercel CDN · Real 404 ]',
      ].join('\n'),
    },
    optionB: {
      chosen: false,
      label: {
        en: 'Approach B · Full Next.js App Router Migration',
        id: 'Pendekatan B · Migrasi Penuh ke Next.js App Router',
        jp: 'アプローチ B · Next.js App Router への全面移行',
      },
      verdict: {
        en: 'Passed over — excessive migration overhead for a 5-route static portfolio',
        id: 'Dilewati — beban migrasi terlalu besar untuk portofolio 5 halaman',
        jp: '見送り — 5ルートのポートフォリオには移行コストが過大',
      },
      summary: {
        en: 'Rewriting the entire SPA to a full-stack SSR framework introduces hydration boundaries around WebGL/Lenis without improving static portfolio speed.',
        id: 'Menulis ulang seluruh SPA ke framework SSR menambah kompleksitas hidrasi di sekitar WebGL/Lenis tanpa keuntungan nyata untuk situs portofolio.',
        jp: 'Three.jsやLenis周囲に厳密なクライアント境界管理が増える一方、静的ポートフォリオではCDN配信以上の利点が限定的です。',
      },
      pros: {
        en: [
          'Built-in dynamic SSR and API route conventions for large multi-user apps',
          'Native image optimization pipeline out of the box',
        ],
        id: [
          'Konvensi SSR dinamis bawaan untuk aplikasi multi-pengguna berskala besar',
          'Pipeline optimasi gambar bawaan tersedia langsung',
        ],
        jp: [
          '大規模な動的Webアプリ向けのSSR・API規約が標準搭載',
          '画像最適化パイプラインが標準で利用可能',
        ],
      },
      constraints: {
        en: [
          'High refactor cost across Vite build tooling, Three.js canvases, and JIS print layouts',
          'Unnecessary server compute overhead for mostly static personal portfolio pages',
        ],
        id: [
          'Biaya refactor tinggi pada konfigurasi Vite, kanvas Three.js, dan layout cetak JIS',
          'Beban komputasi server yang tidak perlu untuk halaman portofolio statis',
        ],
        jp: [
          'Vite設定・3Dキャンバス・印刷レイアウト全体の大規模書き換えが必要',
          '静的比率の高い個人サイトに対してサーバー実行コストが過剰',
        ],
      },
      diagram: [
        '+------------------+  rewrite  +-------------------------+',
        '| Existing Vite    | === X ==> | Full SSR Runtime Server |',
        '| Three.js + Lenis |           | + Hydration Boundaries  |',
        '+------------------+           +-------------------------+',
        '  High migration risk for 5 known portfolio routes',
      ].join('\n'),
    },
  },
  {
    id: 'dual-mode-lazy-webgl',
    title: {
      en: '60-Second Scan: Adaptive Brief Mode vs. Always-On 3D',
      id: 'Pemindaian 60 Detik: Brief Mode Adaptif vs. 3D Selalu Aktif',
      jp: '60秒スキャン設計：適応型Briefモード vs. 常時3D描画',
    },
    context: {
      en: 'Hiring managers often review portfolios on mobile in under 60 seconds; forcing CRT boot animations and WebGL on small screens slows evaluation.',
      id: 'Perekrut sering meninjau portofolio lewat ponsel di bawah 60 detik; memaksa animasi CRT dan WebGL di layar kecil memperlambat evaluasi.',
      jp: '採用担当者はモバイル端末で60秒以内に経歴を確認するケースが多く、強制的な3Dロードや起動演出は離脱要因になります。',
    },
    responsibility: {
      en: 'Solo ownership: responsive viewport detection, React.lazy Three.js code-splitting, Digital Meishi card, and instant Console/Brief mode state sync.',
      id: 'Tanggung jawab penuh: deteksi viewport responsif, pemisahan kode React.lazy Three.js, kartu Digital Meishi, dan sinkronisasi mode Console/Brief.',
      jp: '単独担当：端末幅に応じた自動モード切替、Three.js遅延読み込み、デジタル名刺設計、即時モード切替UIを実装。',
    },
    optionA: {
      chosen: true,
      label: {
        en: 'Approach A · Mobile Brief Default + Lazy Desktop 3D (Chosen)',
        id: 'Pendekatan A · Brief Otomatis di Mobile + Lazy 3D Desktop (Dipilih)',
        jp: 'アプローチ A · モバイル自動Brief＋デスクトップ遅延3D（採用）',
      },
      verdict: {
        en: 'Selected to protect the signature desktop console while making mobile instant',
        id: 'Dipilih untuk menjaga gaya konsol desktop sekaligus membuat mobile super cepat',
        jp: 'デスクトップの独自世界観を守りつつモバイル閲覧を最速化するため採用',
      },
      summary: {
        en: 'Mobile (<768px) opens directly into a high-contrast Bento dossier without downloading Three.js; desktop launches Console Mode with a 1-click Brief toggle.',
        id: 'Mobile (<768px) langsung masuk ke dokumen Bento kontras tinggi tanpa mengunduh Three.js; desktop tetap membuka Console Mode dengan sakelar 1 klik.',
        jp: 'モバイル（768px未満）はThree.jsを読み込まず高コントラストなBrief表示で即座に閲覧でき、デスクトップは3D体験と1クリック切替を両立。',
      },
      pros: {
        en: [
          'Preserves full RMDHN 3D hardware identity on desktop screens',
          'Zero WebGL bundle execution on mobile or reduced-motion devices',
          'Recruiters access Digital Meishi, skills, and JIS PDF in 1 second',
        ],
        id: [
          'Mempertahankan identitas hardware 3D RMDHN secara utuh di desktop',
          'Nol eksekusi bundle WebGL di perangkat mobile atau reduced-motion',
          'Perekrut langsung melihat Digital Meishi, keahlian, dan PDF JIS dalam 1 detik',
        ],
        jp: [
          'デスクトップでの3D空間コンソール表現を妥協なく維持',
          'モバイルや視差軽減環境ではWebGL負荷を完全に回避',
          'デジタル名刺・技術一覧・履歴書PDFへ1秒で到達可能',
        ],
      },
      constraints: {
        en: [
          'Requires maintaining cohesive copy and actions across both Console and Brief layouts',
        ],
        id: [
          'Perlu menjaga konsistensi teks dan aksi di kedua tata letak Console dan Brief',
        ],
        jp: [
          'ConsoleモードとBriefモード双方で情報の一貫性を保つ設計が必要',
        ],
      },
      diagram: [
        '  [ Visitor ]',
        '       |',
        '       +--- (<768px Mobile) ---> [ Brief Bento · 0 WebGL ]',
        '       |',
        '       +--- (Desktop) ---------> [ Lazy Three.js Console ]',
        '                                      <-- 1-Click Switch -->',
      ].join('\n'),
    },
    optionB: {
      chosen: false,
      label: {
        en: 'Approach B · Always-On 3D Console Everywhere',
        id: 'Pendekatan B · Konsol 3D Selalu Aktif di Semua Perangkat',
        jp: 'アプローチ B · 全端末で常時3Dコンソールを描画',
      },
      verdict: {
        en: 'Passed over — hurts mobile battery, LCP, and 60-second recruiter scanning',
        id: 'Dilewati — membebani baterai mobile, LCP, dan kecepatan pindai perekrut',
        jp: '見送り — モバイル端末の負荷・LCP・採用確認速度が悪化',
      },
      summary: {
        en: 'Rendering full PBR Three.js scenes and onboarding gates on mobile phones inflates initial JS download and delays access to core contact details.',
        id: 'Merender adegan PBR Three.js penuh dan animasi pembuka di ponsel memperbesar unduhan JS awal serta menunda akses kontak utama.',
        jp: 'スマートフォンで常時PBR 3Dと起動画面を描画すると初期JS負荷が増大し、連絡先や経歴の確認が遅れます。',
      },
      pros: {
        en: [
          'Single uniform visual layout across every screen size',
        ],
        id: [
          'Satu tata letak visual tunggal di semua ukuran layar',
        ],
        jp: [
          '全画面サイズで単一レイアウトのみを保守すればよい',
        ],
      },
      constraints: {
        en: [
          'Heavy Three.js chunk parsed on low-power mobile devices',
          'Higher bounce risk for time-constrained recruiters scanning on mobile',
        ],
        id: [
          'Chunk Three.js berat diproses pada perangkat mobile berdaya rendah',
          'Risiko bounce lebih tinggi bagi perekrut sibuk yang membuka di ponsel',
        ],
        jp: [
          '省電力モバイル端末で重いThree.jsチャンクの解析が発生',
          '時間制約のある採用担当者の直帰リスクが上昇',
        ],
      },
      diagram: [
        '  [ Mobile + Desktop ] ---> [ Heavy 3D Chunk + Boot Gate ]',
        '                                |',
        '                                v',
        '                    Slow scan for mobile recruiters',
      ].join('\n'),
    },
  },
];

export type ErrorSimState = 'healthy' | 'webgl-lost' | 'api-timeout';

export interface EngineeringLogEntry {
  id: string;
  date: string;
  category: string;
  platform: 'GitHub' | 'Note' | 'Zenn' | 'Qiita';
  url?: string;
  noteId?: string;
  title: LocalizedText;
  summary: LocalizedText;
}

export const ENGINEERING_LOGS: EngineeringLogEntry[] = [
  {
    id: 'log-seo-prerender',
    date: '2026-12-07',
    category: 'SEO & Web Perf',
    platform: 'GitHub',
    url: 'https://github.com/RmdhnRio/RMDHN',
    title: {
      en: 'Shipped build-time SEO prerendering, JSON-LD @graph, llms.txt & Dual-Mode switch',
      id: 'Merilis prerender SEO build-time, JSON-LD @graph, llms.txt & Dual-Mode switch',
      jp: 'ビルド時SEOプリレンダー・JSON-LD・llms.txt・Dual-Mode切替を実装',
    },
    summary: {
      en: 'Replaced hash routing with clean Vercel URLs, added genuine 404.html, lazy-loaded Three.js, and defaulted mobile to a 60-second Brief Mode.',
      id: 'Mengganti hash routing ke clean URL Vercel, menambah 404.html asli, lazy-load Three.js, serta Brief Mode otomatis di perangkat mobile.',
      jp: 'ハッシュルーティングをクリーンURLへ移行し、正規404.html・Three.js遅延読み込み・モバイル向けBriefモード自動切替を整備。',
    },
  },
  {
    id: 'log-threejs-timer',
    date: '2026-12-06',
    category: 'WebGL / Three.js',
    platform: 'GitHub',
    url: 'https://github.com/RmdhnRio/RMDHN',
    title: {
      en: 'Migrated Three.js r187 animation loop from deprecated Clock & PCFSoftShadowMap',
      id: 'Migrasi loop animasi Three.js r187 dari Clock & PCFSoftShadowMap yang usang',
      jp: 'Three.js r187向けに非推奨Clock・PCFSoftShadowMapからTimer・PCFShadowMapへ移行',
    },
    summary: {
      en: 'Adopted THREE.Timer, THREE.PCFShadowMap, and import.meta.dirname in Vite 8 config for zero console warnings.',
      id: 'Mengadopsi THREE.Timer, THREE.PCFShadowMap, dan import.meta.dirname di konfigurasi Vite 8 tanpa peringatan konsol.',
      jp: 'THREE.Timerおよびimport.meta.dirnameへ全面移行し、コンソールおよびビルド時の警告をゼロ化。',
    },
  },
  {
    id: 'log-jlpt-study',
    date: '2026-11-30',
    category: 'Japanese Career',
    platform: 'Note',
    noteId: 'note-jlpt-n3-to-n2',
    title: {
      en: 'Documented JLPT N4 -> N3 & TOEIC 840 sprint workflow toward JLPT N2',
      id: 'Mendokumentasikan alur sprint JLPT N4 -> N3 & TOEIC 840 menuju JLPT N2',
      jp: '実務並行でのJLPT N4→N3・TOEIC 840達成メソッドとN2学習計画を整理',
    },
    summary: {
      en: 'Paired daily 60-minute grammar/kanji drills with writing Japanese architecture summaries for production engineering tickets.',
      id: 'Memadukan latihan tata bahasa/kanji 60 menit harian dengan menulis ringkasan arsitektur tiket kerja dalam bahasa Jepang.',
      jp: '毎日60分の文法・漢字演習に加え、実務チケットの設計要点を日本語で要約する習慣を記録。',
    },
  },
  {
    id: 'log-go-sp-migration',
    date: '2026-11-18',
    category: 'Go / Hexagonal',
    platform: 'Note',
    noteId: 'note-sp-to-go-hex',
    title: {
      en: 'Decomposing 5+ legacy .NET 3.5 SQL stored procedures into Go + GORM ports',
      id: 'Memecah 5+ stored procedure SQL .NET 3.5 legacy ke port Go + GORM',
      jp: '旧.NET 3.5のストアドプロシージャ5本以上をGo + GORMのポート設計へ分解',
    },
    summary: {
      en: 'Mapped implicit temp tables and transaction boundaries with shadow-verification queries across B2B Customer PO -> Sales Order flows.',
      id: 'Memetakan tabel temporer implisit dan batas transaksi menggunakan kueri verifikasi paralel pada alur B2B Customer PO -> Sales Order.',
      jp: '暗黙の一時テーブルとトランザクション境界を図式化し、旧出力との並行突合で安全な移行基盤を構築。',
    },
  },
  {
    id: 'log-dotnet8-mca',
    date: '2026-10-25',
    category: '.NET 8 / Docker',
    platform: 'Note',
    noteId: 'note-dotnet8-dapper',
    title: {
      en: 'Production lessons from Indomobil MCA (.NET 8 Clean Architecture + Dapper)',
      id: 'Catatan produksi Indomobil MCA (Clean Architecture .NET 8 + Dapper)',
      jp: 'Indomobil MCA本番リリース知見（.NET 8 Clean Architecture × Dapper × Docker）',
    },
    summary: {
      en: 'Enforced 4-layer Domain/Application isolation with raw T-SQL Dapper queries, Microsoft Graph OneDrive blobs, and tag-based Jenkins deploys.',
      id: 'Menerapkan isolasi 4-layer Domain/Application dengan Dapper T-SQL, penyimpanan OneDrive Graph API, dan deploy Jenkins berbasis tag.',
      jp: '4層分離とDapper高速検索、Microsoft Graph連携、Jenkinsタグデプロイで5名チームの保守性を向上。',
    },
  },
];

export interface KnowledgeGraphNode {
  id: string;
  label: string;
  group: 'core' | 'topic' | 'note' | 'skill';
  topic: string;
  noteId?: string;
  summary: LocalizedText;
  x: number; // Normalized initial layout coordinate (0.12 .. 0.88)
  y: number;
}

export interface KnowledgeGraphEdge {
  source: string;
  target: string;
}

export const KNOWLEDGE_GRAPH_POC: {
  nodes: KnowledgeGraphNode[];
  edges: KnowledgeGraphEdge[];
} = {
  nodes: [
    {
      id: 'core-rmdhn',
      label: 'RMDHN Brain',
      group: 'core',
      topic: 'Core',
      summary: {
        en: 'Central POC knowledge index linking Rio’s backend engineering, spatial UI craft, and Japanese tech career notes.',
        id: 'Pusat indeks pengetahuan POC yang menghubungkan rekayasa backend, UI spasial, dan catatan karier Jepang milik Rio.',
        jp: 'バックエンド設計・空間UI表現・日本エンジニアキャリア学習を統合するPOCナレッジ中枢。',
      },
      x: 0.5,
      y: 0.5,
    },
    {
      id: 'topic-go',
      label: 'Go & Microservices',
      group: 'topic',
      topic: 'Go & Microservices',
      summary: {
        en: 'Legacy monolith decomposition into Go + GORM Hexagonal Architecture services.',
        id: 'Pemecahan monolit legacy menjadi layanan Go + GORM Hexagonal Architecture.',
        jp: 'レガシーモノリスからGo + GORMヘキサゴナル設計への段階的刷新領域。',
      },
      x: 0.25,
      y: 0.28,
    },
    {
      id: 'topic-dotnet',
      label: '.NET & Architecture',
      group: 'topic',
      topic: '.NET & Architecture',
      summary: {
        en: 'Enterprise .NET 8 ASP.NET Core MVC, 4-layer Clean Architecture, Dapper, and Docker CI/CD.',
        id: 'Enterprise .NET 8 ASP.NET Core MVC, Clean Architecture 4-layer, Dapper, dan Docker CI/CD.',
        jp: '.NET 8 クリーンアーキテクチャ、Dapper最適化、Docker運用領域。',
      },
      x: 0.76,
      y: 0.26,
    },
    {
      id: 'topic-jp',
      label: 'Japanese & Career',
      group: 'topic',
      topic: 'Japanese & Career',
      summary: {
        en: 'JLPT N3 -> N2 roadmap, TOEIC 840 discipline, and technical Keigo communication.',
        id: 'Peta jalan JLPT N3 -> N2, disiplin TOEIC 840, dan komunikasi Keigo teknis.',
        jp: 'JLPT N3→N2対策、TOEIC 840、技術面接の敬語・設計説明力強化。',
      },
      x: 0.26,
      y: 0.75,
    },
    {
      id: 'topic-3d',
      label: 'Creative 3D & UI',
      group: 'topic',
      topic: 'Creative 3D & UI',
      summary: {
        en: 'Three.js procedural geometry, ASCII shaders, Lenis scroll, and Vite SEO prerendering.',
        id: 'Geometri prosedural Three.js, shader ASCII, scroll Lenis, dan prerender SEO Vite.',
        jp: 'Three.js造形、ASCII描画、Lenis慣性、Vite SEOプリレンダー領域。',
      },
      x: 0.76,
      y: 0.74,
    },
    {
      id: 'note-sp-to-go-hex',
      label: 'NT-01 · SQL SP -> Go',
      group: 'note',
      topic: 'Go & Microservices',
      noteId: 'note-sp-to-go-hex',
      summary: {
        en: 'Click to read: Untangling 5+ legacy SQL stored procedures into Go Hexagonal ports.',
        id: 'Klik untuk membaca: Mengurai 5+ stored procedure SQL legacy ke Go Hexagonal.',
        jp: 'クリックして閲覧：5本以上のSQLストアドをGoヘキサゴナルへ分解する手法。',
      },
      x: 0.14,
      y: 0.17,
    },
    {
      id: 'note-dotnet8-dapper',
      label: 'NT-02 · .NET 8 Dapper',
      group: 'note',
      topic: '.NET & Architecture',
      noteId: 'note-dotnet8-dapper',
      summary: {
        en: 'Click to read: Clean Architecture in .NET 8 with Dapper & 2-container Docker topology.',
        id: 'Klik untuk membaca: Clean Architecture .NET 8 dengan Dapper & Docker 2-kontainer.',
        jp: 'クリックして閲覧：.NET 8クリーンアーキテクチャとDapper・Docker運用。',
      },
      x: 0.87,
      y: 0.16,
    },
    {
      id: 'note-jlpt-n3-to-n2',
      label: 'NT-03 · JLPT N3 -> N2',
      group: 'note',
      topic: 'Japanese & Career',
      noteId: 'note-jlpt-n3-to-n2',
      summary: {
        en: 'Click to read: Passing JLPT N3 & TOEIC 840 while working full-time — roadmap to N2.',
        id: 'Klik untuk membaca: Meraih JLPT N3 & TOEIC 840 sambil bekerja penuh waktu menuju N2.',
        jp: 'クリックして閲覧：フルタイム勤務と両立したN3・TOEIC 840達成記録とN2計画。',
      },
      x: 0.14,
      y: 0.84,
    },
    {
      id: 'note-threejs-ascii-lenis',
      label: 'NT-04 · 3D & SEO UX',
      group: 'note',
      topic: 'Creative 3D & UI',
      noteId: 'note-threejs-ascii-lenis',
      summary: {
        en: 'Click to read: Procedural Three.js CRT portals, hover-gated glass & micro-grain.',
        id: 'Klik untuk membaca: Portal CRT Three.js, frosted glass hover & micro-grain.',
        jp: 'クリックして閲覧：Three.js CRT演出・フロストグラス・微細グレイン実装。',
      },
      x: 0.87,
      y: 0.84,
    },
    {
      id: 'skill-ddd',
      label: 'Hexagonal / DDD',
      group: 'skill',
      topic: 'Go & Microservices',
      summary: {
        en: 'Domain isolation, explicit repository adapters, and shadow verification against legacy DB outputs.',
        id: 'Isolasi domain, adapter repositori eksplisit, dan verifikasi paralel terhadap output DB lama.',
        jp: 'ドメイン分離・リポジトリアダプター明示・旧DB出力との並行突合。',
      },
      x: 0.42,
      y: 0.18,
    },
    {
      id: 'skill-cicd',
      label: 'Docker & Jenkins CI',
      group: 'skill',
      topic: '.NET & Architecture',
      summary: {
        en: 'Tag-triggered automated deployments across 3 Windows Servers and Google Play Console.',
        id: 'Deploy otomatis berbasis tag ke 3 Windows Server dan Google Play Console.',
        jp: 'Gitタグ連動の自動ビルド・オンプレ3台およびPlay Console配信。',
      },
      x: 0.62,
      y: 0.18,
    },
    {
      id: 'skill-seo',
      label: 'Vite SEO Prerender',
      group: 'skill',
      topic: 'Creative 3D & UI',
      summary: {
        en: 'Build-time route HTML generation, JSON-LD @graph, OpenGraph cards, and clean 404.html.',
        id: 'Pembuatan HTML statis per rute saat build, JSON-LD @graph, kartu OpenGraph, dan 404.html.',
        jp: 'ビルド時ルート別静的HTML生成・JSON-LD・OGP・正規404構成。',
      },
      x: 0.56,
      y: 0.84,
    },
  ],
  edges: [
    { source: 'core-rmdhn', target: 'topic-go' },
    { source: 'core-rmdhn', target: 'topic-dotnet' },
    { source: 'core-rmdhn', target: 'topic-jp' },
    { source: 'core-rmdhn', target: 'topic-3d' },
    { source: 'topic-go', target: 'note-sp-to-go-hex' },
    { source: 'topic-go', target: 'skill-ddd' },
    { source: 'topic-dotnet', target: 'note-dotnet8-dapper' },
    { source: 'topic-dotnet', target: 'skill-ddd' },
    { source: 'topic-dotnet', target: 'skill-cicd' },
    { source: 'topic-jp', target: 'note-jlpt-n3-to-n2' },
    { source: 'topic-3d', target: 'note-threejs-ascii-lenis' },
    { source: 'topic-3d', target: 'skill-seo' },
    { source: 'note-sp-to-go-hex', target: 'skill-ddd' },
    { source: 'note-dotnet8-dapper', target: 'skill-cicd' },
    { source: 'note-threejs-ascii-lenis', target: 'skill-seo' },
  ],
};

export const EXTERNAL_LOG_URLS = {
  github: SOCIAL_LINKS.github,
  linkedin: SOCIAL_LINKS.linkedin,
};
