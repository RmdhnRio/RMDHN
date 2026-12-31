import { useState } from 'react';
import { ArrowUpRight, Check, Copy, Download, Mail, MapPin } from 'lucide-react';
import { Locale } from '../i18n/translations';
import { RIREKISHO_DATA, SOCIAL_LINKS } from '../data/portfolioData';
import { ResumePrintMode } from './ResumePrintSheet';
import { playKeyClick } from '../utils/sound';

interface DigitalMeishiCardProps {
  locale: Locale;
  soundEnabled: boolean;
  onExportPdf: (mode: ResumePrintMode) => void;
  onOpenAbout: () => void;
  onOpenInquiry: () => void;
}

const MEISHI_COPY: Record<
  Locale,
  {
    badge: string;
    role: string;
    location: string;
    stack: string;
    copyEmail: string;
    copied: string;
    resumeBtn: string;
    pdfBtn: string;
    mailBtn: string;
  }
> = {
  en: {
    badge: 'MEISHI · CONTACT CARD',
    role: 'Full-Stack Engineer · PT. Indomobil',
    location: 'Bogor, ID · Tokyo / Osaka / Fukuoka Ready',
    stack: '.NET 8 · Go · Flutter · SQL Server · Docker',
    copyEmail: 'Copy Email',
    copied: 'Copied',
    resumeBtn: 'Resume',
    pdfBtn: 'PDF CV',
    mailBtn: 'Email',
  },
  id: {
    badge: 'MEISHI · KARTU KONTAK',
    role: 'Full-Stack Engineer · PT. Indomobil',
    location: 'Bogor, ID · Siap Tokyo / Osaka / Fukuoka',
    stack: '.NET 8 · Go · Flutter · SQL Server · Docker',
    copyEmail: 'Salin Email',
    copied: 'Tersalin',
    resumeBtn: 'Resume',
    pdfBtn: 'PDF CV',
    mailBtn: 'Email',
  },
  jp: {
    badge: '名刺 · CONTACT CARD',
    role: 'フルスタック開発者 · PT. Indomobil',
    location: 'インドネシア在住 · 東京／大阪／福岡 勤務希望',
    stack: '.NET 8 · Go · Flutter · SQL Server · Docker',
    copyEmail: 'メールコピー',
    copied: 'コピー済',
    resumeBtn: '履歴書',
    pdfBtn: 'PDF出力',
    mailBtn: 'メール',
  },
};

export function DigitalMeishiCard({
  locale,
  soundEnabled,
  onExportPdf,
  onOpenAbout,
  onOpenInquiry,
}: DigitalMeishiCardProps) {
  const c = MEISHI_COPY[locale];
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    playKeyClick(soundEnabled);
    try {
      await navigator.clipboard.writeText(SOCIAL_LINKS.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="relative border border-[#141413]/22 bg-[#FAF8F3] p-6 sm:p-8 dark:border-white/18 dark:bg-[#0D1014]">
      <span
        aria-hidden="true"
        className="absolute left-0 top-0 h-3 w-3 bg-[#008A60] dark:bg-[#34F5B5]"
        style={{ clipPath: 'polygon(0 0, 100% 0, 0 100%)' }}
      />
      <span
        aria-hidden="true"
        className="absolute right-0 bottom-0 h-3 w-3 bg-[#C9561E] dark:bg-[#F47C3C]"
        style={{ clipPath: 'polygon(100% 0, 100% 100%, 0 100%)' }}
      />

      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
        <div className="space-y-1.5">
          <div className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#008A60] dark:text-[#34F5B5]">
            {c.badge} · {RIREKISHO_DATA.furigana}
          </div>
          <div className="font-display text-2xl font-extrabold uppercase tracking-[-0.02em] text-[#141413] dark:text-[#F4F1EA]">
            {RIREKISHO_DATA.fullName}
          </div>
          <div className="text-sm font-medium text-[#45433E] dark:text-[#B9B5AA]">
            {c.role}
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 font-mono text-[11px] text-[#76736B] dark:text-[#848179]">
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3 w-3 text-[#C9561E] dark:text-[#F47C3C]" />
              {c.location}
            </span>
            <span aria-hidden="true">·</span>
            <span>{c.stack}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="press-scale subtle-neon-ring inline-flex items-center gap-1.5 border border-[#141413]/22 px-3.5 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.06em] text-[#141413] hover:border-[#141413] hover:bg-[#141413] hover:text-[#F4F1EA] dark:border-white/22 dark:text-[#F4F1EA] dark:hover:border-[#F4F1EA] dark:hover:bg-[#F4F1EA] dark:hover:text-[#08090B] cursor-pointer"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-[#008A60] dark:text-[#34F5B5]" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            <span>{copied ? c.copied : c.copyEmail}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              playKeyClick(soundEnabled);
              onExportPdf('both');
            }}
            className="press-scale subtle-neon-ring inline-flex items-center gap-1.5 border border-[#141413]/22 px-3.5 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.06em] text-[#141413] hover:border-[#008A60] hover:bg-[#008A60] hover:text-[#F4F1EA] dark:border-white/22 dark:text-[#F4F1EA] dark:hover:border-[#34F5B5] dark:hover:bg-[#34F5B5] dark:hover:text-[#08090B] cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{c.pdfBtn}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              playKeyClick(soundEnabled);
              onOpenAbout();
            }}
            className="press-scale subtle-neon-ring inline-flex items-center gap-1.5 border border-[#141413]/22 px-3.5 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.06em] text-[#141413] hover:border-[#141413] hover:bg-[#141413] hover:text-[#F4F1EA] dark:border-white/22 dark:text-[#F4F1EA] dark:hover:border-[#F4F1EA] dark:hover:bg-[#F4F1EA] dark:hover:text-[#08090B] cursor-pointer"
          >
            <span>{c.resumeBtn}</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => {
              playKeyClick(soundEnabled);
              onOpenInquiry();
            }}
            className="press-scale subtle-neon-ring hero-skew-btn inline-flex items-center gap-1.5 border border-[#C9561E] bg-[#C9561E] px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.06em] text-[#F4F1EA] hover:border-[#141413] hover:bg-[#141413] dark:border-[#F47C3C] dark:bg-[#F47C3C] dark:text-[#08090B] dark:hover:border-[#F4F1EA] dark:hover:bg-[#F4F1EA] cursor-pointer"
          >
            <Mail className="h-3.5 w-3.5" />
            <span>{c.mailBtn}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
