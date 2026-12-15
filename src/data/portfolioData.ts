import { Locale } from '../i18n/translations';

export const SOCIAL_LINKS = {
  email: 'mailrioramadhan@gmail.com',
  github: 'https://github.com/RmdhnRio',
  dribbble: 'https://dribbble.com/RamadhanRio',
  figma: 'https://www.figma.com/@rioramadhan',
  linkedin: 'https://www.linkedin.com/in/rmdhn-rio/',
  instagram: 'https://www.instagram.com/ramadhanrio__/',
  instagramEmbed: 'https://www.instagram.com/ramadhanrio__/embed',
  threads: 'https://www.threads.com/@ramadhanrio__',
} as const;

export interface LocalizedText {
  en: string;
  id: string;
  jp: string;
}

export interface ProjectItem {
  id: string;
  code: string;
  category: 'web' | 'mobile' | 'apps';
  featured?: boolean;
  repoName: string;
  repoUrl: string;
  year: string;
  stack: string[];
  title: LocalizedText;
  summary: LocalizedText;
  metrics: LocalizedText;
  asciiArt: string;
}

export const GITHUB_PROJECTS: ProjectItem[] = [
  {
    id: 'repo-rmdhn',
    code: 'REPO // 01',
    category: 'web',
    featured: true,
    repoName: 'RmdhnRio / RMDHN',
    repoUrl: 'https://github.com/RmdhnRio/RMDHN',
    year: '2026',
    stack: ['React 19', 'Three.js', 'TypeScript', 'Lenis', 'Tailwind v4'],
    title: {
      en: 'RMDHN — Interactive 3D Spatial Portfolio Console',
      id: 'RMDHN — Konsol Portofolio Spasial 3D Interaktif',
      jp: 'RMDHN — インタラクティブ3D空間ポートフォリオ',
    },
    summary: {
      en: 'Flagship personal portfolio built as a tactile hardware console with CRT zoom onboarding, procedural Three.js geometry, real-time 3D ASCII sculptures, trilingual EN/ID/JP support, and JIS A4 resume PDF export.',
      id: 'Portofolio pribadi bergaya konsol hardware taktil dengan portal zoom CRT, geometri Three.js prosedural, patung ASCII 3D real-time, dukungan 3 bahasa EN/ID/JP, serta ekspor PDF Rirekisho A4.',
      jp: 'CRTズーム起動、プロシージャルThree.js筐体、3D ASCII表現、日英尼3言語切替、JIS規格A4履歴書PDF出力を備えた代表ポートフォリオ。',
    },
    metrics: {
      en: 'GitHub Repo · Live Portfolio Source',
      id: 'Repo GitHub · Kode Sumber Portofolio',
      jp: 'GitHub公開 · ポートフォリオ本体コード',
    },
    asciiArt: [
      '  +-------------------+',
      '  | +---------------+ |',
      '  | |  RMDHN :: 3D  | |',
      '  | |  ########...  | |',
      '  | +---------------+ |',
      '  |  [^]       (o) == |',
      '  +-------------------+',
    ].join('\n'),
  },
  {
    id: 'repo-mozza',
    code: 'REPO // 02',
    category: 'apps',
    repoName: 'RmdhnRio / mozza',
    repoUrl: 'https://github.com/RmdhnRio/mozza',
    year: 'GitHub',
    stack: ['Full-Stack', 'Web App', 'GitHub Repo'],
    title: {
      en: 'Mozza — Digital Product & Catalog Application',
      id: 'Mozza — Aplikasi Produk & Katalog Digital',
      jp: 'Mozza — デジタルプロダクト・カタログアプリ',
    },
    summary: {
      en: 'Dedicated repository for the Mozza application—browse the full source structure, commits, and implementation details directly on GitHub.',
      id: 'Repositori proyek aplikasi Mozza—telusuri struktur kode lengkap, riwayat commit, serta detail implementasinya langsung di GitHub.',
      jp: 'Mozzaアプリケーションのソースコードリポジトリ。構成・コミット履歴・実装詳細をGitHub上で直接確認できます。',
    },
    metrics: {
      en: 'Direct Shortcut · github.com/RmdhnRio/mozza',
      id: 'Pintasan Langsung · github.com/RmdhnRio/mozza',
      jp: '直接リンク · github.com/RmdhnRio/mozza',
    },
    asciiArt: [
      '+---------------------+',
      '|  MOZZA // APP NODE  |',
      '+----------+----------+',
      '| > MENU   | [ ITEMS ]|',
      '| > ORDER  | [ CART  ]|',
      '+----------+----------+',
    ].join('\n'),
  },
  {
    id: 'repo-buruan-manglayang',
    code: 'REPO // 03',
    category: 'web',
    repoName: 'RmdhnRio / Buruan-Manglayang',
    repoUrl: 'https://github.com/RmdhnRio/Buruan-Manglayang',
    year: 'GitHub',
    stack: ['Web Platform', 'UI Craft', 'GitHub Repo'],
    title: {
      en: 'Buruan Manglayang — Local Community & Destination Web',
      id: 'Buruan Manglayang — Platform Web Komunitas & Destinasi',
      jp: 'Buruan Manglayang — 地域コミュニティ・紹介Webサイト',
    },
    summary: {
      en: 'Web showcase and information platform dedicated to Buruan Manglayang, presenting location highlights, visual storytelling, and visitor details.',
      id: 'Platform web informasi dan profil untuk Buruan Manglayang yang menyajikan informasi lokasi, visual cerita, dan panduan pengunjung.',
      jp: 'Buruan Manglayangの拠点情報や魅力を発信するWebプラットフォーム。構成や実装コードをGitHubで公開。',
    },
    metrics: {
      en: 'Direct Shortcut · Buruan-Manglayang',
      id: 'Pintasan Langsung · Buruan-Manglayang',
      jp: '直接リンク · Buruan-Manglayang',
    },
    asciiArt: [
      '       /\\      /\\      ',
      '      /  \\    /  \\     ',
      '  ___/    \\__/    \\___ ',
      ' | BURUAN MANGLAYANG  |',
      ' +--------------------+',
    ].join('\n'),
  },
  {
    id: 'repo-gym-pro',
    code: 'REPO // 04',
    category: 'mobile',
    repoName: 'RmdhnRio / Gym-Pro',
    repoUrl: 'https://github.com/RmdhnRio/Gym-Pro',
    year: 'GitHub',
    stack: ['Fitness App', 'Workout Flow', 'GitHub Repo'],
    title: {
      en: 'Gym-Pro — Fitness & Workout Companion App',
      id: 'Gym-Pro — Aplikasi Panduan Latihan & Kebugaran',
      jp: 'Gym-Pro — フィットネス・トレーニング管理アプリ',
    },
    summary: {
      en: 'Fitness and workout management repository structured around training routines, exercise tracking, and clean user workflows.',
      id: 'Repositori aplikasi kebugaran untuk pengelolaan rutinitas latihan, pelacakan sesi gym, dan alur antarmuka pengguna yang terstruktur.',
      jp: 'トレーニングメニューやワークアウト管理をテーマに構築したアプリリポジトリ。GitHubで実装詳細を確認可能。',
    },
    metrics: {
      en: 'Direct Shortcut · github.com/RmdhnRio/Gym-Pro',
      id: 'Pintasan Langsung · github.com/RmdhnRio/Gym-Pro',
      jp: '直接リンク · github.com/RmdhnRio/Gym-Pro',
    },
    asciiArt: [
      '  +-----------------+',
      '  | [=]===GYM===[=] |',
      '  | > SETS  : 04    |',
      '  | > REPS  : 12    |',
      '  | > TRACK : LIVE  |',
      '  +-----------------+',
    ].join('\n'),
  },
  {
    id: 'repo-kejarin',
    code: 'REPO // 05',
    category: 'mobile',
    repoName: 'RmdhnRio / Kejarin',
    repoUrl: 'https://github.com/RmdhnRio/Kejarin',
    year: 'GitHub',
    stack: ['Task & Goals', 'Product Build', 'GitHub Repo'],
    title: {
      en: 'Kejarin — Goal Tracking & Productivity Application',
      id: 'Kejarin — Aplikasi Pelacakan Target & Produktivitas',
      jp: 'Kejarin — 目標・タスク進捗管理アプリケーション',
    },
    summary: {
      en: 'Application focused on chasing goals, organizing tasks, and keeping daily momentum visible—inspect the full repository directly on GitHub.',
      id: 'Aplikasi untuk menyusun target, mengelola daftar tugas, dan menjaga progres harian tetap terukur—lihat repositori lengkapnya di GitHub.',
      jp: '目標達成と日々のタスク進捗を可視化するためのアプリケーション開発リポジトリ。',
    },
    metrics: {
      en: 'Direct Shortcut · github.com/RmdhnRio/Kejarin',
      id: 'Pintasan Langsung · github.com/RmdhnRio/Kejarin',
      jp: '直接リンク · github.com/RmdhnRio/Kejarin',
    },
    asciiArt: [
      '+---------------------+',
      '| KEJARIN :: TRACKER  |',
      '| [x] Milestone 01    |',
      '| [x] Milestone 02    |',
      '| [>] Active Sprint   |',
      '+---------------------+',
    ].join('\n'),
  },
  {
    id: 'repo-piring-makanku-android',
    code: 'REPO // 06',
    category: 'mobile',
    repoName: 'RmdhnRio / Piring-Makanku-Android',
    repoUrl: 'https://github.com/RmdhnRio/Piring-Makanku-Android',
    year: 'GitHub',
    stack: ['Android', 'Mobile App', 'Nutrition', 'GitHub Repo'],
    title: {
      en: 'Piring Makanku Android — Balanced Meal Guide App',
      id: 'Piring Makanku Android — Aplikasi Panduan Gizi Seimbang',
      jp: 'Piring Makanku Android — 栄養バランス管理Androidアプリ',
    },
    summary: {
      en: 'Native Android application built around Indonesia’s "Isi Piringku" balanced nutrition guide, helping users explore healthy meal portions on mobile.',
      id: 'Aplikasi Android bertema panduan gizi seimbang "Isi Piringku" untuk membantu pengguna mengenal porsi makan sehat langsung dari perangkat mobile.',
      jp: 'バランスの良い食事ガイドをテーマにしたAndroidネイティブアプリ。モバイル向けUIと実装コードを公開。',
    },
    metrics: {
      en: 'Android Repository · Piring-Makanku-Android',
      id: 'Repositori Android · Piring-Makanku-Android',
      jp: 'Androidリポジトリ · Piring-Makanku-Android',
    },
    asciiArt: [
      '    +-------------+',
      '    |  ANDROID    |',
      '    |   .-----.   |',
      '    |  / MEAL  \\  |',
      '    |  \\ PLATE /  |',
      '    |   `-----`   |',
      '    +------o------+',
    ].join('\n'),
  },
  {
    id: 'repo-skinyeobo',
    code: 'REPO // 07',
    category: 'web',
    repoName: 'RmdhnRio / Skinyeobo',
    repoUrl: 'https://github.com/RmdhnRio/Skinyeobo',
    year: 'GitHub',
    stack: ['Skincare Web', 'Frontend UI', 'GitHub Repo'],
    title: {
      en: 'Skinyeobo — Skincare Catalog & Routine Platform',
      id: 'Skinyeobo — Platform Katalog & Rutinitas Skincare',
      jp: 'Skinyeobo — スキンケアカタログ・ルーティンWeb',
    },
    summary: {
      en: 'Clean skincare storefront and routine exploration project focused on modern product presentation and responsive user experience.',
      id: 'Proyek web katalog dan eksplorasi perawatan kulit yang menonjolkan tampilan produk modern dan pengalaman pengguna responsif.',
      jp: 'スキンケア製品の紹介とケア手順の閲覧を中心に設計されたWebプロジェクトリポジトリ。',
    },
    metrics: {
      en: 'Direct Shortcut · github.com/RmdhnRio/Skinyeobo',
      id: 'Pintasan Langsung · github.com/RmdhnRio/Skinyeobo',
      jp: '直接リンク · github.com/RmdhnRio/Skinyeobo',
    },
    asciiArt: [
      '+---------------------+',
      '| SKINYEOBO :: CARE   |',
      '+---------------------+',
      '|  * Cleanser   [AM]  |',
      '|  * Serum      [PM]  |',
      '+---------------------+',
    ].join('\n'),
  },
  {
    id: 'repo-jjlc',
    code: 'REPO // 08',
    category: 'apps',
    repoName: 'RmdhnRio / JJLC',
    repoUrl: 'https://github.com/RmdhnRio/JJLC',
    year: 'GitHub',
    stack: ['Japanese Learning', 'Web App', 'GitHub Repo'],
    title: {
      en: 'JJLC — Japanese Language & Learning Center Project',
      id: 'JJLC — Proyek Pusat Pembelajaran Bahasa Jepang',
      jp: 'JJLC — 日本語学習センター・Webプロジェクト',
    },
    summary: {
      en: 'Repository for JJLC supporting Japanese language learning workflows, study resources, and structured program presentation.',
      id: 'Repositori proyek JJLC yang mendukung alur pembelajaran bahasa Jepang, sumber materi belajar, serta tampilan program secara terstruktur.',
      jp: '日本語学習の取り組みや教材・プログラム案内を支援するJJLCプロジェクトのリポジトリ。',
    },
    metrics: {
      en: 'Direct Shortcut · github.com/RmdhnRio/JJLC',
      id: 'Pintasan Langsung · github.com/RmdhnRio/JJLC',
      jp: '直接リンク · github.com/RmdhnRio/JJLC',
    },
    asciiArt: [
      '+---------------------+',
      '|   JJLC :: NIHONGO   |',
      '+----------+----------+',
      '| > LESSON | [ KANJI ]|',
      '| > TRACK  | [ JLPT  ]|',
      '+----------+----------+',
    ].join('\n'),
  },
];

export interface DesignShowcaseItem {
  id: string;
  platform: 'dribbble' | 'figma';
  url: string;
  tag: string;
  title: LocalizedText;
  description: LocalizedText;
  wireframe: string;
}

export const DESIGN_SHOWCASE: DesignShowcaseItem[] = [
  {
    id: 'dribbble-console-os',
    platform: 'dribbble',
    url: SOCIAL_LINKS.dribbble,
    tag: 'DRIBBBLE // UI STUDY',
    title: {
      en: 'Tactile Bone-White & Obsidian Spatial OS',
      id: 'Sistem UI Spasial Bone-White & Obsidian',
      jp: '触覚ボーンホワイト＆オブシディアン空間UI',
    },
    description: {
      en: 'Frosted glass elevation tokens, concentric hardware border radii, and hover-activated emerald-amber lighting palettes.',
      id: 'Token elevasi frosted glass, radius konsentris terinspirasi hardware, dan palet cahaya emerald-amber aktif saat hover.',
      jp: 'フロストグラスの階層トークン、同心角丸設計、ホバー連動のエメラルド〜アンバー環境光システム。',
    },
    wireframe: [
      '+===========================+',
      '| o RMDHN.OS    [EN|ID|JP]  |',
      '+=============+=============+',
      '|  .........  |   +-----+   |',
      '|  . GLASS .  |   | 3D  |   |',
      '|  .........  |   +-----+   |',
      '+=============+=============+',
    ].join('\n'),
  },
  {
    id: 'figma-enterprise-kit',
    platform: 'figma',
    url: SOCIAL_LINKS.figma,
    tag: 'FIGMA // COMPONENT KIT',
    title: {
      en: 'Enterprise Fleet & Retail Operations Design System',
      id: 'Sistem Desain Operasional Retail & Armada',
      jp: 'エンタープライズ業務・小売オペレーションUIキット',
    },
    description: {
      en: 'High-density DataTables, RBAC permission matrices, patrol scheduling calendars, and mobile POS component primitives built in Figma.',
      id: 'DataTables kepadatan tinggi, matriks izin RBAC, kalender jadwal patroli, serta komponen POS mobile yang terstandarisasi di Figma.',
      jp: '高密度データテーブル、RBAC権限マトリクス、巡回シフト管理UI、モバイルPOS向けコンポーネント群をFigmaで体系化。',
    },
    wireframe: [
      '+- FIGMA AUTO-LAYOUT -------+',
      '| [Button/Primary] [Badge]  |',
      '| +-------+---------------+ |',
      '| | ROW 1 | ######## 84%  | |',
      '| | ROW 2 | ######.. 62%  | |',
      '| +-------+---------------+ |',
      '+---------------------------+',
    ].join('\n'),
  },
  {
    id: 'dribbble-ascii-motion',
    platform: 'dribbble',
    url: SOCIAL_LINKS.dribbble,
    tag: 'DRIBBBLE // MOTION',
    title: {
      en: 'Kinetic ASCII Typography & CRT Portal Micro-Interactions',
      id: 'Tipografi ASCII Kinetik & Mikro-Interaksi Portal CRT',
      jp: 'キネティックASCIIタイポグラフィ＆CRT演出',
    },
    description: {
      en: 'Deliberate hover character decoding, 0.96 tactile press feedback, and fluid scroll-velocity driven 3D glyph projections.',
      id: 'Decoding karakter hover yang terukur, umpan balik tekan 0.96 taktil, dan proyeksi glyph 3D yang mengikuti kecepatan scroll.',
      jp: 'ホバー時の文字デコード演出、0.96押下フィードバック、スクロール速度連動の3Dグリフ投影研究。',
    },
    wireframe: [
      '  ::  ..--==####==--..  ::',
      '  >>  DECODE: [0.24s]   <<',
      '  ::  /\\  MOBIUS  \\/    ::',
      '  >>  INERTIA: 60FPS    <<',
      '  ::  ..--==####==--..  ::',
    ].join('\n'),
  },
  {
    id: 'figma-mobile-dms',
    platform: 'figma',
    url: SOCIAL_LINKS.figma,
    tag: 'FIGMA // MOBILE FLOW',
    title: {
      en: 'B2B Field Sales & Offering Letter Mobile Prototype',
      id: 'Prototipe Mobile Sales Lapangan B2B & Offering Letter',
      jp: 'B2B営業支援＆見積書作成モバイルプロトタイプ',
    },
    description: {
      en: 'End-to-end Flutter user flows for quick MoM capture, lead status pipelines, and instant PDF offering sheet previews.',
      id: 'Alur pengguna Flutter end-to-end untuk pencatatan MoM cepat, pipeline leads, dan pratinjau penawaran instan.',
      jp: '訪問議事録入力、リード管理パイプライン、提案書プレビューまでのモバイルUX設計。',
    },
    wireframe: [
      '  +---------+   +---------+',
      '  | LEADS   |-->| MoM LOG |',
      '  | * ACME  |   | + Visit |',
      '  | * INDO  |   | [Save]  |',
      '  +---------+   +---------+',
    ].join('\n'),
  },
];

export interface SocialChannel {
  id: string;
  name: string;
  handle: string;
  url: string;
  badge: string;
  accent: 'emerald' | 'amber';
  description: LocalizedText;
}

export const SOCIAL_CHANNELS: SocialChannel[] = [
  {
    id: 'threads',
    name: 'Threads',
    handle: '@ramadhanrio__',
    url: SOCIAL_LINKS.threads,
    badge: 'SHORT LOGS',
    accent: 'emerald',
    description: {
      en: 'Daily engineering thoughts, UI craft snippets, and Japan tech career notes.',
      id: 'Catatan harian rekayasa perangkat lunak, potongan UI craft, dan perjalanan karier Jepang.',
      jp: '日々の開発メモ、UIデザインの気づき、日本就職・技術学習のログを発信。',
    },
  },
  {
    id: 'linkedin',
    name: 'LinkedIn',
    handle: 'in/rmdhn-rio',
    url: SOCIAL_LINKS.linkedin,
    badge: 'CAREER & NETWORK',
    accent: 'amber',
    description: {
      en: 'Professional profile, Indomobil engineering milestones, JLPT/TOEIC credentials, and recruiter inquiries.',
      id: 'Profil profesional, pencapaian rekayasa di Indomobil, sertifikasi JLPT/TOEIC, dan jejaring karier.',
      jp: '職務経歴、Indomobilでの開発実績、JLPT N3・TOEIC 840取得履歴、採用連絡窓口。',
    },
  },
  {
    id: 'dribbble',
    name: 'Dribbble',
    handle: '@RamadhanRio',
    url: SOCIAL_LINKS.dribbble,
    badge: 'VISUAL SHOTS',
    accent: 'emerald',
    description: {
      en: 'Interactive web concepts, frosted glass bento experiments, and retro-futuristic visual explorations.',
      id: 'Konsep web interaktif, eksperimen bento frosted glass, dan eksplorasi visual retro-futuristik.',
      jp: 'インタラクティブWeb構想、フロストグラスUI、レトロフューチャー表現のショット集。',
    },
  },
  {
    id: 'github',
    name: 'GitHub',
    handle: '@RmdhnRio',
    url: SOCIAL_LINKS.github,
    badge: 'SOURCE CODE',
    accent: 'amber',
    description: {
      en: 'Open-source repositories, .NET & Go architecture patterns, and WebGL/Three.js prototypes.',
      id: 'Repositori open-source, pola arsitektur .NET & Go, serta prototipe WebGL/Three.js.',
      jp: 'オープンソースコード、.NET / Go設計パターン、WebGL/Three.js試作リポジトリ。',
    },
  },
  {
    id: 'figma',
    name: 'Figma',
    handle: '@rioramadhan',
    url: SOCIAL_LINKS.figma,
    badge: 'DESIGN FILES',
    accent: 'emerald',
    description: {
      en: 'Component libraries, enterprise dashboard wireframes, and spatial typography templates.',
      id: 'Pustaka komponen, wireframe dashboard enterprise, dan templat tipografi spasial.',
      jp: 'コンポーネントライブラリ、業務ダッシュボード設計、タイポグラフィテンプレート。',
    },
  },
  {
    id: 'instagram',
    name: 'Instagram',
    handle: '@ramadhanrio__',
    url: SOCIAL_LINKS.instagram,
    badge: 'VISUAL DIARY',
    accent: 'amber',
    description: {
      en: 'Behind-the-scenes desk setups, photography, design inspiration, and life snapshots.',
      id: 'Di balik layar setup meja kerja, fotografi, inspirasi desain, dan potongan keseharian.',
      jp: 'デスク環境、写真記録、デザインインスピレーション、日常のビジュアルログ。',
    },
  },
];

export interface StudyTracker {
  id: string;
  code: string;
  progress: number;
  accent: 'emerald' | 'amber';
  title: LocalizedText;
  milestone: LocalizedText;
}

export const STUDY_TRACKERS: StudyTracker[] = [
  {
    id: 'jlpt-n2',
    code: 'JP // N2',
    progress: 72,
    accent: 'emerald',
    title: {
      en: 'JLPT N2 & Business Keigo',
      id: 'Persiapan JLPT N2 & Keigo Bisnis',
      jp: 'JLPT N2 対策・ビジネス敬語',
    },
    milestone: {
      en: 'JLPT N3 Passed (Jan 2026) · Targeting N2 & technical Japanese interviews',
      id: 'Lulus JLPT N3 (Jan 2026) · Target N2 & wawancara teknis bahasa Jepang',
      jp: 'N3合格済（2026年1月）· N2合格および技術面接での実践力強化中',
    },
  },
  {
    id: 'go-hexagonal',
    code: 'GO // DDD',
    progress: 84,
    accent: 'amber',
    title: {
      en: 'Go + GORM Hexagonal Microservices',
      id: 'Microservice Go + GORM Hexagonal',
      jp: 'Go + GORM ヘキサゴナル／DDD設計',
    },
    milestone: {
      en: 'Applied in live B2B Customer PO legacy monolith decomposition',
      id: 'Diterapkan langsung pada migrasi modul B2B Customer PO produksi',
      jp: 'B2B Customer POのレガシー刷新プロジェクトにて実戦投入中',
    },
  },
  {
    id: 'dotnet8-clean',
    code: 'NET // 08',
    progress: 94,
    accent: 'emerald',
    title: {
      en: '.NET 8 Clean Architecture & Dapper',
      id: 'Clean Architecture .NET 8 & Dapper',
      jp: '.NET 8 クリーンアーキテクチャ & Dapper',
    },
    milestone: {
      en: 'Shipped Indomobil MCA (Oct 2026) with 2-container Docker & Jenkins CI',
      id: 'Dirilis di Indomobil MCA (Okt 2026) dengan Docker 2-kontainer & Jenkins CI',
      jp: 'Indomobil MCA（2026年10月リリース）で4層分離とDocker運用を達成',
    },
  },
  {
    id: 'webgl-spatial',
    code: '3D // GL',
    progress: 78,
    accent: 'amber',
    title: {
      en: 'Three.js PBR, ASCII Shaders & Lenis',
      id: 'Three.js PBR, Shader ASCII & Lenis',
      jp: 'Three.js PBR・ASCII描画・Lenis慣性',
    },
    milestone: {
      en: 'Procedural beveled geometry, finite-difference ASCII normals, 60fps scroll sync',
      id: 'Geometri bevel prosedural, normal ASCII beda-hingga, sinkronisasi scroll 60fps',
      jp: 'プロシージャル立体造形、有限差分法によるASCII法線陰影、60fps連動制御',
    },
  },
];

export interface LearningNote {
  id: string;
  code: string;
  topic: 'Go & Microservices' | '.NET & Architecture' | 'Japanese & Career' | 'Creative 3D & UI';
  status: 'published' | 'inProgress' | 'evergreen';
  updated: string;
  readTime: string;
  title: LocalizedText;
  excerpt: LocalizedText;
  takeaways: {
    en: string[];
    id: string[];
    jp: string[];
  };
  body: LocalizedText;
}

export const LEARNING_NOTES: LearningNote[] = [
  {
    id: 'note-sp-to-go-hex',
    code: 'NT-01',
    topic: 'Go & Microservices',
    status: 'published',
    updated: '2026-11-18',
    readTime: '6 min',
    title: {
      en: 'Untangling 5+ Legacy SQL Stored Procedures into Go Hexagonal Services',
      id: 'Mengurai 5+ Stored Procedure SQL Legacy ke Layanan Go Hexagonal',
      jp: '5本以上のレガシーSQLストアドプロシージャをGoヘキサゴナル設計へ分解する手法',
    },
    excerpt: {
      en: 'Field notes from decomposing a .NET Framework 3.5 Customer PO monolith into clean Go ports, adapters, and auditable SQL Server transactions.',
      id: 'Catatan lapangan memindahkan monolit .NET Framework 3.5 Customer PO menjadi port, adapter, dan transaksi SQL Server yang mudah diuji di Go.',
      jp: '.NET 3.5モノリスのCustomer PO業務ロジックを抽出し、テスト可能なGoのポート＆アダプターへ再構築した実践記録。',
    },
    takeaways: {
      en: [
        'Map implicit temporary tables and side-effect triggers before writing a single Go struct.',
        'Isolate domain calculation rules in pure Go packages so GORM stays strictly in infrastructure adapters.',
        'Maintain parallel shadow-verification queries against legacy SP outputs during migration.',
      ],
      id: [
        'Petakan tabel temporer implisit dan trigger efek samping sebelum menulis struct Go pertama.',
        'Pisahkan aturan bisnis domain dalam paket Go murni agar GORM hanya berada di layer adapter infrastruktur.',
        'Jalankan kueri verifikasi paralel terhadap output SP lama selama masa transisi migrasi.',
      ],
      jp: [
        'Goのstructを書く前に、暗黙の一時テーブルやトリガー副作用を完全に棚卸しする。',
        'ドメイン計算ロジックを純粋なGoパッケージに閉じ込め、GORMはインフラ層アダプターに限定する。',
        '移行期間中は旧ストアド出力との突合検証クエリを並行実行し整合性を担保する。',
      ],
    },
    body: {
      en: 'Legacy enterprise databases often encode a decade of business exceptions inside nested T-SQL stored procedures. When migrating the B2B Customer PO -> Sales Order -> Item PO chain, I started by producing a complete dataflow lineage diagram and ERD, identifying hidden status transitions before designing the Go Hexagonal ports. Keeping SQL Server queries explicit inside repository adapters with deterministic transaction boundaries let our 3-person team ship cleanly without regressions.',
      id: 'Database enterprise lama sering menyimpan satu dekade pengecualian bisnis di dalam stored procedure T-SQL bertingkat. Saat memigrasi rantai B2B Customer PO -> Sales Order -> Item PO, langkah pertama adalah memetakan diagram alur data dan ERD secara utuh sebelum mendesain port Hexagonal di Go. Memisahkan kueri SQL Server secara eksplisit di adapter repositori dengan batas transaksi jelas membuat tim 3 orang kami mampu merilis dengan aman tanpa regresi.',
      jp: '長年運用された業務DBでは、複雑な業務例外がネストされたT-SQLストアドプロシージャ内に集約されています。Customer PO→Sales Order→Item POの移行では、まず全データの遷移図とERDを整備し、暗黙のステータス更新を洗い出した上でGoのポートを設計しました。トランザクション境界を明示的に分離することで、3名体制でも安全に新API群を検証・構築できました。',
    },
  },
  {
    id: 'note-dotnet8-dapper',
    code: 'NT-02',
    topic: '.NET & Architecture',
    status: 'published',
    updated: '2026-10-25',
    readTime: '5 min',
    title: {
      en: 'Clean Architecture in .NET 8 with Dapper & Two-Container Docker Topology',
      id: 'Clean Architecture di .NET 8 dengan Dapper & Topologi Docker 2-Kontainer',
      jp: '.NET 8クリーンアーキテクチャ × Dapper × 2コンテナDocker運用設計',
    },
    excerpt: {
      en: 'Lessons from shipping Indomobil MCA: balancing strict Domain/Application boundaries with raw T-SQL speed via Dapper and Microsoft Graph file storage.',
      id: 'Pelajaran dari rilis Indomobil MCA: menyeimbangkan batas Domain/Application yang ketat dengan kecepatan T-SQL Dapper dan penyimpanan Microsoft Graph.',
      jp: 'Indomobil MCAの本番リリースから得た知見。4層分離の保守性とDapperの高速性、Microsoft Graph連携を両立した構成。',
    },
    takeaways: {
      en: [
        'Use Dapper for complex patrol schedule matrix queries while keeping interfaces defined in Application layer.',
        'Split CMS Web and API into two lean Docker containers deployed deterministically via Jenkins release tags.',
        'Offload patrol photo/evidence blobs to Microsoft Graph OneDrive to keep SQL Server lean.',
      ],
      id: [
        'Gunakan Dapper untuk kueri matriks jadwal patroli yang kompleks dengan kontrak interface di layer Application.',
        'Pisahkan Web CMS dan API menjadi dua kontainer Docker ramping yang dideploy otomatis lewat tag Jenkins.',
        'Simpan berkas bukti patroli ke OneDrive melalui Microsoft Graph agar ukuran SQL Server tetap ringan.',
      ],
      jp: [
        '複雑な巡回シフト集計クエリにはDapperを採用し、インターフェース定義のみApplication層に配置する。',
        'Web CMSとAPIを2つの軽量Dockerコンテナへ分離し、JenkinsのGitタグトリガーで再現性高くデプロイする。',
        '証跡ファイルはMicrosoft Graph経由でOneDriveへ格納し、SQL Serverの肥大化を防ぐ。',
      ],
    },
    body: {
      en: 'When building Indomobil MCA from scratch, our priority was long-term maintainability for a 5-person team. By enforcing Domain -> Application -> Infrastructure -> Presentation separation, onboarding new features became predictable. Dapper gave us fine-grained control over T-SQL execution plans for DataTables pagination, while Jenkins tag-triggered builds eliminated manual Windows deployment drift.',
      id: 'Saat membangun Indomobil MCA dari nol, prioritas utama adalah kemudahan pemeliharaan jangka panjang bagi tim 5 orang. Dengan menerapkan pemisahan Domain -> Application -> Infrastructure -> Presentation, penambahan fitur baru menjadi jauh lebih terprediksi. Dapper memberi kontrol penuh atas rencana eksekusi T-SQL untuk paginasi DataTables, sementara Jenkins berbasis tag menghapus risiko deploy manual.',
      jp: 'Indomobil MCAのゼロからの構築では、5名チームでの長期保守性を最優先にしました。Domain／Application／Infrastructure／Presentationの4層分離を徹底することで機能追加の影響範囲を明確化し、DataTablesの高速検索にはDapperでチューニングしたT-SQLを適用しました。',
    },
  },
  {
    id: 'note-jlpt-n3-to-n2',
    code: 'NT-03',
    topic: 'Japanese & Career',
    status: 'evergreen',
    updated: '2026-11-30',
    readTime: '4 min',
    title: {
      en: 'From JLPT N4 to N3 & TOEIC 840 While Working Full-Time — Next Stop N2',
      id: 'Dari JLPT N4 ke N3 & TOEIC 840 Sambil Bekerja Penuh Waktu — Menuju N2',
      jp: 'フルタイム勤務と並行したJLPT N4→N3・TOEIC 840達成記録とN2へのロードマップ',
    },
    excerpt: {
      en: 'Time-blocking habits, technical vocabulary mining (要件定義・設計書・結合テスト), and daily shadowing routines for Japanese engineering teams.',
      id: 'Kebiasaan time-blocking, kosakata teknis sistem Jepang (要件定義・設計書・結合テスト), dan latihan shadowing harian untuk tim teknik Jepang.',
      jp: '業務と両立した時間管理、IT現場特有の日本語語彙（要件定義・詳細設計・結合テスト等）の定着法、毎日シャドーイングの記録。',
    },
    takeaways: {
      en: [
        'Pair JLPT grammar drills with real Japanese engineering artifacts (Rirekisho, ERDs, PR review phrases).',
        'Consistency beats marathon weekends: 60 focused minutes before standup + 30 minutes listening commute.',
        'Practice explaining architecture trade-offs cleanly in Keigo (結論ファースト / Conclusion-First).',
      ],
      id: [
        'Padukan latihan tata bahasa JLPT dengan dokumen teknik Jepang nyata (Rirekisho, ERD, frasa review PR).',
        'Konsistensi mengalahkan belajar maraton akhir pekan: 60 menit fokus pagi + 30 menit menyimak harian.',
        'Latih menjelaskan keputusan arsitektur secara terstruktur dalam Keigo dengan pola Kesimpulan-Pertama.',
      ],
      jp: [
        'JLPT文法学習と並行して、設計書・PRレビュー表現・仕様説明など実務直結の日本語を毎日インプットする。',
        '週末まとめ学習より毎日継続を重視（始業前60分の読解・漢字＋移動30分のリスニング）。',
        '技術選定の理由を「結論ファースト」と丁寧語で説明する模擬練習を反復する。',
      ],
    },
    body: {
      en: 'Passing JLPT N4 in August 2025, JLPT N3 in January 2026, and achieving TOEIC 840 in April 2026 while serving as a full-time lead developer required treating language acquisition like an engineering sprint. Every week I write short Japanese architecture summaries of my actual tickets at work, building natural fluency for long-term engineering life in Tokyo, Osaka, or Fukuoka.',
      id: 'Meraih JLPT N4 pada Agustus 2025, JLPT N3 pada Januari 2026, dan TOEIC 840 pada April 2026 sembari bekerja penuh waktu sebagai lead developer menuntut kedisiplinan seperti sprint rekayasa. Setiap pekan saya menulis ringkasan arsitektur tiket kerja dalam bahasa Jepang untuk membangun kefasihan alami demi karier jangka panjang di Jepang.',
      jp: 'フルタイムの主担当エンジニアとして勤務しながら、2025年8月にN4、2026年1月にN3、2026年4月にTOEIC 840を取得できたのは、語学学習をアジャイルスプリントのように定量管理したためです。毎週の実務チケットの設計要点を日本語で要約し、日本での長期キャリアに向けた実践力を磨いています。',
    },
  },
  {
    id: 'note-threejs-ascii-lenis',
    code: 'NT-04',
    topic: 'Creative 3D & UI',
    status: 'inProgress',
    updated: '2026-12-04',
    readTime: '7 min',
    title: {
      en: 'Procedural Three.js CRT Portals, Hover-Gated Frosted Glass & 1:1 Micro-Grain',
      id: 'Portal CRT Three.js Prosedural, Frosted Glass Hover & Micro-Grain 1:1',
      jp: 'Three.js CRTポータル演出・ホバー限定フロストグラス・1:1微細グレイン実装',
    },
    excerpt: {
      en: 'Avoiding ResizeObserver loops, preventing theme-swap color smearing, and pairing Lenis inertia velocity with procedural 3D ASCII projection.',
      id: 'Menghindari loop ResizeObserver, mencegah color smearing saat ganti tema, dan menghubungkan kecepatan inersia Lenis ke proyeksi ASCII 3D.',
      jp: 'ResizeObserverループ回避、テーマ切替時の色滲み防止、Lenisスクロール速度と3D ASCII投影を滑らかに同期させる実装メモ。',
    },
    takeaways: {
      en: [
        'Call renderer.setSize(w, h, false) inside an rAF-deferred ResizeObserver to eliminate layout thrash.',
        'Gate all hover-lift transforms inside @media (hover: hover) and keep mobile inputs at 16px to stop iOS zoom.',
        'Tile micro-grain textures at exact 1:1 device pixels masked to the outer halo so solid surfaces stay crisp.',
      ],
      id: [
        'Panggil renderer.setSize(w, h, false) di dalam ResizeObserver ber-rAF untuk menghapus loop layout.',
        'Batasi seluruh efek hover-lift di dalam @media (hover: hover) dan jaga input mobile 16px agar iOS tidak auto-zoom.',
        'Ubin tekstur micro-grain pada rasio 1:1 piksel perangkat yang dimasker di cincin luar agar kanvas tetap tajam.',
      ],
      jp: [
        'ResizeObserverをrAF遅延しrenderer.setSize(w, h, false)を使うことでレイアウト循環エラーを根絶する。',
        'すべてのホバー浮上演出は@media (hover: hover)で保護し、モバイル入力は16pxでズームを防止する。',
        '微細グレインは1:1ピクセルタイルを外縁マスクに限定適用し、ソリッド背景の鮮明さを保つ。',
      ],
    },
    body: {
      en: 'High-craft web interfaces feel effortless because every motion detail respects physics and browser rendering pipelines. In RMDHN Spatial Console, the onboarding camera dives perpendicular into the curved CRT glass before revealing the main index layer, while the ambient backdrop remains clean solid bone-white or obsidian until pointer hover reveals a soft emerald-to-amber studio glow.',
      id: 'Antarmuka web berkualitas tinggi terasa ringan karena setiap detail gerak menghormati fisika dan pipeline render browser. Di RMDHN Spatial Console, kamera onboarding menyelam tegak lurus masuk ke kaca CRT sebelum membuka halaman utama, sementara latar tetap solid bersih hingga kursor memunculkan cahaya studio emerald-amber yang lembut.',
      jp: '上質なWeb体験は、物理感とブラウザ描画パイプラインの双方への配慮から生まれます。本ポートフォリオでは、CRTガラスへ垂直に吸い込まれるオンボーディング演出と、ホバー時のみ柔らかなスタジオ光＋微細ノイズが現れるソリッド背景を両立させました。',
    },
  },
];

// ============================================================================
// OFFICIAL RESUME DATA (Exact factual content from attached Rirekisho & Shokumukeirekisho)
// ============================================================================

export function getDynamicResumeDates(date: Date = new Date()) {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();

  const enFormatted = new Intl.DateTimeFormat('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(date);

  const idFormatted = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);

  const rirekishoCompactJp = `${year}年${month}月${day}日現在`;

  return {
    rirekishoHeaderJp: `${year}年 ${month}月 ${day}日現在`,
    rirekishoCompactJp,
    shokumuHeaderJp: `${year}年 ${month}月 ${day}日`,
    localizedAsOf: {
      en: `As of ${enFormatted}`,
      id: `Per ${idFormatted}`,
      jp: rirekishoCompactJp,
    } as LocalizedText,
  };
}

export const RIREKISHO_DATA = {
  photoUrl: '/assets/rirekisho-photo.png',
  placeholderPhotoUrl:
    '/assets/aistudio/vecteezy_man-empty-avatar-vector-photo-placeholder-for-social_36594092_8b0af15d.jpg',
  furigana: 'リオ・ラマダン',
  fullName: 'RIO RAMADHAN',
  dobJp: '1998年12月21日生（満28歳）',
  dobLocalized: {
    en: 'December 21, 1998 (Age 28)',
    id: '21 Desember 1998 (Usia 28 tahun)',
    jp: '1998年12月21日生（満28歳）',
  },
  genderJp: '男',
  genderLocalized: {
    en: 'Male (男)',
    id: 'Laki-laki (男)',
    jp: '男',
  },
  addressFurigana: 'インドネシア西ジャワ州ボゴール県チビノン、パカンサリ、RT03/RW04、プルマハン・マディナ・レジデンス ブロックE4',
  address: 'Perumahan Madinah Residence Blok E4, RT03/RW04, Pakansari, Cibinong, Kabupaten Bogor, Jawa Barat, Indonesia',
  phone: '(+62) 822-6089-7037',
  email: 'mailrioramadhan@gmail.com',
  personal: {
    dependentsJp: '0人',
    dependentsLocalized: { en: '0 persons', id: '0 orang', jp: '0人' },
    spouseJp: '有',
    spouseLocalized: { en: 'Yes (Married)', id: 'Ada (Menikah)', jp: '有' },
    spouseSupportJp: '有',
    spouseSupportLocalized: { en: 'Yes', id: 'Ada', jp: '有' },
    bloodTypeJp: 'A型',
    bloodTypeLocalized: { en: 'Type A', id: 'Golongan A', jp: 'A型' },
    heightWeightJp: '175 cm / 76 kg',
  },
  education: [
    {
      year: '2014',
      month: '07',
      jp: 'SMKN 1 Sumedang （国立スメダン第一高等学校）入学 ソフトウェア工学専攻',
      en: 'SMKN 1 Sumedang (State Vocational High School) — Enrolled, Software Engineering',
      id: 'SMKN 1 Sumedang — Masuk, Jurusan Rekayasa Perangkat Lunak',
    },
    {
      year: '2017',
      month: '05',
      jp: 'SMKN 1 Sumedang （国立スメダン第一高等学校）卒業 ソフトウェア工学専攻',
      en: 'SMKN 1 Sumedang (State Vocational High School) — Graduated, Software Engineering',
      id: 'SMKN 1 Sumedang — Lulus, Jurusan Rekayasa Perangkat Lunak',
    },
    {
      year: '2017',
      month: '08',
      jp: 'ジャカルタ国立大学 入学 情報工学およびコンピュータ工学の教育',
      en: 'State University of Jakarta (UNJ) — Enrolled, Informatics & Computer Engineering Education',
      id: 'Universitas Negeri Jakarta (UNJ) — Masuk, Pendidikan Teknik Informatika & Komputer',
    },
    {
      year: '2021',
      month: '10',
      jp: 'ジャカルタ国立大学 卒業 情報工学およびコンピュータ工学の教育',
      en: 'State University of Jakarta (UNJ) — Graduated, Informatics & Computer Engineering Education',
      id: 'Universitas Negeri Jakarta (UNJ) — Lulus, Pendidikan Teknik Informatika & Komputer',
    },
    {
      year: '2025',
      month: '09',
      jp: 'Japanese Tech Career （日本語・キャリア）研修受講中',
      en: 'Japanese Tech Career (Japanese Language & Tech Career Program) — Currently Enrolled',
      id: 'Japanese Tech Career (Pelatihan Bahasa Jepang & Karier IT) — Sedang Mengikuti',
    },
  ],
  career: [
    {
      year: '2022',
      month: '02',
      jp: 'インドモービル・グループ フルスタック開発者として勤務 現在に至る',
      en: 'Indomobil Group (PT. Indomobil Sukses Internasional) — Full-Stack Developer (Present)',
      id: 'Indomobil Group (PT. Indomobil Sukses Internasional) — Full-Stack Developer (Sekarang)',
    },
  ],
  licenses: [
    {
      year: '2025',
      month: '08',
      jp: '日本語能力試験 N4合格',
      en: 'Japanese-Language Proficiency Test (JLPT) N4 Certified',
      id: 'Lulus Japanese-Language Proficiency Test (JLPT) N4',
    },
    {
      year: '2026',
      month: '01',
      jp: '日本語能力試験 N3合格',
      en: 'Japanese-Language Proficiency Test (JLPT) N3 Certified',
      id: 'Lulus Japanese-Language Proficiency Test (JLPT) N3',
    },
    {
      year: '2026',
      month: '04',
      jp: 'TOEIC Listening & Reading 840点取得',
      en: 'TOEIC Listening & Reading Score 840',
      id: 'Skor TOEIC Listening & Reading 840',
    },
  ],
  motivation: {
    jp: '私はこれまで約4年半、フルスタックエンジニアとしてWeb業務システムおよびモバイルアプリの開発に携わってまいりました。C#/.NETやSQL Serverを用いたバックエンド開発、REST API設計、さらに要件定義から実装・運用保守まで一貫して担当した経験が強みです。また、フルタイムで勤務しながら独学でJLPT N3やTOEIC 840点を取得するなど、継続的な学習力とやり抜く力を培ってきました。品質と改善を重視する日本の開発環境で、これまでの実務経験と技術力を活かし、長期的に価値あるシステム開発に貢献したいと考えております。',
    en: 'Over the past ~4.5 years as a full-stack engineer, I have built enterprise web systems and mobile applications using C#/.NET, SQL Server, and REST API architecture—owning delivery end-to-end from requirements definition through implementation and operations. While working full-time, I earned JLPT N3 and a TOEIC score of 840 through disciplined self-study. I aim to contribute long-term value inside Japan’s quality-driven engineering culture.',
    id: 'Selama sekitar 4,5 tahun sebagai full-stack engineer, saya mengembangkan sistem web enterprise dan aplikasi mobile menggunakan C#/.NET, SQL Server, serta arsitektur REST API—terlibat penuh dari analisis kebutuhan hingga implementasi dan operasional. Sambil bekerja penuh waktu, saya meraih JLPT N3 dan skor TOEIC 840 secara konsisten. Saya ingin berkontribusi jangka panjang pada budaya rekayasa Jepang yang menjunjung kualitas dan perbaikan berkelanjutan.',
  },
  preferences: {
    jp: '日本で長期的なエンジニアキャリアを築くことを希望しております。勤務地は東京・大阪・福岡エリアを希望いたします。移住後は配偶者（妻）との同居を希望しており、社宅制度や家族帯同ビザ手続き等についてご相談できれば幸いです。給与条件につきましては、5年間の実務経験および貴社規定に基づき決定いただければと存じます。',
    en: 'Seeking to build a long-term engineering career in Japan (preferred areas: Tokyo, Osaka, or Fukuoka). Hoping to relocate and live together with my spouse (wife), and would appreciate consulting regarding company housing and dependent visa support. Compensation open according to 5 years of practical experience and company regulations.',
    id: 'Berharap membangun karier rekayasa perangkat lunak jangka panjang di Jepang dengan preferensi lokasi Tokyo, Osaka, atau Fukuoka. Berencana tinggal bersama pasangan (istri) setelah relokasi, serta berharap dapat berdiskusi mengenai dukungan tempat tinggal/visa keluarga. Kompensasi menyesuaikan pengalaman 5 tahun dan ketentuan perusahaan.',
  },
};

export interface ShokumuProject {
  id: string;
  number: string;
  period: string;
  titleJp: string;
  titleLocalized: LocalizedText;
  roleJp: string;
  roleLocalized: LocalizedText;
  teamJp: string;
  teamLocalized: LocalizedText;
  environment: string;
  detailsJp: string[];
  detailsLocalized: {
    en: string[];
    id: string[];
    jp: string[];
  };
}

export const SHOKUMU_DATA = {
  companyName: 'PT. Indomobil Sukses Internasional',
  periodJp: '2022年2月 ～ 現在',
  periodLocalized: {
    en: 'February 2022 – Present',
    id: 'Februari 2022 – Sekarang',
    jp: '2022年2月 ～ 現在',
  },
  employeesJp: '79名',
  employeesLocalized: { en: '79 employees', id: '79 karyawan', jp: '79名' },
  employmentTypeJp: '正社員',
  employmentTypeLocalized: { en: 'Full-Time (正社員)', id: 'Karyawan Tetap (正社員)', jp: '正社員' },
  summary: {
    jp: '2022年2月より約4年半、フルスタックエンジニアとして企業向けWebシステムおよびモバイルアプリケーションの設計・開発・運用保守に一貫して携わってまいりました。PT. Indomobil Sukses Internasionalでは、3〜5名規模の開発チームにおいて開発主担当を務め、C#/.NET・SQL Serverを中心とした業務システム開発、Android（Java/Kotlin）およびFlutterを用いたモバイル開発、Jenkins・GitHub EnterpriseによるCI/CD構築まで幅広く対応しています。直近では.NET 8によるClean Architecture採用の業務CMSをリリースし、現在はレガシー.NET Framework 3.5システムからGo（GORM・ヘキサゴナルアーキテクチャ／DDD）へのマイクロサービス移行において、要件分析（BA）からAPI設計・実装まで主導しております。',
    en: 'Approximately 4.5 years of full-stack engineering experience (since Feb 2022) spanning design, development, and production operations for enterprise web and mobile applications. At PT. Indomobil Sukses Internasional, served as Lead Developer in 3–5 member teams across C#/.NET + SQL Server business platforms, Android (Java/Kotlin) & Flutter mobile apps, and Jenkins + GitHub Enterprise CI/CD automation. Recently shipped a .NET 8 Clean Architecture patrol CMS (Oct 2026) and currently lead requirements analysis (BA), architecture design, and Go/GORM Hexagonal/DDD backend implementation for a legacy .NET 3.5 microservice migration.',
    id: 'Berpengalaman sekitar 4,5 tahun (sejak Feb 2022) sebagai full-stack engineer yang menangani desain, pengembangan, hingga operasional aplikasi web enterprise dan mobile. Di PT. Indomobil Sukses Internasional, berperan sebagai Lead Developer dalam tim 3–5 orang untuk sistem bisnis C#/.NET & SQL Server, aplikasi mobile Android (Java/Kotlin) & Flutter, serta otomasi CI/CD Jenkins & GitHub Enterprise. Baru-baru ini merilis CMS patroli .NET 8 Clean Architecture (Okt 2026) dan saat ini memimpin analisis kebutuhan (BA), desain arsitektur, dan implementasi backend Go/GORM Hexagonal/DDD untuk migrasi microservice dari sistem legacy .NET 3.5.',
  },
  capabilities: {
    jp: [
      'C# / .NET Framework / .NET 8（ASP.NET Core MVC）・SQL Server（T-SQL / Dapper）を用いた業務WebシステムおよびREST APIの一貫開発',
      'Clean Architecture（4層分離）およびヘキサゴナルアーキテクチャ／DDDに基づく保守性の高いバックエンド設計・レガシー刷新',
      'Android（Java / Kotlin / SQLite / Firebase FCM）およびFlutter（Dart）による店舗POS・営業支援モバイルアプリ開発',
      'GitHub Enterprise・Jenkins・Dockerを用いたオンプレミスサーバーおよびGoogle Play Console向けCI/CDパイプライン構築',
      '要件定義・既存ストアドプロシージャ解析・ER図およびAPI仕様書作成など、上流工程から結合テスト・運用保守までの推進力',
    ],
    en: [
      'End-to-end enterprise web & REST API development with C#, .NET Framework / .NET 8 (ASP.NET Core MVC), SQL Server, T-SQL, and Dapper.',
      'Maintainable backend architecture using 4-layer Clean Architecture and Hexagonal Architecture / DDD for legacy modernization.',
      'Production mobile engineering in Android (Java, Kotlin, SQLite, Firebase FCM) and Flutter (Dart) for retail POS and field sales.',
      'Automated CI/CD pipelines via GitHub Enterprise, Jenkins, and Docker targeting Windows Server on-prem fleets & Google Play Console.',
      'Upstream business analysis, legacy stored-procedure reverse engineering, ERD/API documentation, internal QA, and long-term operations.',
    ],
    id: [
      'Pengembangan web enterprise & REST API end-to-end dengan C#, .NET Framework / .NET 8 (ASP.NET Core MVC), SQL Server, T-SQL, dan Dapper.',
      'Perancangan backend terstruktur menggunakan Clean Architecture 4-layer dan Hexagonal Architecture / DDD untuk modernisasi sistem legacy.',
      'Pengembangan aplikasi mobile produksi dengan Android (Java, Kotlin, SQLite, Firebase FCM) dan Flutter (Dart) untuk POS retail & sales lapangan.',
      'Otomasi pipeline CI/CD menggunakan GitHub Enterprise, Jenkins, dan Docker untuk server Windows on-premise & Google Play Console.',
      'Analisis kebutuhan bisnis, pembongkaran stored procedure legacy, penyusunan ERD & dokumen API, pengujian internal, serta pemeliharaan operasional.',
    ],
  },
  projects: [
    {
      id: 'proj-7-dms-go',
      number: '07',
      period: '2026年7月 ～ 現在',
      titleJp: 'DMS マイクロサービス移行（B2B Customer PO モジュール）',
      titleLocalized: {
        en: 'DMS Microservice Migration — B2B Customer PO Module',
        id: 'Migrasi Microservice DMS — Modul B2B Customer PO',
        jp: 'DMS マイクロサービス移行（B2B Customer PO モジュール）',
      },
      roleJp: 'BA兼テクニカルアナリスト兼バックエンド開発者',
      roleLocalized: {
        en: 'BA + Technical Analyst + Backend Developer',
        id: 'BA + Technical Analyst + Backend Developer',
        jp: 'BA兼テクニカルアナリスト兼バックエンド開発者',
      },
      teamJp: '3名（AM 1名、BA 1名、開発 1名）',
      teamLocalized: {
        en: '3 members (AM 1, BA 1, Dev 1)',
        id: '3 orang (AM 1, BA 1, Dev 1)',
        jp: '3名（AM 1名、BA 1名、開発 1名）',
      },
      environment: 'Go / GORM / SQL Server / Hexagonal Architecture / DDD / REST API',
      detailsJp: [
        'レガシー.NET Framework 3.5モノリス（Customer PO → Sales Order → Item PO）のストアドプロシージャ5本以上を解析',
        '新データベース構造およびデータフローを設計し、ER図・API仕様書を作成',
        'Go + GORM + SQL Serverとヘキサゴナル／DDD設計により、Customer PO Master・Sales Order・Item PO・Order Monitoring APIを実装',
        '旧システム出力との整合性確認を含む内部テストを実施',
      ],
      detailsLocalized: {
        en: [
          'Analyzed 5+ complex SQL Server stored procedures in the legacy .NET Framework 3.5 monolith (Customer PO → Sales Order → Item PO).',
          'Designed the new normalized database schema, dataflow diagrams, ERDs, and REST API specifications.',
          'Implemented Go + GORM + SQL Server microservices using Hexagonal Architecture / DDD (Customer PO Master, Sales Order, Item PO, Order Monitoring).',
          'Executed internal verification testing against legacy business outputs.',
        ],
        id: [
          'Menganalisis 5+ stored procedure kompleks pada monolit legacy .NET Framework 3.5 (Customer PO → Sales Order → Item PO).',
          'Merancang skema database baru, alur data, ERD, serta dokumentasi spesifikasi REST API.',
          'Mengimplementasikan microservice Go + GORM + SQL Server berpola Hexagonal / DDD (Customer PO Master, Sales Order, Item PO, Order Monitoring).',
          'Menjalankan pengujian internal dan validasi kesesuaian data terhadap sistem lama.',
        ],
        jp: [
          'レガシー.NET Framework 3.5モノリス（Customer PO → Sales Order → Item PO）のストアドプロシージャ5本以上を解析',
          '新データベース構造およびデータフローを設計し、ER図・API仕様書を作成',
          'Go + GORM + SQL Serverとヘキサゴナル／DDD設計により、Customer PO Master・Sales Order・Item PO・Order Monitoring APIを実装',
          '旧システム出力との整合性確認を含む内部テストを実施',
        ],
      },
    },
    {
      id: 'proj-6-mca',
      number: '06',
      period: '2026年（2026年10月21日リリース）',
      titleJp: 'Indomobil MCA（警備巡回スケジュール管理CMS）',
      titleLocalized: {
        en: 'Indomobil MCA — Security Patrol Schedule CMS (Released Oct 21, 2026)',
        id: 'Indomobil MCA — CMS Jadwal Patroli Keamanan (Rilis 21 Okt 2026)',
        jp: 'Indomobil MCA（警備巡回スケジュール管理CMS）',
      },
      roleJp: '開発主担当（フルスタック）',
      roleLocalized: {
        en: 'Lead Developer (Full-Stack)',
        id: 'Lead Developer (Full-Stack)',
        jp: '開発主担当（フルスタック）',
      },
      teamJp: '5名（Mgr 1名、BA 1名、開発 3名）',
      teamLocalized: {
        en: '5 members (Mgr 1, BA 1, Dev 3)',
        id: '5 orang (Mgr 1, BA 1, Dev 3)',
        jp: '5名（Mgr 1名、BA 1名、開発 3名）',
      },
      environment: '.NET 8 / ASP.NET Core MVC / Clean Architecture / SQL Server T-SQL / Dapper / Microsoft Graph OneDrive / Metronic 7 / Bootstrap 4 / DataTables / Select2 / jQuery AJAX / Docker (2 Containers) / Jenkins',
      detailsJp: [
        '.NET 8 ASP.NET Core MVCおよび4層Clean Architecture（Domain / Application / Infrastructure / Presentation）で新規構築',
        'SQL Server T-SQLとDapperによる高速な巡回スケジュール検索・集計を実装',
        'Microsoft Graph APIを用いたOneDriveファイル保存連携を構築',
        'CMS・APIの2コンテナDocker構成とJenkinsタグデプロイを整備し、2026年10月21日に本番リリース',
      ],
      detailsLocalized: {
        en: [
          'Architected from scratch with .NET 8 ASP.NET Core MVC and strict 4-layer Clean Architecture (Domain / Application / Infrastructure / Presentation).',
          'Engineered high-speed patrol scheduling and reporting queries using SQL Server T-SQL and Dapper.',
          'Integrated Microsoft Graph OneDrive cloud storage for patrol evidence files.',
          'Delivered 2-container Docker (CMS/API) topology with Jenkins tag-triggered deployment; shipped Oct 21, 2026.',
        ],
        id: [
          'Membangun sistem dari awal dengan .NET 8 ASP.NET Core MVC dan Clean Architecture 4-layer (Domain / Application / Infrastructure / Presentation).',
          'Mengoptimalkan kueri jadwal patroli dan laporan memakai SQL Server T-SQL dan Dapper.',
          'Mengintegrasikan penyimpanan dokumen patroli ke Microsoft Graph OneDrive.',
          'Menyiapkan arsitektur Docker 2-kontainer (CMS/API) dengan deploy tag Jenkins; rilis produksi 21 Okt 2026.',
        ],
        jp: [
          '.NET 8 ASP.NET Core MVCおよび4層Clean Architecture（Domain / Application / Infrastructure / Presentation）で新規構築',
          'SQL Server T-SQLとDapperによる高速な巡回スケジュール検索・集計を実装',
          'Microsoft Graph APIを用いたOneDriveファイル保存連携を構築',
          'CMS・APIの2コンテナDocker構成とJenkinsタグデプロイを整備し、2026年10月21日に本番リリース',
        ],
      },
    },
    {
      id: 'proj-5-cicd',
      number: '05',
      period: '2026年3月',
      titleJp: 'Indostation CI/CD パイプライン統合',
      titleLocalized: {
        en: 'Indostation CI/CD Pipeline Integration (March 2026)',
        id: 'Integrasi Pipeline CI/CD Indostation (Maret 2026)',
        jp: 'Indostation CI/CD パイプライン統合',
      },
      roleJp: '開発主担当・CI/CD構築',
      roleLocalized: {
        en: 'Lead Developer & CI/CD Engineer',
        id: 'Lead Developer & CI/CD Engineer',
        jp: '開発主担当・CI/CD構築',
      },
      teamJp: '5名（Mgr 1名、BA 1名、開発 3名）',
      teamLocalized: {
        en: '5 members (Mgr 1, BA 1, Dev 3)',
        id: '5 orang (Mgr 1, BA 1, Dev 3)',
        jp: '5名（Mgr 1名、BA 1名、開発 3名）',
      },
      environment: 'GitHub Enterprise / Jenkins / Windows Server (3 On-Prem) / Google Play Console',
      detailsJp: [
        'GitHub EnterpriseとJenkinsを連携し、オンプレミスWindows Server 3台への自動デプロイパイプラインを構築',
        'AndroidアプリのビルドおよびGoogle Play Consoleへのリリース工程を自動化',
        '手作業によるデプロイミスとリリースリードタイムを大幅に削減',
      ],
      detailsLocalized: {
        en: [
          'Integrated GitHub Enterprise with Jenkins to automate deployments across 3 on-premises Windows Servers.',
          'Automated Android build signing and release publishing directly to Google Play Console.',
          'Eliminated manual deployment errors and reduced release turnaround time.',
        ],
        id: [
          'Mengintegrasikan GitHub Enterprise dan Jenkins untuk otomasi deploy ke 3 server Windows on-premise.',
          'Mengotomatisasi build serta rilis aplikasi Android langsung ke Google Play Console.',
          'Menghapus risiko kesalahan deploy manual dan mempercepat siklus rilis.',
        ],
        jp: [
          'GitHub EnterpriseとJenkinsを連携し、オンプレミスWindows Server 3台への自動デプロイパイプラインを構築',
          'AndroidアプリのビルドおよびGoogle Play Consoleへのリリース工程を自動化',
          '手作業によるデプロイミスとリリースリードタイムを大幅に削減',
        ],
      },
    },
    {
      id: 'proj-4-dms-mobile',
      number: '04',
      period: '2025年',
      titleJp: 'DMS モバイルアプリ開発',
      titleLocalized: {
        en: 'DMS Mobile App — B2B / B2C Field Sales Suite',
        id: 'DMS Mobile App — Aplikasi Sales Lapangan B2B / B2C',
        jp: 'DMS モバイルアプリ開発',
      },
      roleJp: '開発主担当（モバイル・API）',
      roleLocalized: {
        en: 'Lead Developer (Mobile & API)',
        id: 'Lead Developer (Mobile & API)',
        jp: '開発主担当（モバイル・API）',
      },
      teamJp: '5名（Mgr 1名、BA 1名、開発 3名）',
      teamLocalized: {
        en: '5 members (Mgr 1, BA 1, Dev 3)',
        id: '5 orang (Mgr 1, BA 1, Dev 3)',
        jp: '5名（Mgr 1名、BA 1名、開発 3名）',
      },
      environment: 'Flutter (Dart) / C# / SQL Server',
      detailsJp: [
        'B2B・B2C向けリード管理機能（見込み客ステータス追跡）をFlutterで実装',
        '営業訪問記録（MoM）ロギング機能およびOffering Letter（見積提案書）自動生成機能を開発',
        'C#バックエンドおよびSQL Serverとの連携APIを設計・実装',
      ],
      detailsLocalized: {
        en: [
          'Built B2B and B2C Leads Management workflows in Flutter (Dart).',
          'Implemented structured MoM (Minutes of Meeting) field visit logs and automated Offering Letter generator.',
          'Designed and integrated C# backend REST APIs backed by SQL Server.',
        ],
        id: [
          'Membangun fitur Manajemen Leads B2B dan B2C menggunakan Flutter (Dart).',
          'Mengembangkan pencatatan kunjungan lapangan (MoM) serta generator Offering Letter otomatis.',
          'Merancang dan mengintegrasikan REST API backend C# dengan SQL Server.',
        ],
        jp: [
          'B2B・B2C向けリード管理機能（見込み客ステータス追跡）をFlutterで実装',
          '営業訪問記録（MoM）ロギング機能およびOffering Letter（見積提案書）自動生成機能を開発',
          'C#バックエンドおよびSQL Serverとの連携APIを設計・実装',
        ],
      },
    },
    {
      id: 'proj-3-indostation-web',
      number: '03',
      period: '2024年 ～ 2025年',
      titleJp: 'Indostation Retail Web 業務基盤拡張',
      titleLocalized: {
        en: 'Indostation Retail Web — HR, Legal DMS & Incentive Engine',
        id: 'Indostation Retail Web — Rekrutmen, Legal DMS & Insentif',
        jp: 'Indostation Retail Web 業務基盤拡張',
      },
      roleJp: '開発主担当（フルスタック）',
      roleLocalized: {
        en: 'Lead Developer (Full-Stack)',
        id: 'Lead Developer (Full-Stack)',
        jp: '開発主担当（フルスタック）',
      },
      teamJp: '5名（Mgr 1名、BA 1名、開発 3名）',
      teamLocalized: {
        en: '5 members (Mgr 1, BA 1, Dev 3)',
        id: '5 orang (Mgr 1, BA 1, Dev 3)',
        jp: '5名（Mgr 1名、BA 1名、開発 3名）',
      },
      environment: 'C# / .NET Framework / SQL Server / JavaScript / HTML & CSS / NAS',
      detailsJp: [
        '2024年：店舗オペレーター採用・研修管理モジュール（Recruitment & Training Operator）を開発',
        '2024年：RBAC権限管理・NASストレージ連携・期限メールリマインダー付き法務文書管理システム（Legal DMS）を構築',
        '2025年：オペレーターインセンティブ自動バッチ集計システム（Operator Incentive System）を実装',
      ],
      detailsLocalized: {
        en: [
          '2024: Built Operator Recruitment & Training management workflow module.',
          '2024: Delivered Legal Document Management System featuring RBAC access control, NAS storage integration, and automated expiry email reminders.',
          '2025: Engineered Operator Incentive System with automated batch payout calculations.',
        ],
        id: [
          '2024: Membangun modul Rekrutmen & Pelatihan Operator (Recruitment & Training Operator).',
          '2024: Mengembangkan Legal Document Management System dengan kontrol akses RBAC, penyimpanan NAS, dan pengingat email otomatis.',
          '2025: Merancang Operator Incentive System untuk perhitungan batch insentif operator secara otomatis.',
        ],
        jp: [
          '2024年：店舗オペレーター採用・研修管理モジュール（Recruitment & Training Operator）を開発',
          '2024年：RBAC権限管理・NASストレージ連携・期限メールリマインダー付き法務文書管理システム（Legal DMS）を構築',
          '2025年：オペレーターインセンティブ自動バッチ集計システム（Operator Incentive System）を実装',
        ],
      },
    },
    {
      id: 'proj-2-mobil-retail',
      number: '02',
      period: '2022年',
      titleJp: 'Mobil Indostation Retail アプリ（チケット管理）',
      titleLocalized: {
        en: 'Mobil Indostation Retail App — Operator Ticketing System',
        id: 'Mobil Indostation Retail App — Sistem Tiket Operator',
        jp: 'Mobil Indostation Retail アプリ（チケット管理）',
      },
      roleJp: '開発担当（モバイル・バックエンド）',
      roleLocalized: {
        en: 'Mobile & Backend Developer',
        id: 'Pengembang Mobile & Backend',
        jp: '開発担当（モバイル・バックエンド）',
      },
      teamJp: '5名（Mgr 1名、BA 1名、開発 3名）',
      teamLocalized: {
        en: '5 members (Mgr 1, BA 1, Dev 3)',
        id: '5 orang (Mgr 1, BA 1, Dev 3)',
        jp: '5名（Mgr 1名、BA 1名、開発 3名）',
      },
      environment: 'Android Kotlin / C# / .NET / JavaScript / SQL Server / Firebase',
      detailsJp: [
        '店舗オペレーター向け課題報告・対応追跡用のチケット管理システム（Operator Ticketing System）を開発',
        'Android KotlinクライアントとC#/.NETバックエンド・Firebase通知を連携し店舗サポート対応を可視化',
      ],
      detailsLocalized: {
        en: [
          'Developed the Operator Ticketing System enabling retail staff to submit and track store issue resolutions.',
          'Integrated Android Kotlin mobile client with C#/.NET APIs, SQL Server, and Firebase notifications.',
        ],
        id: [
          'Mengembangkan Operator Ticketing System untuk pelaporan serta pelacakan kendala operasional toko.',
          'Menghubungkan aplikasi Android Kotlin dengan backend C#/.NET, SQL Server, dan notifikasi Firebase.',
        ],
        jp: [
          '店舗オペレーター向け課題報告・対応追跡用のチケット管理システム（Operator Ticketing System）を開発',
          'Android KotlinクライアントとC#/.NETバックエンド・Firebase通知を連携し店舗サポート対応を可視化',
        ],
      },
    },
    {
      id: 'proj-1-posv2',
      number: '01',
      period: '2022年 ～ 2023年',
      titleJp: 'POSv2（Android POS システム）機能拡張',
      titleLocalized: {
        en: 'POSv2 (Android POS System) — Voucher Redemption & FCM Alerts',
        id: 'POSv2 (Sistem Android POS) — Penukaran Voucher & Notifikasi FCM',
        jp: 'POSv2（Android POS システム）機能拡張',
      },
      roleJp: '開発担当（Android・バックエンド）',
      roleLocalized: {
        en: 'Android & Backend Developer',
        id: 'Pengembang Android & Backend',
        jp: '開発担当（Android・バックエンド）',
      },
      teamJp: '5名（Mgr 1名、BA 1名、開発 3名）',
      teamLocalized: {
        en: '5 members (Mgr 1, BA 1, Dev 3)',
        id: '5 orang (Mgr 1, BA 1, Dev 3)',
        jp: '5名（Mgr 1名、BA 1名、開発 3名）',
      },
      environment: 'Android Java / SQLite / C# / .NET / JavaScript / SQL Server / Firebase / Node.js / PM2',
      detailsJp: [
        '2022年：バウチャー償還機能（Voucher Redemption）を実装し、Mogas製品の売上向上に直接貢献',
        '2023年：Node.js・PM2およびFirebase FCMを用いたリアルタイム通知基盤を構築し、本部から店舗オペレーターへの即時連絡を実現',
      ],
      detailsLocalized: {
        en: [
          '2022: Implemented Voucher Redemption in Android Java, SQLite, C#/.NET & SQL Server, directly boosting Mogas retail sales.',
          '2023: Engineered real-time FCM Notification System with Node.js, PM2, and Firebase for instant headquarters-to-store operator communication.',
        ],
        id: [
          '2022: Mengimplementasikan fitur Voucher Redemption (Android Java, SQLite, C#/.NET, SQL Server) yang mendorong peningkatan penjualan Mogas.',
          '2023: Membangun sistem Notifikasi FCM real-time dengan Node.js, PM2, dan Firebase untuk komunikasi instan ke operator toko.',
        ],
        jp: [
          '2022年：バウチャー償還機能（Voucher Redemption）を実装し、Mogas製品の売上向上に直接貢献',
          '2023年：Node.js・PM2およびFirebase FCMを用いたリアルタイム通知基盤を構築し、本部から店舗オペレーターへの即時連絡を実現',
        ],
      },
    },
  ] as ShokumuProject[],
  languageExperience: [
    {
      name: 'C# (.NET / .NET 8)',
      yearsJp: '4年',
      yearsEn: '4 years',
      yearsId: '4 tahun',
      scope: {
        en: 'Enterprise Web, Clean Architecture, ASP.NET Core MVC, REST API',
        id: 'Web Enterprise, Clean Architecture, ASP.NET Core MVC, REST API',
        jp: '業務Webシステム、Clean Architecture、ASP.NET Core MVC、REST API',
      },
    },
    {
      name: 'SQL (SQL Server / T-SQL)',
      yearsJp: '4年',
      yearsEn: '4 years',
      yearsId: '4 tahun',
      scope: {
        en: 'Stored Procedures, Dapper tuning, ERD modeling, Batch incentives',
        id: 'Stored Procedure, optimasi Dapper, pemodelan ERD, proses batch',
        jp: 'ストアドプロシージャ解析・設計、Dapper最適化、ER設計、バッチ処理',
      },
    },
    {
      name: 'JavaScript',
      yearsJp: '4年',
      yearsEn: '4 years',
      yearsId: '4 tahun',
      scope: {
        en: 'Enterprise UI, Node.js/PM2 services, AJAX/DataTables, React/TypeScript',
        id: 'UI Enterprise, layanan Node.js/PM2, AJAX/DataTables, React/TypeScript',
        jp: '業務フロントエンド、Node.js/PM2通知基盤、AJAX/DataTables、React/TS',
      },
    },
    {
      name: 'Java (Android)',
      yearsJp: '3年',
      yearsEn: '3 years',
      yearsId: '3 tahun',
      scope: {
        en: 'POSv2 retail Android app, SQLite local cache, Voucher & FCM modules',
        id: 'Aplikasi POSv2 Android, cache lokal SQLite, modul Voucher & FCM',
        jp: 'POSv2 Androidアプリ開発、SQLiteローカル管理、バウチャー・FCM連携',
      },
    },
    {
      name: 'Kotlin (Android)',
      yearsJp: '2年',
      yearsEn: '2 years',
      yearsId: '2 tahun',
      scope: {
        en: 'Mobil Indostation Retail App, Operator Ticketing & Firebase',
        id: 'Mobil Indostation Retail App, Operator Ticketing & Firebase',
        jp: 'Mobil Indostation Retailアプリ、オペレーターチケット管理',
      },
    },
    {
      name: 'Flutter (Dart)',
      yearsJp: '2年',
      yearsEn: '2 years',
      yearsId: '2 tahun',
      scope: {
        en: 'DMS Mobile App, B2B/B2C Leads, MoM logs, Offering Letter builder',
        id: 'DMS Mobile App, Leads B2B/B2C, catatan MoM, pembuat Offering Letter',
        jp: 'DMSモバイルアプリ、B2B/B2Cリード管理、MoM記録、見積書作成',
      },
    },
    {
      name: 'Go (GORM / DDD)',
      yearsJp: '1年未満',
      yearsEn: '< 1 year',
      yearsId: '< 1 tahun',
      scope: {
        en: 'DMS Microservice Migration, Hexagonal Architecture, B2B PO APIs',
        id: 'Migrasi Microservice DMS, Hexagonal Architecture, API B2B PO',
        jp: 'DMSマイクロサービス移行、ヘキサゴナル／DDD設計、B2B受注API',
      },
    },
  ],
  remarks: {
    jp: [
      '2025年8月：日本語能力試験（JLPT）N4 合格',
      '2026年1月：日本語能力試験（JLPT）N3 合格',
      '2026年4月：TOEIC Listening & Reading 840点 取得',
      '現在もJLPT N2合格および日本での長期エンジニア勤務に向けて継続学習中。',
    ],
    en: [
      'August 2025: Passed Japanese-Language Proficiency Test (JLPT) N4',
      'January 2026: Passed Japanese-Language Proficiency Test (JLPT) N3',
      'April 2026: Achieved TOEIC Listening & Reading Score 840',
      'Continuously preparing for JLPT N2 and long-term software engineering relocation to Japan.',
    ],
    id: [
      'Agustus 2025: Lulus Japanese-Language Proficiency Test (JLPT) N4',
      'Januari 2026: Lulus Japanese-Language Proficiency Test (JLPT) N3',
      'April 2026: Meraih skor TOEIC Listening & Reading 840',
      'Terus melanjutkan persiapan JLPT N2 dan karier rekayasa perangkat lunak jangka panjang di Jepang.',
    ],
  },
};

// ============================================================================
// EMAIL AUTOMATION FORMATTER (Target: mailrioramadhan@gmail.com)
// ============================================================================

export interface ProjectEmailPayload {
  locale: Locale;
  focus: string;
  name: string;
  email: string;
  timeline: string;
  outline: string;
}

function sanitizeSingleLine(value: string, maxLen: number): string {
  return value.replace(/[\r\n\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, maxLen);
}

function sanitizeMultiline(value: string, maxLen: number): string {
  return value.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]+/g, '').trim().slice(0, maxLen);
}

export function buildProjectInquiryEmail(payload: ProjectEmailPayload) {
  const { locale } = payload;
  const focus = sanitizeSingleLine(payload.focus, 80);
  const timeline = sanitizeSingleLine(payload.timeline, 60);
  const senderName =
    sanitizeSingleLine(payload.name, 80) ||
    (locale === 'jp' ? '（未入力）' : locale === 'id' ? '(Belum diisi)' : '(Not provided)');
  const senderEmail =
    sanitizeSingleLine(payload.email, 120) ||
    (locale === 'jp' ? '（未入力）' : locale === 'id' ? '(Belum diisi)' : '(Not provided)');
  const briefText =
    sanitizeMultiline(payload.outline, 1500) ||
    (locale === 'jp'
      ? '（ご相談内容をご記入ください）'
      : locale === 'id'
      ? '(Ringkasan proyek belum diisi)'
      : '(Project outline pending)');
  const stamp = new Date().toISOString().slice(0, 10);

  let subject = '';
  let body = '';

  if (locale === 'jp') {
    subject = `【RMDHN お問い合わせ】${focus} — ${senderName}`;
    body = [
      'リオ・ラマダン 様',
      '',
      'RMDHN ポートフォリオサイトの自動メール作成機能よりご連絡いたします。',
      '',
      '────────────────────────────',
      `■ ご相談種別 : ${focus}`,
      `■ お名前     : ${senderName}`,
      `■ 返信先     : ${senderEmail}`,
      `■ 希望時期   : ${timeline}`,
      `■ 作成日     : ${stamp}`,
      '────────────────────────────',
      '',
      '■ プロジェクト概要 / メッセージ:',
      briefText,
      '',
      'ご確認のほど、よろしくお願いいたします。',
    ].join('\n');
  } else if (locale === 'id') {
    subject = `[Permintaan Proyek RMDHN] ${focus} — ${senderName}`;
    body = [
      'Halo Rio Ramadhan,',
      '',
      'Saya menghubungi Anda melalui otomasi email di portofolio RMDHN dengan detail berikut:',
      '',
      '────────────────────────────',
      `• Fokus Proyek : ${focus}`,
      `• Nama         : ${senderName}`,
      `• Email Balasan: ${senderEmail}`,
      `• Target Waktu : ${timeline}`,
      `• Tanggal      : ${stamp}`,
      '────────────────────────────',
      '',
      'Ringkasan Proyek / Pesan:',
      briefText,
      '',
      'Terima kasih, saya menunggu balasan Anda.',
    ].join('\n');
  } else {
    subject = `[RMDHN Project Inquiry] ${focus} — ${senderName}`;
    body = [
      'Hi Rio Ramadhan,',
      '',
      'Reaching out via the RMDHN Portfolio Mail Automation with the following project brief:',
      '',
      '────────────────────────────',
      `• Project Focus : ${focus}`,
      `• Sender Name   : ${senderName}`,
      `• Reply Email   : ${senderEmail}`,
      `• Target Timing : ${timeline}`,
      `• Generated On  : ${stamp}`,
      '────────────────────────────',
      '',
      'Project Outline / Message:',
      briefText,
      '',
      'Looking forward to connecting soon.',
    ].join('\n');
  }

  const encodedTo = encodeURIComponent(SOCIAL_LINKS.email);
  const encodedSubject = encodeURIComponent(subject);
  const encodedBody = encodeURIComponent(body);

  return {
    to: SOCIAL_LINKS.email,
    subject,
    body,
    mailtoHref: `mailto:${SOCIAL_LINKS.email}?subject=${encodedSubject}&body=${encodedBody}`,
    gmailHref: `https://mail.google.com/mail/?view=cm&fs=1&to=${encodedTo}&su=${encodedSubject}&body=${encodedBody}`,
  };
}
