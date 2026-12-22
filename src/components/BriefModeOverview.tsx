import { ArrowUpRight, FolderGit2, Monitor, Sparkles } from 'lucide-react';
import { Locale, PageId } from '../i18n/translations';
import { GITHUB_PROJECTS } from '../data/portfolioData';
import { ENGINEERING_LOGS } from '../data/optimizationData';
import { DigitalMeishiCard } from './DigitalMeishiCard';
import { playHoverTick, playKeyClick } from '../utils/sound';

interface BriefModeOverviewProps {
  locale: Locale;
  soundEnabled: boolean;
  onSwitchToConsole: () => void;
  onNavigate: (page: PageId) => void;
  onExportCv: () => void;
  onOpenInquiry: () => void;
}

const COPY: Record<
  Locale,
  {
    badge: string;
    heading: string;
    lead: string;
    switchConsole: string;
    careerTitle: string;
    careerItems: string[];
    langTitle: string;
    langItems: string[];
    reposTitle: string;
    reposAll: string;
    logsTitle: string;
    logsAll: string;
  }
> = {
  en: {
    badge: 'Brief Reader Mode · 60-Second Scan · Zero Heavy WebGL',
    heading: 'Clear architecture, verifiable credentials, direct source links.',
    lead: 'Designed for fast recruiter and engineering review. Switch to 3D Console Mode anytime for the interactive Three.js hardware console and real-time glyph renderer.',
    switchConsole: 'Switch to 3D Console Mode',
    careerTitle: '01. Production Engineering Track Record',
    careerItems: [
      'Full-Stack Engineer at PT. Indomobil Sukses Internasional (Feb 2022 – Present, ~5 years total experience).',
      'Shipped Indomobil MCA (.NET 8 Clean Architecture, Dapper T-SQL, 2-container Docker, Graph API) in Oct 2026.',
      'Leading migration from legacy .NET Framework 3.5 B2B Customer PO stored procedures to Go + GORM Hexagonal/DDD.',
      'Built retail Android POSv2 modules, Flutter B2B sales apps, and Jenkins + GitHub Enterprise CI/CD across 3 servers.',
    ],
    langTitle: '02. Global & Japan Readiness',
    langItems: [
      'JLPT N3 Certified (January 2026) — actively studying toward JLPT N2 & technical Keigo.',
      'TOEIC Listening & Reading 840 (April 2026) — fluent technical documentation & English collaboration.',
      'Education: State University of Jakarta (UNJ, 2021) & SMKN 1 Sumedang Software Engineering (2017).',
      'Preferred Japan locations: Tokyo, Osaka, or Fukuoka for long-term software engineering roles.',
    ],
    reposTitle: '03. Selected Public Repositories',
    reposAll: 'View all 8 repos & Tradeoff Simulator',
    logsTitle: '04. Latest Engineering Logs',
    logsAll: 'Open Neural Graph POC & All Logs',
  },
  id: {
    badge: 'Brief Reader Mode · Pindai 60 Detik · Tanpa Beban WebGL',
    heading: 'Arsitektur jelas, kredensial terverifikasi, tautan kode langsung.',
    lead: 'Dirancang agar perekrut dan sesama engineer bisa meninjau profil secara instan. Kapan saja ingin mencoba konsol 3D Three.js dan real-time glyph renderer, cukup beralih ke Console Mode.',
    switchConsole: 'Beralih ke 3D Console Mode',
    careerTitle: '01. Rekam Jejak Rekayasa Produksi',
    careerItems: [
      'Full-Stack Engineer di PT. Indomobil Sukses Internasional (Feb 2022 – Sekarang, total ~5 tahun pengalaman).',
      'Merilis Indomobil MCA (.NET 8 Clean Architecture, Dapper T-SQL, Docker 2-kontainer, Graph API) pada Okt 2026.',
      'Memimpin migrasi stored procedure legacy .NET Framework 3.5 B2B Customer PO ke microservice Go + GORM Hexagonal/DDD.',
      'Membangun modul Android POSv2, aplikasi Flutter sales B2B, dan otomasi CI/CD Jenkins + GitHub Enterprise ke 3 server.',
    ],
    langTitle: '02. Kesiapan Pasar Global & Jepang',
    langItems: [
      'Lulus JLPT N3 (Januari 2026) — saat ini fokus persiapan JLPT N2 & komunikasi Keigo teknis.',
      'Skor TOEIC Listening & Reading 840 (April 2026) — siap dokumentasi & kolaborasi bahasa Inggris.',
      'Pendidikan: Universitas Negeri Jakarta (UNJ, 2021) & SMKN 1 Sumedang RPL (2017).',
      'Preferensi relokasi Jepang: Tokyo, Osaka, atau Fukuoka untuk karier engineering jangka panjang.',
    ],
    reposTitle: '03. Repositori GitHub Pilihan',
    reposAll: 'Lihat semua 8 repo & Tradeoff Viewer',
    logsTitle: '04. Catatan Engineering Terbaru',
    logsAll: 'Buka Neural Graph POC & Semua Log',
  },
  jp: {
    badge: 'Brief リーダーモード · 60秒スキャン最適化 · 軽量表示',
    heading: '明快な設計実績、確かな語学資格、コードへの直接アクセス。',
    lead: '採用担当者・エンジニアが短時間で主要情報を確認できるよう整理した高コントラスト表示です。3DコンソールやリアルタイムGlyph表現はいつでもワンクリックで切り替えられます。',
    switchConsole: '3Dコンソールモードへ切替',
    careerTitle: '01. 実務開発・アーキテクチャ実績',
    careerItems: [
      'PT. Indomobil Sukses Internasional 正社員フルスタック開発者（2022年2月〜現在・実務約5年）。',
      '2026年10月に.NET 8 Clean Architecture・Dapper・2コンテナDocker構成のIndomobil MCAを本番リリース。',
      '現在、旧.NET Framework 3.5 B2B Customer POからGo + GORM（ヘキサゴナル／DDD）移行のBA〜実装を主導。',
      '店舗POS向けAndroid、Flutter営業支援アプリ、GitHub Enterprise＋Jenkinsによる3台CI/CD自動化を構築。',
    ],
    langTitle: '02. 語学力・日本勤務への準備状況',
    langItems: [
      '日本語能力試験 JLPT N3 合格（2026年1月）— 現在N2合格および技術面接の敬語表現を継続強化中。',
      'TOEIC Listening & Reading 840点取得（2026年4月）— 英語での技術読解・ドキュメント作成が可能。',
      '学歴：ジャカルタ国立大学 卒業（2021年）／ SMKN 1 Sumedang ソフトウェア工学専攻（2017年）。',
      '希望勤務地：東京・大阪・福岡エリアでの長期エンジニアキャリア構築を希望。',
    ],
    reposTitle: '03. 主な公開GitHubリポジトリ',
    reposAll: '全8リポジトリ＆設計トレードオフを見る',
    logsTitle: '04. 最新のエンジニアリングログ',
    logsAll: 'ナレッジグラフPOC・全ログを開く',
  },
};

export function BriefModeOverview({
  locale,
  soundEnabled,
  onSwitchToConsole,
  onNavigate,
  onExportCv,
  onOpenInquiry,
}: BriefModeOverviewProps) {
  const c = COPY[locale];
  const topRepos = GITHUB_PROJECTS.slice(0, 4);
  const recentLogs = ENGINEERING_LOGS.slice(0, 3);

  return (
    <div className="space-y-12 sm:space-y-16">
      {/* Brief Header Intro + 1-Click Return to 3D Console */}
      <section className="flex flex-col justify-between gap-6 border-b border-[#141413]/22 pb-10 md:flex-row md:items-end dark:border-white/18">
        <div className="max-w-2xl">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#008A60] dark:text-[#34F5B5]">
            {c.badge}
          </p>
          <h1 className="mt-3 font-display text-[clamp(2rem,3.8vw,3.3rem)] font-extrabold leading-[1.04] tracking-tight text-[#141413] [text-wrap:balance] dark:text-[#F4F1EA]">
            {c.heading}
          </h1>
          <p className="mt-4 max-w-[60ch] text-[15px] leading-relaxed text-[#52504A] dark:text-[#B9B5AA]">
            {c.lead}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            playKeyClick(soundEnabled);
            onSwitchToConsole();
          }}
          className="press-scale subtle-neon-ring inline-flex items-center gap-2 self-start rounded-none border border-[#141413] bg-[#141413] px-4 py-2.5 font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[#F4F1EA] transition-colors hover:bg-[#008A60] hover:border-[#008A60] md:self-auto dark:border-[#34F5B5] dark:bg-[#34F5B5] dark:text-[#08090B] dark:hover:bg-[#F4F1EA] dark:hover:border-[#F4F1EA] whitespace-nowrap cursor-pointer"
        >
          <Monitor className="h-3.5 w-3.5" strokeWidth={1.75} />
          <span>{c.switchConsole}</span>
        </button>
      </section>

      {/* Primary Focal Anchor: Digital Meishi (名刺) */}
      <DigitalMeishiCard
        locale={locale}
        soundEnabled={soundEnabled}
        onExportCv={onExportCv}
        onOpenInquiry={onOpenInquiry}
        onOpenAbout={() => onNavigate('about')}
      />

      {/* Hairline Matrix Row 1: Production Track Record & Japan/Global Readiness */}
      <section className="grid grid-cols-1 gap-px border border-[#141413]/22 bg-[#141413]/22 lg:grid-cols-2 dark:border-white/18 dark:bg-white/18">
        <article className="bg-[#F4F1EA] p-6 sm:p-8 dark:bg-[#0B0D12]">
          <h2 className="font-display text-lg font-extrabold uppercase tracking-tight text-[#141413] dark:text-[#F4F1EA]">
            {c.careerTitle}
          </h2>
          <ul className="mt-5 space-y-3.5 text-sm leading-relaxed text-[#52504A] dark:text-[#B9B5AA]">
            {c.careerItems.map((item) => (
              <li key={item} className="flex items-start gap-3">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-none bg-[#008A60] dark:bg-[#34F5B5]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </article>

        <article className="bg-[#F4F1EA] p-6 sm:p-8 dark:bg-[#0B0D12]">
          <h2 className="font-display text-lg font-extrabold uppercase tracking-tight text-[#141413] dark:text-[#F4F1EA]">
            {c.langTitle}
          </h2>
          <ul className="mt-5 space-y-3.5 text-sm leading-relaxed text-[#52504A] dark:text-[#B9B5AA]">
            {c.langItems.map((item) => (
              <li key={item} className="flex items-start gap-3">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-none bg-[#C9561E] dark:bg-[#F47C3C]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </article>
      </section>

      {/* Hairline Matrix Row 2: Direct GitHub Shortcuts */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-lg font-extrabold uppercase tracking-tight text-[#141413] dark:text-[#F4F1EA]">
            {c.reposTitle}
          </h2>
          <button
            type="button"
            onClick={() => {
              playHoverTick(soundEnabled);
              onNavigate('projects');
            }}
            className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[#008A60] hover:underline dark:text-[#34F5B5] cursor-pointer"
          >
            <span>{c.reposAll}</span>
            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-px border border-[#141413]/22 bg-[#141413]/22 sm:grid-cols-2 dark:border-white/18 dark:bg-white/18">
          {topRepos.map((repo) => (
            <a
              key={repo.id}
              href={repo.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => playHoverTick(soundEnabled)}
              className="group flex flex-col justify-between bg-[#FAF8F3] p-6 transition-colors hover:bg-[#141413] hover:text-[#F4F1EA] dark:bg-[#0B0D12] dark:hover:bg-[#F4F1EA] dark:hover:text-[#08090B]"
            >
              <div>
                <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-[#76736B] group-hover:text-[#34F5B5] dark:text-[#848179] dark:group-hover:text-[#008A60]">
                  <span className="inline-flex items-center gap-1.5 text-[#008A60] group-hover:text-[#34F5B5] dark:text-[#34F5B5] dark:group-hover:text-[#008A60]">
                    <FolderGit2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                    <span>{repo.repoName}</span>
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                </div>
                <h3 className="mt-2.5 font-display text-base font-bold text-[#141413] group-hover:text-[#F4F1EA] dark:text-[#F4F1EA] dark:group-hover:text-[#08090B]">
                  {repo.title[locale]}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#52504A] group-hover:text-[#B9B5AA] dark:text-[#B9B5AA] dark:group-hover:text-[#52504A]">
                  {repo.summary[locale]}
                </p>
              </div>
              <div className="mt-4 font-mono text-[10px] uppercase tracking-[0.1em] text-[#76736B] group-hover:text-[#9A9891] dark:text-[#848179] dark:group-hover:text-[#52504A]">
                {repo.stack.join(' · ')}
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* Hairline Matrix Row 3: Latest Engineering Logs */}
      <section className="rounded-none border border-[#141413]/22 bg-[#FAF8F3] p-6 sm:p-8 dark:border-white/18 dark:bg-[#0B0D12]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#141413]/18 pb-4 dark:border-white/16">
          <h2 className="font-display text-lg font-extrabold uppercase tracking-tight text-[#141413] dark:text-[#F4F1EA]">
            {c.logsTitle}
          </h2>
          <button
            type="button"
            onClick={() => {
              playHoverTick(soundEnabled);
              onNavigate('notes');
            }}
            className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[#C9561E] hover:underline dark:text-[#F47C3C] cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>{c.logsAll}</span>
            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
          </button>
        </div>

        <ul className="divide-y divide-[#141413]/15 dark:divide-white/12">
          {recentLogs.map((log) => (
            <li key={log.id} className="flex flex-col gap-1.5 py-4 sm:flex-row sm:items-baseline sm:gap-5">
              <div className="shrink-0 font-mono text-[11px] uppercase tabular-nums text-[#76736B] dark:text-[#848179]">
                {log.date} · {log.category}
              </div>
              <div className="min-w-0">
                <div className="font-display text-sm font-bold text-[#141413] dark:text-[#F4F1EA]">
                  {log.title[locale]}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#52504A] dark:text-[#A9A69E]">
                  {log.summary[locale]}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
