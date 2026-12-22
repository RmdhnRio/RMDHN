import { ArrowUpRight, FileDown, FolderGit2, Linkedin, Mail, MapPin } from 'lucide-react';
import { Locale } from '../i18n/translations';
import { RIREKISHO_DATA, SOCIAL_LINKS } from '../data/portfolioData';
import { NEGATIVE_SPACE_GLYPHS } from './NegativeSpaceGlyphs';
import { playHoverTick, playKeyClick } from '../utils/sound';

interface DigitalMeishiCardProps {
  locale: Locale;
  soundEnabled: boolean;
  compact?: boolean;
  onExportCv: () => void;
  onOpenInquiry: () => void;
  onOpenAbout: () => void;
}

const COPY: Record<
  Locale,
  {
    kicker: string;
    role: string;
    location: string;
    credentials: string;
    stackLabel: string;
    exportCv: string;
    contact: string;
    viewDossier: string;
    serialTag: string;
  }
> = {
  en: {
    kicker: 'DIGITAL MEISHI // 名刺 · IDENTITY PLATE',
    role: 'Full-Stack Software Engineer & Interactive UI Craft',
    location: 'Bogor / Jakarta, Indonesia · Open to Japan (Tokyo / Osaka / Fukuoka)',
    credentials: '5+ Yrs Enterprise · JLPT N3 (Jan 2026) · TOEIC L&R 840 (Apr 2026)',
    stackLabel: 'CORE ARCHITECTURE STACK',
    exportCv: 'Download CV (PDF)',
    contact: 'Email Rio',
    viewDossier: 'Full 履歴書 / Resume',
    serialTag: 'ID-01 // VERIFIED',
  },
  id: {
    kicker: 'DIGITAL MEISHI // 名刺 · KARTU IDENTITAS',
    role: 'Full-Stack Software Engineer & Interactive UI Craft',
    location: 'Bogor / Jakarta, Indonesia · Siap Relokasi Jepang (Tokyo / Osaka / Fukuoka)',
    credentials: '5+ Tahun Enterprise · JLPT N3 (Jan 2026) · TOEIC L&R 840 (Apr 2026)',
    stackLabel: 'ARSITEKTUR & STACK INTI',
    exportCv: 'Unduh CV (PDF)',
    contact: 'Kirim Email',
    viewDossier: 'Lihat 履歴書 Lengkap',
    serialTag: 'ID-01 // TERVERIFIKASI',
  },
  jp: {
    kicker: 'DIGITAL MEISHI // デジタル名刺 · 本人確認済',
    role: 'フルスタック開発者 & インタラクティブUIエンジニア',
    location: 'インドネシア在住 · 日本勤務希望（東京・大阪・福岡）',
    credentials: '実務約5年 · JLPT N3（2026年1月）· TOEIC L&R 840点（2026年4月）',
    stackLabel: '主要技術スタック',
    exportCv: '履歴書PDFを出力',
    contact: 'メール相談',
    viewDossier: '履歴書・経歴書を見る',
    serialTag: 'ID-01 // 認証済',
  },
};

export function DigitalMeishiCard({
  locale,
  soundEnabled,
  compact = false,
  onExportCv,
  onOpenInquiry,
  onOpenAbout,
}: DigitalMeishiCardProps) {
  const c = COPY[locale];
  const caretMark = NEGATIVE_SPACE_GLYPHS[8];

  return (
    <aside
      aria-label="Digital Meishi — Rio Ramadhan Identity Card"
      className="relative border border-[#141413]/22 bg-[#FAF8F3] dark:border-white/18 dark:bg-[#0D1014]"
    >
      {/* Top Architectural Registration Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#141413]/15 bg-[#ECE7DC]/75 px-5 py-2.5 font-mono text-[10px] uppercase tracking-[0.16em] dark:border-white/12 dark:bg-[#11151B]">
        <span className="inline-flex items-center gap-2 font-semibold text-[#008A60] dark:text-[#34F5B5]">
          <span className="h-2 w-2 bg-[#008A60] dark:bg-[#34F5B5]" aria-hidden="true" />
          <span>{c.kicker}</span>
        </span>
        <span className="tabular-nums text-[#76736B] dark:text-[#848179]">{c.serialTag}</span>
      </div>

      {/* Main Content Body */}
      <div className={compact ? 'p-5 sm:p-7' : 'p-6 sm:p-9'}>
        <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <div className="flex items-start gap-5">
            {/* Sharp 0px Monochrome Portrait Plate with Corner Calibration Tick */}
            <div className="relative h-20 w-20 shrink-0 overflow-hidden border border-[#141413]/25 bg-[#E9E4D8] dark:border-white/20 dark:bg-[#141820]">
              <img
                src={RIREKISHO_DATA.placeholderPhotoUrl}
                alt="Rio Ramadhan portrait silhouette"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-top grayscale brightness-110 contrast-115"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-0 top-0 h-2.5 w-2.5 bg-[#C9561E] dark:bg-[#F47C3C]"
              />
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <h2
                  data-cursor="large"
                  className="font-display text-2xl font-extrabold uppercase tracking-[-0.03em] text-[#141413] sm:text-3xl dark:text-[#F4F1EA]"
                >
                  Rio Ramadhan
                </h2>
                <span className="font-mono text-xs tracking-[0.08em] text-[#76736B] dark:text-[#9A9891]">
                  リオ・ラマダン
                </span>
              </div>

              <p className="mt-1.5 text-sm font-semibold text-[#141413] dark:text-[#E5E1D8]">
                {c.role}
              </p>

              <p className="mt-2 flex items-center gap-1.5 font-mono text-[11px] text-[#52504A] dark:text-[#A9A69E]">
                <MapPin
                  className="h-3.5 w-3.5 shrink-0 text-[#C9561E] dark:text-[#F47C3C]"
                  strokeWidth={1.75}
                />
                <span>{c.location}</span>
              </p>
            </div>
          </div>

          {/* Direct Verified Links + Negative-Space Monolith Stamp */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <a
              href={SOCIAL_LINKS.github}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => playHoverTick(soundEnabled)}
              aria-label="Rio Ramadhan on GitHub"
              className="press-scale subtle-neon-ring inline-flex items-center gap-1.5 border border-[#141413]/25 bg-transparent px-3.5 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[#141413] transition-[background-color,color,border-color] duration-150 hover:border-[#141413] hover:bg-[#141413] hover:text-[#F4F1EA] dark:border-white/20 dark:text-[#F4F1EA] dark:hover:border-[#34F5B5] dark:hover:bg-[#34F5B5] dark:hover:text-[#08090B] whitespace-nowrap"
            >
              <FolderGit2 className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>GitHub</span>
              <ArrowUpRight className="h-3 w-3" strokeWidth={1.75} />
            </a>

            <a
              href={SOCIAL_LINKS.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => playHoverTick(soundEnabled)}
              aria-label="Rio Ramadhan on LinkedIn"
              className="press-scale subtle-neon-ring inline-flex items-center gap-1.5 border border-[#141413]/25 bg-transparent px-3.5 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[#141413] transition-[background-color,color,border-color] duration-150 hover:border-[#C9561E] hover:bg-[#C9561E] hover:text-[#F4F1EA] dark:border-white/20 dark:text-[#F4F1EA] dark:hover:border-[#F47C3C] dark:hover:bg-[#F47C3C] dark:hover:text-[#08090B] whitespace-nowrap"
            >
              <Linkedin className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>LinkedIn</span>
              <ArrowUpRight className="h-3 w-3" strokeWidth={1.75} />
            </a>

            <div
              aria-hidden="true"
              className="hidden h-9 w-9 items-center justify-center border border-[#141413]/15 bg-[#141413]/[0.03] text-[#141413]/80 sm:inline-flex dark:border-white/14 dark:bg-white/[0.03] dark:text-[#F4F1EA]/80"
            >
              {caretMark.renderSvg('h-6 w-6')}
            </div>
          </div>
        </div>

        {/* Hairline 2-Column Architectural Metadata Matrix */}
        <div className="mt-6 grid grid-cols-1 gap-px border border-[#141413]/15 bg-[#141413]/15 sm:grid-cols-2 dark:border-white/14 dark:bg-white/14">
          <div className="bg-[#FAF8F3] p-4 dark:bg-[#0D1014]">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#76736B] dark:text-[#848179]">
              PT. INDOMOBIL SUKSES INTERNASIONAL
            </span>
            <p className="mt-1.5 font-mono text-xs font-semibold tabular-nums text-[#141413] dark:text-[#E5E1D8]">
              {c.credentials}
            </p>
          </div>

          <div className="bg-[#FAF8F3] p-4 dark:bg-[#0D1014]">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#76736B] dark:text-[#848179]">
              {c.stackLabel}
            </span>
            <p className="mt-1.5 font-mono text-xs text-[#52504A] dark:text-[#B9B5AA]">
              C# / .NET 8 · Go · SQL Server · Flutter · Android · React · Three.js
            </p>
          </div>
        </div>

        {/* Sharp 0px Action Strip */}
        <div className="mt-6 flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              playKeyClick(soundEnabled);
              onExportCv();
            }}
            className="press-scale subtle-neon-ring inline-flex items-center gap-2 border border-[#141413] bg-[#141413] px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.1em] text-[#F4F1EA] transition-[background-color,color,border-color] duration-150 hover:border-[#008A60] hover:bg-[#008A60] dark:border-[#34F5B5] dark:bg-[#34F5B5] dark:text-[#08090B] dark:hover:bg-[#F4F1EA] dark:hover:border-[#F4F1EA] whitespace-nowrap cursor-pointer"
          >
            <FileDown className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>{c.exportCv}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              playHoverTick(soundEnabled);
              onOpenInquiry();
            }}
            className="press-scale subtle-neon-ring inline-flex items-center gap-2 border border-[#141413]/25 bg-transparent px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.1em] text-[#141413] transition-[background-color,color,border-color] duration-150 hover:border-[#141413] hover:bg-[#141413] hover:text-[#F4F1EA] dark:border-white/22 dark:text-[#F4F1EA] dark:hover:border-[#F4F1EA] dark:hover:bg-[#F4F1EA] dark:hover:text-[#08090B] whitespace-nowrap cursor-pointer"
          >
            <Mail className="h-3.5 w-3.5 text-[#008A60] dark:text-[#34F5B5]" strokeWidth={1.75} />
            <span>{c.contact}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              playHoverTick(soundEnabled);
              onOpenAbout();
            }}
            className="press-scale subtle-neon-ring inline-flex items-center gap-1.5 border border-transparent px-3 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.1em] text-[#52504A] transition-colors hover:border-[#141413]/20 hover:text-[#141413] dark:text-[#9A9891] dark:hover:border-white/20 dark:hover:text-[#F4F1EA] whitespace-nowrap cursor-pointer"
          >
            <span>{c.viewDossier}</span>
            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
          </button>
        </div>
      </div>
    </aside>
  );
}
