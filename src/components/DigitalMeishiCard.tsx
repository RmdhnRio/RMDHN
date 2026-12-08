import { ArrowUpRight, FileDown, FolderGit2, Linkedin, Mail, MapPin } from 'lucide-react';
import { Locale } from '../i18n/translations';
import { RIREKISHO_DATA, SOCIAL_LINKS } from '../data/portfolioData';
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
  }
> = {
  en: {
    kicker: 'Digital Meishi · 名刺',
    role: 'Full-Stack Software Engineer & Interactive UI Craft',
    location: 'Bogor / Jakarta, Indonesia · Open to Japan (Tokyo / Osaka / Fukuoka)',
    credentials: '5+ Yrs Enterprise · JLPT N3 (Jan 2026) · TOEIC L&R 840 (Apr 2026)',
    stackLabel: 'Core Stack',
    exportCv: 'Download CV (PDF)',
    contact: 'Email Rio',
    viewDossier: 'Full 履歴書 / Resume',
  },
  id: {
    kicker: 'Digital Meishi · Kartu Nama 名刺',
    role: 'Full-Stack Software Engineer & Interactive UI Craft',
    location: 'Bogor / Jakarta, Indonesia · Siap Relokasi Jepang (Tokyo / Osaka / Fukuoka)',
    credentials: '5+ Tahun Enterprise · JLPT N3 (Jan 2026) · TOEIC L&R 840 (Apr 2026)',
    stackLabel: 'Teknologi Inti',
    exportCv: 'Unduh CV (PDF)',
    contact: 'Kirim Email',
    viewDossier: 'Lihat 履歴書 Lengkap',
  },
  jp: {
    kicker: 'デジタル名刺 · DIGITAL MEISHI',
    role: 'フルスタック開発者 & インタラクティブUIエンジニア',
    location: 'インドネシア在住 · 日本勤務希望（東京・大阪・福岡）',
    credentials: '実務約5年 · JLPT N3（2026年1月）· TOEIC L&R 840点（2026年4月）',
    stackLabel: '主要技術',
    exportCv: '履歴書PDFを出力',
    contact: 'メール相談',
    viewDossier: '履歴書・経歴書を見る',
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

  return (
    <aside
      aria-label="Digital Meishi — Rio Ramadhan Identity Card"
      className={`frosted-panel rounded-[24px] ${
        compact ? 'p-5 sm:p-6' : 'p-6 sm:p-8'
      }`}
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-4">
          {/* Clean Monochrome Avatar Frame */}
          <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-[#141413]/14 bg-[#E9E4D8] dark:border-white/14 dark:bg-[#141820]">
            <img
              src={RIREKISHO_DATA.placeholderPhotoUrl}
              alt="Rio Ramadhan portrait silhouette"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover object-top grayscale brightness-110 contrast-110"
            />
          </div>

          <div className="min-w-0">
            <div className="font-mono text-[11px] font-medium text-[#008A60] dark:text-[#34F5B5]">
              {c.kicker}
            </div>
            <div className="mt-1 flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
              <h2 className="font-display text-xl font-extrabold tracking-tight text-[#141413] sm:text-2xl dark:text-[#F4F1EA]">
                Rio Ramadhan
              </h2>
              <span className="font-mono text-xs text-[#76736B] dark:text-[#9A9891]">
                リオ・ラマダン
              </span>
            </div>
            <p className="mt-1 text-sm font-medium text-[#141413] dark:text-[#E5E1D8]">
              {c.role}
            </p>
            <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#52504A] dark:text-[#A9A69E]">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-[#C9561E] dark:text-[#F47C3C]" strokeWidth={1.75} />
              <span>{c.location}</span>
            </p>
          </div>
        </div>

        {/* Direct Verified Links */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <a
            href={SOCIAL_LINKS.github}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => playHoverTick(soundEnabled)}
            aria-label="Rio Ramadhan on GitHub"
            className="press-scale subtle-neon-ring inline-flex items-center gap-1.5 rounded-lg border border-[#141413]/14 px-3 py-2 text-xs font-semibold text-[#141413] hover:border-[#008A60] hover:text-[#008A60] dark:border-white/14 dark:text-[#F4F1EA] dark:hover:border-[#34F5B5] dark:hover:text-[#34F5B5] whitespace-nowrap"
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
            className="press-scale subtle-neon-ring inline-flex items-center gap-1.5 rounded-lg border border-[#141413]/14 px-3 py-2 text-xs font-semibold text-[#141413] hover:border-[#C9561E] hover:text-[#C9561E] dark:border-white/14 dark:text-[#F4F1EA] dark:hover:border-[#F47C3C] dark:hover:text-[#F47C3C] whitespace-nowrap"
          >
            <Linkedin className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>LinkedIn</span>
            <ArrowUpRight className="h-3 w-3" strokeWidth={1.75} />
          </a>
        </div>
      </div>

      {/* Unboxed Clean Metadata Row (Zero-Pill Discipline) */}
      <div className="mt-5 grid grid-cols-1 gap-3 border-t border-[#141413]/10 pt-4 text-xs sm:grid-cols-2 dark:border-white/10">
        <div>
          <span className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-[#76736B] dark:text-[#848179]">
            PT. Indomobil Sukses Internasional
          </span>
          <p className="mt-1 font-mono text-xs font-medium tabular-nums text-[#141413] dark:text-[#E5E1D8]">
            {c.credentials}
          </p>
        </div>

        <div>
          <span className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-[#76736B] dark:text-[#848179]">
            {c.stackLabel}
          </span>
          <p className="mt-1 font-mono text-xs text-[#52504A] dark:text-[#B9B5AA]">
            C# / .NET 8 · Go · SQL Server · Flutter · Android · React · Three.js
          </p>
        </div>
      </div>

      {/* Primary Action Strip */}
      <div className="mt-5 flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => {
            playKeyClick(soundEnabled);
            onExportCv();
          }}
          className="press-scale subtle-neon-ring inline-flex items-center gap-2 rounded-xl bg-[#141413] px-4 py-2.5 text-xs font-semibold text-[#F4F1EA] hover:bg-[#232321] dark:bg-[#34F5B5] dark:text-[#08090B] dark:hover:bg-[#57F9C4] whitespace-nowrap cursor-pointer"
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
          className="press-scale subtle-neon-ring inline-flex items-center gap-2 rounded-xl border border-[#141413]/14 bg-[#FAF8F3]/80 px-4 py-2.5 text-xs font-semibold text-[#141413] hover:border-[#008A60] dark:border-white/14 dark:bg-[#111419]/80 dark:text-[#F4F1EA] dark:hover:border-[#34F5B5] whitespace-nowrap cursor-pointer"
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
          className="press-scale subtle-neon-ring inline-flex items-center gap-1 rounded-xl px-3 py-2.5 text-xs font-medium text-[#52504A] hover:text-[#141413] dark:text-[#9A9891] dark:hover:text-[#F4F1EA] whitespace-nowrap cursor-pointer"
        >
          <span>{c.viewDossier}</span>
          <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
        </button>
      </div>
    </aside>
  );
}
