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
    code: 'REPO 01',
    category: 'web',
    featured: true,
    repoName: 'RmdhnRio / RMDHN',
    repoUrl: 'https://github.com/RmdhnRio/RMDHN',
    year: '2026',
    stack: ['React 19', 'Three.js', 'TypeScript', 'Lenis', 'Tailwind v4'],
    title: {
      en: 'RMDHN Portfolio Console',
      id: 'RMDHN Portfolio Console',
      jp: 'RMDHN ポートフォリオ',
    },
    summary: {
      en: 'Personal portfolio with Three.js 3D console, ASCII/Glyph canvas, EN/ID/JP switch, and A4 JIS resume PDF export.',
      id: 'Portofolio pribadi dengan konsol 3D Three.js, kanvas ASCII/Glyph, 3 bahasa EN/ID/JP, dan ekspor PDF Rirekisho A4.',
      jp: 'Three.js 3Dコンソール、ASCII/Glyph描画、3言語切替、JIS規格A4履歴書PDF出力を備えたポートフォリオ。',
    },
    metrics: {
      en: 'Public Repo · Source',
      id: 'Repo Publik · Sumber',
      jp: '公開リポジトリ',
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
    code: 'REPO 02',
    category: 'apps',
    repoName: 'RmdhnRio / mozza',
    repoUrl: 'https://github.com/RmdhnRio/mozza',
    year: 'GitHub',
    stack: ['Web App', 'GitHub'],
    title: {
      en: 'Mozza',
      id: 'Mozza',
      jp: 'Mozza',
    },
    summary: {
      en: 'Public GitHub repository for the Mozza application.',
      id: 'Repositori GitHub publik untuk aplikasi Mozza.',
      jp: 'Mozzaアプリケーションの公開GitHubリポジトリ。',
    },
    metrics: {
      en: 'github.com/RmdhnRio/mozza',
      id: 'github.com/RmdhnRio/mozza',
      jp: 'github.com/RmdhnRio/mozza',
    },
    asciiArt: [
      '+---------------------+',
      '|  MOZZA · APP NODE   |',
      '+----------+----------+',
      '| > MENU   | [ ITEMS ]|',
      '| > ORDER  | [ CART  ]|',
      '+----------+----------+',
    ].join('\n'),
  },
  {
    id: 'repo-buruan-manglayang',
    code: 'REPO 03',
    category: 'web',
    repoName: 'RmdhnRio / Buruan-Manglayang',
    repoUrl: 'https://github.com/RmdhnRio/Buruan-Manglayang',
    year: 'GitHub',
    stack: ['Web', 'GitHub'],
    title: {
      en: 'Buruan Manglayang',
      id: 'Buruan Manglayang',
      jp: 'Buruan Manglayang',
    },
    summary: {
      en: 'Public GitHub repository for the Buruan Manglayang web project.',
      id: 'Repositori GitHub publik untuk proyek web Buruan Manglayang.',
      jp: 'Buruan Manglayang Webプロジェクトの公開リポジトリ。',
    },
    metrics: {
      en: 'github.com/RmdhnRio/Buruan-Manglayang',
      id: 'github.com/RmdhnRio/Buruan-Manglayang',
      jp: 'github.com/RmdhnRio/Buruan-Manglayang',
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
    code: 'REPO 04',
    category: 'mobile',
    repoName: 'RmdhnRio / Gym-Pro',
    repoUrl: 'https://github.com/RmdhnRio/Gym-Pro',
    year: 'GitHub',
    stack: ['Mobile', 'GitHub'],
    title: {
      en: 'Gym-Pro',
      id: 'Gym-Pro',
      jp: 'Gym-Pro',
    },
    summary: {
      en: 'Public GitHub repository for the Gym-Pro app.',
      id: 'Repositori GitHub publik untuk aplikasi Gym-Pro.',
      jp: 'Gym-Proアプリの公開GitHubリポジトリ。',
    },
    metrics: {
      en: 'github.com/RmdhnRio/Gym-Pro',
      id: 'github.com/RmdhnRio/Gym-Pro',
      jp: 'github.com/RmdhnRio/Gym-Pro',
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
    code: 'REPO 05',
    category: 'mobile',
    repoName: 'RmdhnRio / Kejarin',
    repoUrl: 'https://github.com/RmdhnRio/Kejarin',
    year: 'GitHub',
    stack: ['Mobile', 'GitHub'],
    title: {
      en: 'Kejarin',
      id: 'Kejarin',
      jp: 'Kejarin',
    },
    summary: {
      en: 'Public GitHub repository for the Kejarin app.',
      id: 'Repositori GitHub publik untuk aplikasi Kejarin.',
      jp: 'Kejarinアプリの公開GitHubリポジトリ。',
    },
    metrics: {
      en: 'github.com/RmdhnRio/Kejarin',
      id: 'github.com/RmdhnRio/Kejarin',
      jp: 'github.com/RmdhnRio/Kejarin',
    },
    asciiArt: [
      '+---------------------+',
      '| KEJARIN · TRACKER   |',
      '| [x] Milestone 01    |',
      '| [x] Milestone 02    |',
      '| [>] Active Sprint   |',
      '+---------------------+',
    ].join('\n'),
  },
  {
    id: 'repo-piring-makanku-android',
    code: 'REPO 06',
    category: 'mobile',
    repoName: 'RmdhnRio / Piring-Makanku-Android',
    repoUrl: 'https://github.com/RmdhnRio/Piring-Makanku-Android',
    year: 'GitHub',
    stack: ['Android', 'GitHub'],
    title: {
      en: 'Piring Makanku Android',
      id: 'Piring Makanku Android',
      jp: 'Piring Makanku Android',
    },
    summary: {
      en: 'Public Android repository for Piring Makanku.',
      id: 'Repositori Android publik untuk Piring Makanku.',
      jp: 'Piring Makankuの公開Androidリポジトリ。',
    },
    metrics: {
      en: 'github.com/RmdhnRio/Piring-Makanku-Android',
      id: 'github.com/RmdhnRio/Piring-Makanku-Android',
      jp: 'github.com/RmdhnRio/Piring-Makanku-Android',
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
    code: 'REPO 07',
    category: 'web',
    repoName: 'RmdhnRio / Skinyeobo',
    repoUrl: 'https://github.com/RmdhnRio/Skinyeobo',
    year: 'GitHub',
    stack: ['Web', 'GitHub'],
    title: {
      en: 'Skinyeobo',
      id: 'Skinyeobo',
      jp: 'Skinyeobo',
    },
    summary: {
      en: 'Public GitHub repository for Skinyeobo.',
      id: 'Repositori GitHub publik untuk Skinyeobo.',
      jp: 'Skinyeoboの公開GitHubリポジトリ。',
    },
    metrics: {
      en: 'github.com/RmdhnRio/Skinyeobo',
      id: 'github.com/RmdhnRio/Skinyeobo',
      jp: 'github.com/RmdhnRio/Skinyeobo',
    },
    asciiArt: [
      '+---------------------+',
      '| SKINYEOBO · CARE    |',
      '+---------------------+',
      '|  * Cleanser   [AM]  |',
      '|  * Serum      [PM]  |',
      '+---------------------+',
    ].join('\n'),
  },
  {
    id: 'repo-jjlc',
    code: 'REPO 08',
    category: 'apps',
    repoName: 'RmdhnRio / JJLC',
    repoUrl: 'https://github.com/RmdhnRio/JJLC',
    year: 'GitHub',
    stack: ['Web App', 'GitHub'],
    title: {
      en: 'JJLC',
      id: 'JJLC',
      jp: 'JJLC',
    },
    summary: {
      en: 'Public GitHub repository for JJLC.',
      id: 'Repositori GitHub publik untuk JJLC.',
      jp: 'JJLCの公開GitHubリポジトリ。',
    },
    metrics: {
      en: 'github.com/RmdhnRio/JJLC',
      id: 'github.com/RmdhnRio/JJLC',
      jp: 'github.com/RmdhnRio/JJLC',
    },
    asciiArt: [
      '+---------------------+',
      '|   JJLC · NIHONGO    |',
      '+----------+----------+',
      '| > LESSON | [ KANJI ]|',
      '| > TRACK  | [ JLPT  ]|',
      '+----------+----------+',
    ].join('\n'),
  },
];

export interface DesignProfileLink {
  id: string;
  platform: 'dribbble' | 'figma';
  name: string;
  handle: string;
  url: string;
  label: LocalizedText;
}

export const DESIGN_PROFILES: DesignProfileLink[] = [
  {
    id: 'profile-dribbble',
    platform: 'dribbble',
    name: 'Dribbble',
    handle: '@RamadhanRio',
    url: SOCIAL_LINKS.dribbble,
    label: {
      en: 'UI Shots & Visual Archive',
      id: 'Karya UI & Arsip Visual',
      jp: 'UIショット・ビジュアル一覧',
    },
  },
  {
    id: 'profile-figma',
    platform: 'figma',
    name: 'Figma',
    handle: '@rioramadhan',
    url: SOCIAL_LINKS.figma,
    label: {
      en: 'Design Files & Community Profile',
      id: 'File Desain & Profil Komunitas',
      jp: 'デザインファイル・プロフィール',
    },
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
    id: 'github',
    name: 'GitHub',
    handle: '@RmdhnRio',
    url: SOCIAL_LINKS.github,
    badge: 'CODE',
    accent: 'amber',
    description: {
      en: 'Public repositories',
      id: 'Repositori publik',
      jp: '公開リポジトリ',
    },
  },
  {
    id: 'linkedin',
    name: 'LinkedIn',
    handle: 'in/rmdhn-rio',
    url: SOCIAL_LINKS.linkedin,
    badge: 'CAREER',
    accent: 'emerald',
    description: {
      en: 'Professional profile',
      id: 'Profil profesional',
      jp: '職歴・プロフィール',
    },
  },
  {
    id: 'dribbble',
    name: 'Dribbble',
    handle: '@RamadhanRio',
    url: SOCIAL_LINKS.dribbble,
    badge: 'UI',
    accent: 'emerald',
    description: {
      en: 'Design shots',
      id: 'Eksplorasi UI',
      jp: 'UIショット',
    },
  },
  {
    id: 'figma',
    name: 'Figma',
    handle: '@rioramadhan',
    url: SOCIAL_LINKS.figma,
    badge: 'DESIGN',
    accent: 'amber',
    description: {
      en: 'Design files',
      id: 'Berkas desain',
      jp: 'デザインファイル',
    },
  },
  {
    id: 'threads',
    name: 'Threads',
    handle: '@ramadhanrio__',
    url: SOCIAL_LINKS.threads,
    badge: 'UPDATES',
    accent: 'emerald',
    description: {
      en: 'Short posts',
      id: 'Catatan singkat',
      jp: 'ショート投稿',
    },
  },
  {
    id: 'instagram',
    name: 'Instagram',
    handle: '@ramadhanrio__',
    url: SOCIAL_LINKS.instagram,
    badge: 'VISUAL',
    accent: 'amber',
    description: {
      en: 'Visual feed',
      id: 'Feed visual',
      jp: 'ビジュアルフィード',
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
  periodLocalized: LocalizedText;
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
      periodLocalized: {
        en: 'Jul 2026 – Present',
        id: 'Jul 2026 – Sekarang',
        jp: '2026年7月 ～ 現在',
      },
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
      periodLocalized: {
        en: 'Oct 2026 Release',
        id: 'Rilis Okt 2026',
        jp: '2026年10月リリース',
      },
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
      periodLocalized: {
        en: 'Mar 2026',
        id: 'Mar 2026',
        jp: '2026年3月',
      },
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
      periodLocalized: {
        en: '2025',
        id: '2025',
        jp: '2025年',
      },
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
      periodLocalized: {
        en: '2024 – 2025',
        id: '2024 – 2025',
        jp: '2024年 ～ 2025年',
      },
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
      periodLocalized: {
        en: '2022',
        id: '2022',
        jp: '2022年',
      },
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
      periodLocalized: {
        en: '2022 – 2023',
        id: '2022 – 2023',
        jp: '2022年 ～ 2023年',
      },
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
