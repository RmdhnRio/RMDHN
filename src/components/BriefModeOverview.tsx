import { useState } from 'react';
import { ArrowUpRight, Download, FileText, Mail } from 'lucide-react';
import { Locale, PageId } from '../i18n/translations';
import {
  GITHUB_PROJECTS,
  RIREKISHO_DATA,
  SHOKUMU_DATA,
  SOCIAL_LINKS,
} from '../data/portfolioData';
import { ResumePrintMode } from './ResumePrintSheet';
import { BottomDetailSheet } from './BottomDetailSheet';
import { playHoverTick, playKeyClick } from '../utils/sound';

interface BriefModeOverviewProps {
  locale: Locale;
  soundEnabled: boolean;
  onNavigate: (page: PageId) => void;
  onExportPdf: (mode: ResumePrintMode) => void;
  onOpenInquiry: () => void;
  onExitBriefMode: () => void;
}

const BRIEF_COPY: Record<
  Locale,
  {
    kicker: string;
    role: string;
    subtitle: string;
    expTitle: string;
    reposTitle: string;
    switchInteractive: string;
    openResume: string;
    pdfCombined: string;
    contact: string;
    allProjects: string;
  }
> = {
  en: {
    kicker: 'BRIEF MODE · FAST READ',
    role: 'Rio Ramadhan · Full-Stack Engineer',
    subtitle: '5+ yrs PT. Indomobil · .NET 8 · Go · Flutter · JLPT N3 · TOEIC 840',
    expTitle: 'Production Work (PT. Indomobil)',
    reposTitle: 'Public GitHub Repositories',
    switchInteractive: 'Interactive Mode',
    openResume: 'Full Resume',
    pdfCombined: 'PDF CV',
    contact: 'Contact',
    allProjects: 'All Projects',
  },
  id: {
    kicker: 'MODE RINGKAS',
    role: 'Rio Ramadhan · Full-Stack Engineer',
    subtitle: '5+ thn PT. Indomobil · .NET 8 · Go · Flutter · JLPT N3 · TOEIC 840',
    expTitle: 'Proyek Produksi (PT. Indomobil)',
    reposTitle: 'Repositori GitHub Publik',
    switchInteractive: 'Mode Interaktif',
    openResume: 'Resume Lengkap',
    pdfCombined: 'PDF CV',
    contact: 'Kontak',
    allProjects: 'Semua Proyek',
  },
  jp: {
    kicker: 'ブリーフモード',
    role: 'リオ・ラマダン · フルスタック開発者',
    subtitle: 'PT. Indomobil 5年以上 · .NET 8 · Go · Flutter · JLPT N3 · TOEIC 840',
    expTitle: '実務プロジェクト（PT. Indomobil）',
    reposTitle: '公開GitHubリポジトリ',
    switchInteractive: 'インタラクティブへ',
    openResume: '履歴書・職務経歴書',
    pdfCombined: 'PDF出力',
    contact: '連絡する',
    allProjects: '全プロジェクト',
  },
};

export function BriefModeOverview({
  locale,
  soundEnabled,
  onNavigate,
  onExportPdf,
  onOpenInquiry,
  onExitBriefMode,
}: BriefModeOverviewProps) {
  const c = BRIEF_COPY[locale];
  const [selectedWorkId, setSelectedWorkId] = useState<string | null>(null);
  const selectedWork = SHOKUMU_DATA.projects.find((p) => p.id === selectedWorkId) ?? null;

  return (
    <div className="space-y-12">
      {/* Header */}
      <section className="border border-[#141413]/22 bg-[#FAF8F3] p-6 sm:p-9 dark:border-white/18 dark:bg-[#0D1014]">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono text-[10.5px] font-bold uppercase tracking-[0.18em] text-[#008A60] dark:text-[#34F5B5]">
              {c.kicker}
            </p>
            <h1 className="mt-2 font-display text-3xl font-extrabold uppercase tracking-[-0.03em] text-[#141413] sm:text-4xl dark:text-[#F4F1EA]">
              {c.role}
            </h1>
            <p className="mt-2 font-mono text-xs text-[#52504A] dark:text-[#A8A49B]">
              {c.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                playKeyClick(soundEnabled);
                onExportPdf('both');
              }}
              className="press-scale inline-flex items-center gap-1.5 border border-[#141413] bg-[#141413] px-3.5 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[#F4F1EA] hover:border-[#008A60] hover:bg-[#008A60] dark:border-[#34F5B5] dark:bg-[#34F5B5] dark:text-[#08090B] cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" strokeWidth={2} />
              <span>{c.pdfCombined}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                playKeyClick(soundEnabled);
                onNavigate('about');
              }}
              className="press-scale inline-flex items-center gap-1.5 border border-[#141413]/25 px-3.5 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[#141413] hover:bg-[#141413] hover:text-[#F4F1EA] dark:border-white/22 dark:text-[#F4F1EA] dark:hover:bg-[#F4F1EA] dark:hover:text-[#08090B] cursor-pointer"
            >
              <FileText className="h-3.5 w-3.5" strokeWidth={1.8} />
              <span>{c.openResume}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                playKeyClick(soundEnabled);
                onOpenInquiry();
              }}
              className="press-scale inline-flex items-center gap-1.5 border border-[#C9561E] bg-[#C9561E] px-3.5 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[#F4F1EA] dark:border-[#F47C3C] dark:bg-[#F47C3C] dark:text-[#08090B] cursor-pointer"
            >
              <Mail className="h-3.5 w-3.5" strokeWidth={1.8} />
              <span>{c.contact}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                playHoverTick(soundEnabled);
                onExitBriefMode();
              }}
              className="press-scale border border-[#141413]/20 px-3 py-2 font-mono text-[11px] font-semibold text-[#76736B] hover:text-[#141413] dark:border-white/18 dark:text-[#9A9891] dark:hover:text-[#F4F1EA] cursor-pointer"
            >
              {c.switchInteractive}
            </button>
          </div>
        </div>

        {/* Verified Credentials Bar */}
        <div className="mt-6 grid grid-cols-2 gap-px border border-[#141413]/18 bg-[#141413]/18 sm:grid-cols-4 dark:border-white/14 dark:bg-white/14">
          {RIREKISHO_DATA.licenses.map((lic) => (
            <div key={lic.jp} className="bg-[#F4F1EA] p-3.5 dark:bg-[#08090B]">
              <div className="font-mono text-[10px] font-bold tabular-nums text-[#008A60] dark:text-[#34F5B5]">
                {lic.year}/{lic.month}
              </div>
              <div className="mt-0.5 text-xs font-bold text-[#141413] dark:text-[#F4F1EA]">
                {lic[locale]}
              </div>
            </div>
          ))}
          <a
            href={SOCIAL_LINKS.github}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col justify-between bg-[#F4F1EA] p-3.5 hover:bg-[#EAE5DA] dark:bg-[#08090B] dark:hover:bg-[#11151C]"
          >
            <div className="font-mono text-[10px] font-bold text-[#C9561E] dark:text-[#F47C3C]">
              GITHUB
            </div>
            <div className="mt-0.5 flex items-center justify-between text-xs font-bold text-[#141413] dark:text-[#F4F1EA]">
              <span>@RmdhnRio</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </div>
          </a>
        </div>
      </section>

      {/* Factual Indomobil Projects */}
      <section className="space-y-4">
        <div className="flex items-center justify-between border-b border-[#141413]/16 pb-3 dark:border-white/14">
          <h2 className="font-display text-xl font-extrabold uppercase tracking-[-0.02em] text-[#141413] dark:text-[#F4F1EA]">
            {c.expTitle}
          </h2>
          <span className="font-mono text-xs text-[#76736B] dark:text-[#848179]">
            {SHOKUMU_DATA.periodLocalized[locale]}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-px border border-[#141413]/20 bg-[#141413]/20 md:grid-cols-2 dark:border-white/16 dark:bg-white/16">
          {SHOKUMU_DATA.projects.map((proj) => (
            <button
              key={proj.id}
              type="button"
              onClick={() => setSelectedWorkId(proj.id)}
              onMouseEnter={() => playHoverTick(soundEnabled)}
              className="press-scale group flex flex-col justify-between bg-[#FAF8F3] p-5 text-left hover:bg-[#F4F1EA] dark:bg-[#0D1014] dark:hover:bg-[#12161D] cursor-pointer"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-mono text-[10.5px] font-bold text-[#008A60] dark:text-[#34F5B5]">
                    {proj.number} · {proj.periodLocalized[locale]}
                  </div>
                  <h3 className="mt-1 font-display text-base font-extrabold uppercase text-[#141413] dark:text-[#F4F1EA]">
                    {proj.titleLocalized[locale]}
                  </h3>
                </div>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-[#76736B] group-hover:text-[#141413] dark:text-[#848179] dark:group-hover:text-[#F4F1EA]" />
              </div>
              <div className="mt-3 font-mono text-[10.5px] text-[#76736B] truncate dark:text-[#848179]">
                {proj.environment}
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Public GitHub Repos */}
      <section className="space-y-4">
        <div className="flex items-center justify-between border-b border-[#141413]/16 pb-3 dark:border-white/14">
          <h2 className="font-display text-xl font-extrabold uppercase tracking-[-0.02em] text-[#141413] dark:text-[#F4F1EA]">
            {c.reposTitle}
          </h2>
          <button
            type="button"
            onClick={() => {
              playKeyClick(soundEnabled);
              onNavigate('projects');
            }}
            className="font-mono text-xs font-bold uppercase text-[#008A60] hover:underline dark:text-[#34F5B5] cursor-pointer"
          >
            {c.allProjects} →
          </button>
        </div>

        <div className="grid grid-cols-1 gap-px border border-[#141413]/20 bg-[#141413]/20 sm:grid-cols-2 lg:grid-cols-4 dark:border-white/16 dark:bg-white/16">
          {GITHUB_PROJECTS.map((repo) => (
            <a
              key={repo.id}
              href={repo.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="press-scale group flex items-center justify-between gap-2 bg-[#FAF8F3] p-4 hover:bg-[#F4F1EA] dark:bg-[#0D1014] dark:hover:bg-[#12161D]"
            >
              <div className="min-w-0">
                <div className="truncate font-display text-sm font-extrabold uppercase text-[#141413] dark:text-[#F4F1EA]">
                  {repo.title[locale]}
                </div>
                <div className="truncate font-mono text-[10px] text-[#76736B] dark:text-[#848179]">
                  {repo.repoName}
                </div>
              </div>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-[#76736B] group-hover:text-[#008A60] dark:group-hover:text-[#34F5B5]" />
            </a>
          ))}
        </div>
      </section>

      <BottomDetailSheet
        open={Boolean(selectedWork)}
        onClose={() => setSelectedWorkId(null)}
        soundEnabled={soundEnabled}
        accent="amber"
        kicker={selectedWork ? `PROJECT ${selectedWork.number} · ${selectedWork.periodLocalized[locale]}` : undefined}
        title={selectedWork ? selectedWork.titleLocalized[locale] : ''}
        subtitle={
          selectedWork
            ? `${selectedWork.roleLocalized[locale]} · ${selectedWork.teamLocalized[locale]}`
            : undefined
        }
        meta={selectedWork ? [selectedWork.environment] : undefined}
      >
        {selectedWork && (
          <ul className="space-y-2">
            {selectedWork.detailsLocalized[locale].map((line) => (
              <li key={line} className="text-sm leading-relaxed text-[#34332F] dark:text-[#D9D5CA]">
                · {line}
              </li>
            ))}
          </ul>
        )}
      </BottomDetailSheet>
    </div>
  );
}
