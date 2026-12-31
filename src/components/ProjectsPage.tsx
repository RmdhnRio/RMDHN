import { useState } from 'react';
import { ArrowUpRight, Code2, Figma, Layers, Sparkles } from 'lucide-react';
import { Locale, TRANSLATIONS } from '../i18n/translations';
import {
  DESIGN_PROFILES,
  GITHUB_PROJECTS,
  ProjectItem,
  SHOKUMU_DATA,
  SOCIAL_LINKS,
} from '../data/portfolioData';
import { V2_GRAIN_PALETTES } from '../data/v2Atmospheres';
import { NEGATIVE_SPACE_GLYPHS } from './NegativeSpaceGlyphs';
import { AsciiHoverText } from './AsciiHoverText';
import { ScrollReveal } from './ScrollReveal';
import { BottomDetailSheet } from './BottomDetailSheet';
import { playHoverTick, playKeyClick } from '../utils/sound';

interface ProjectsPageProps {
  locale: Locale;
  soundEnabled: boolean;
  onOpenInquiry: () => void;
}

type FilterCategory = 'all' | 'web' | 'mobile' | 'apps';

const UI_COPY: Record<
  Locale,
  {
    workLabel: string;
    workTitle: string;
    workSub: string;
    details: string;
    stack: string;
    role: string;
    team: string;
    period: string;
    repoUrl: string;
  }
> = {
  en: {
    workLabel: '01 · Production Work',
    workTitle: 'PT. Indomobil Sukses Internasional',
    workSub: 'Select a card for specs.',
    details: 'Scope',
    stack: 'Environment',
    role: 'Role',
    team: 'Team',
    period: 'Period',
    repoUrl: 'Repository',
  },
  id: {
    workLabel: '01 · Proyek Produksi',
    workTitle: 'PT. Indomobil Sukses Internasional',
    workSub: 'Pilih kartu untuk detail.',
    details: 'Cakupan',
    stack: 'Teknologi',
    role: 'Peran',
    team: 'Tim',
    period: 'Periode',
    repoUrl: 'Repositori',
  },
  jp: {
    workLabel: '01 · 実務プロジェクト',
    workTitle: 'PT. Indomobil Sukses Internasional',
    workSub: 'カード選択で詳細を表示。',
    details: '担当内容',
    stack: '開発環境',
    role: '役割',
    team: '体制',
    period: '期間',
    repoUrl: 'リポジトリ',
  },
};

export function ProjectsPage({ locale, soundEnabled }: ProjectsPageProps) {
  const t = TRANSLATIONS[locale].projects;
  const ui = UI_COPY[locale];
  const [category, setCategory] = useState<FilterCategory>('all');
  const [selectedRepo, setSelectedRepo] = useState<{
    project: ProjectItem;
    index: number;
  } | null>(null);
  const [selectedWorkId, setSelectedWorkId] = useState<string | null>(null);

  const selectedWork =
    SHOKUMU_DATA.projects.find((p) => p.id === selectedWorkId) ?? null;

  const filteredProjects =
    category === 'all'
      ? GITHUB_PROJECTS
      : GITHUB_PROJECTS.filter((project) => project.category === category);

  const selectedRepoPalette = selectedRepo
    ? V2_GRAIN_PALETTES[selectedRepo.index % V2_GRAIN_PALETTES.length]
    : null;
  const selectedRepoGlyph = selectedRepo
    ? NEGATIVE_SPACE_GLYPHS[selectedRepo.index % NEGATIVE_SPACE_GLYPHS.length]
    : null;

  return (
    <div className="space-y-24 lg:space-y-32">
      {/* Spacious Editorial Header */}
      <section className="border-b border-[#141413]/18 pb-10 pt-2 dark:border-white/14">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-[#008A60] dark:text-[#34F5B5]">
              {t.eyebrow}
            </p>
            <h1
              data-cursor="large"
              className="mt-4 font-display text-[clamp(2.25rem,4.4vw,3.8rem)] font-extrabold uppercase leading-[0.96] tracking-[-0.03em] text-[#141413] [text-wrap:balance] dark:text-[#F4F1EA]"
            >
              {t.title}
            </h1>
            <p className="mt-4 font-mono text-xs sm:text-[13px] text-[#52504A] dark:text-[#9A9891]">
              {t.subtitle}
            </p>
          </div>

          <a
            href={SOCIAL_LINKS.github}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => playKeyClick(soundEnabled)}
            className="press-scale subtle-neon-ring hero-skew-btn inline-flex items-center gap-2.5 self-start border border-[#141413] bg-[#141413] px-5 py-3 font-mono text-xs font-bold uppercase tracking-[0.1em] text-[#F4F1EA] transition-[background-color,color,border-color] duration-150 hover:border-[#008A60] hover:bg-[#008A60] lg:self-end dark:border-[#34F5B5] dark:bg-[#34F5B5] dark:text-[#08090B] dark:hover:border-[#F4F1EA] dark:hover:bg-[#F4F1EA] whitespace-nowrap"
          >
            <Code2 className="h-3.5 w-3.5" strokeWidth={2} />
            <AsciiHoverText text={t.githubShortcut} />
            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2} />
          </a>
        </div>
      </section>

      {/* 01 · Public GitHub Repositories — Preserved Grainy Color + Geometric Glyph Art Cards */}
      <section className="space-y-10">
        <ScrollReveal className="flex flex-col justify-between gap-6 border-b border-[#141413]/16 pb-6 sm:flex-row sm:items-end dark:border-white/14">
          <div>
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#008A60] dark:text-[#34F5B5]">
              {t.repoSectionLabel}
            </p>
            <h2 className="mt-2 font-display text-2xl font-extrabold uppercase tracking-[-0.02em] text-[#141413] sm:text-3xl dark:text-[#F4F1EA]">
              {t.repoSectionTitle}
            </h2>
          </div>

          <div className="inline-flex flex-wrap gap-px border border-[#141413]/18 bg-[#141413]/18 dark:border-white/16 dark:bg-white/16">
            {(['all', 'web', 'mobile', 'apps'] as FilterCategory[]).map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    playHoverTick(soundEnabled);
                    setCategory(cat);
                  }}
                  className={`press-scale px-4 py-2.5 font-mono text-[11px] font-bold uppercase tracking-[0.08em] transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#141413] text-[#F4F1EA] dark:bg-[#34F5B5] dark:text-[#08090B]'
                      : 'bg-[#FAF8F3] text-[#52504A] hover:bg-[#141413]/10 hover:text-[#141413] dark:bg-[#0D1014] dark:text-[#9A9891] dark:hover:bg-white/10 dark:hover:text-[#F4F1EA]'
                  }`}
                >
                  {t.categories[cat]}
                </button>
              );
            })}
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {filteredProjects.map((project) => {
            const globalIdx = GITHUB_PROJECTS.findIndex((p) => p.id === project.id);
            const idx = globalIdx >= 0 ? globalIdx : 0;
            const palette = V2_GRAIN_PALETTES[idx % V2_GRAIN_PALETTES.length];
            const glyph = NEGATIVE_SPACE_GLYPHS[idx % NEGATIVE_SPACE_GLYPHS.length];
            const active = selectedRepo?.project.id === project.id;

            return (
              <button
                key={project.id}
                type="button"
                onClick={() => {
                  setSelectedWorkId(null);
                  setSelectedRepo({ project, index: idx });
                }}
                onMouseEnter={() => playHoverTick(soundEnabled)}
                className={`press-scale group flex flex-col overflow-hidden border bg-[#FAF8F3] text-left transition-colors hover:border-[#141413] dark:bg-[#0B0E13] dark:hover:border-[#34F5B5] cursor-pointer ${
                  active
                    ? 'border-[#008A60] ring-1 ring-[#008A60] dark:border-[#34F5B5] dark:ring-[#34F5B5]'
                    : 'border-[#141413]/18 dark:border-white/14'
                }`}
              >
                {/* Grainy Color + Geometric Glyph Art Top Plate */}
                <div
                  className="contain-paint relative flex h-44 flex-col justify-between overflow-hidden p-5 text-[#FAF8F3]"
                  style={{ backgroundImage: palette.cardStripBg }}
                >
                  <div
                    aria-hidden="true"
                    className="glyph-dither-overlay pointer-events-none absolute inset-0"
                    style={{ opacity: palette.ditherOpacity }}
                  />
                  <div
                    aria-hidden="true"
                    className="glyph-analog-grain pointer-events-none absolute inset-0 opacity-45"
                  />

                  <div className="relative z-10 flex items-center justify-between gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.14em]">
                    <span className="bg-black/48 px-2.5 py-1 text-[#FAF8F3] backdrop-blur-xs">
                      {project.code}
                    </span>
                    <span className="bg-black/48 px-2.5 py-1 text-[#FAF8F3]/90 tabular-nums backdrop-blur-xs">
                      {project.year}
                    </span>
                  </div>

                  <div className="relative z-10 flex items-end justify-between gap-4">
                    <div className="text-white transition-transform duration-300 ease-out group-hover:scale-105">
                      {glyph.renderSvg('h-14 w-14 sm:h-16 sm:w-16')}
                    </div>

                    <div className="text-right font-mono leading-snug">
                      <div className="text-[10px] uppercase tracking-[0.14em] text-white/75">
                        {glyph.code} · {project.category.toUpperCase()}
                      </div>
                      <div className="mt-0.5 text-xs font-bold text-white">
                        {project.stack[0]}
                      </div>
                      <div className="mt-0.5 text-[10px] text-white/70">
                        {palette.label}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Spacious Minimal Card Body */}
                <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="truncate font-mono text-[11px] font-semibold text-[#008A60] dark:text-[#34F5B5]">
                        {project.repoName}
                      </span>
                      <ArrowUpRight
                        className="h-4 w-4 shrink-0 text-[#76736B] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#141413] dark:text-[#848179] dark:group-hover:text-[#F4F1EA]"
                        strokeWidth={1.9}
                      />
                    </div>

                    <h3 className="mt-2.5 font-display text-lg font-extrabold leading-snug tracking-[-0.015em] text-[#141413] dark:text-[#F4F1EA]">
                      {project.title[locale]}
                    </h3>
                  </div>

                  <div className="mt-6 border-t border-[#141413]/12 pt-4 font-mono text-[11px] text-[#76736B] truncate dark:border-white/10 dark:text-[#848179]">
                    {project.stack.slice(0, 3).join(' · ')}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 02 · Factual Enterprise Work Cards (Indomobil Shokumukeirekisho — Localized Dates) */}
      <section className="space-y-10">
        <ScrollReveal className="flex flex-wrap items-end justify-between gap-4 border-b border-[#141413]/16 pb-6 dark:border-white/14">
          <div>
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#C9561E] dark:text-[#F47C3C]">
              {ui.workLabel}
            </p>
            <h2 className="mt-2 font-display text-2xl font-extrabold uppercase tracking-[-0.02em] text-[#141413] sm:text-3xl dark:text-[#F4F1EA]">
              {ui.workTitle}
            </h2>
          </div>
          <span className="font-mono text-xs text-[#76736B] dark:text-[#848179]">
            {ui.workSub}
          </span>
        </ScrollReveal>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-8">
          {SHOKUMU_DATA.projects.map((proj, idx) => {
            const active = selectedWorkId === proj.id;
            return (
              <button
                key={proj.id}
                type="button"
                onClick={() => {
                  setSelectedRepo(null);
                  setSelectedWorkId(proj.id);
                }}
                onMouseEnter={() => playHoverTick(soundEnabled)}
                className={`press-scale group flex flex-col justify-between border bg-[#FAF8F3] p-6 sm:p-7 text-left transition-colors hover:border-[#141413] dark:bg-[#0B0E13] dark:hover:border-[#34F5B5] cursor-pointer ${
                  active
                    ? 'border-[#008A60] ring-1 ring-[#008A60] dark:border-[#34F5B5] dark:ring-[#34F5B5]'
                    : 'border-[#141413]/16 dark:border-white/14'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-3 font-mono text-[11px]">
                    <span
                      className={`font-bold uppercase tracking-[0.1em] tabular-nums ${
                        idx % 2 === 1
                          ? 'text-[#C9561E] dark:text-[#F47C3C]'
                          : 'text-[#008A60] dark:text-[#34F5B5]'
                      }`}
                    >
                      {proj.number} · {proj.periodLocalized[locale]}
                    </span>
                    <ArrowUpRight
                      className="h-4 w-4 shrink-0 text-[#76736B] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#141413] dark:text-[#848179] dark:group-hover:text-[#F4F1EA]"
                      strokeWidth={1.9}
                    />
                  </div>

                  <h3 className="mt-4 font-display text-lg font-extrabold leading-snug tracking-[-0.015em] text-[#141413] dark:text-[#F4F1EA]">
                    {proj.titleLocalized[locale]}
                  </h3>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#141413]/12 pt-4 font-mono text-[11px] text-[#76736B] dark:border-white/10 dark:text-[#848179]">
                  <span className="truncate">{proj.roleLocalized[locale]}</span>
                  <span className="shrink-0 tabular-nums">{proj.teamLocalized[locale]}</span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 03 · Verified Dribbble & Figma Profiles */}
      <section className="space-y-10">
        <ScrollReveal className="flex flex-wrap items-end justify-between gap-4 border-b border-[#141413]/16 pb-6 dark:border-white/14">
          <div>
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#008A60] dark:text-[#34F5B5]">
              {t.designEyebrow}
            </p>
            <h2 className="mt-2 font-display text-2xl font-extrabold uppercase tracking-[-0.02em] text-[#141413] sm:text-3xl dark:text-[#F4F1EA]">
              {t.designTitle}
            </h2>
          </div>
          <span className="font-mono text-xs text-[#76736B] dark:text-[#848179]">
            {t.designSubtitle}
          </span>
        </ScrollReveal>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-8">
          {DESIGN_PROFILES.map((profile) => {
            const isFigma = profile.platform === 'figma';
            return (
              <a
                key={profile.id}
                href={profile.url}
                target="_blank"
                rel="noopener noreferrer"
                onMouseEnter={() => playHoverTick(soundEnabled)}
                className="press-scale group flex items-center justify-between gap-5 border border-[#141413]/16 bg-[#FAF8F3] p-7 transition-colors hover:border-[#141413] dark:border-white/14 dark:bg-[#0B0E13] dark:hover:border-[#34F5B5]"
              >
                <div className="flex items-center gap-4">
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center border ${
                      isFigma
                        ? 'border-[#C9561E]/35 text-[#C9561E] dark:border-[#F47C3C]/35 dark:text-[#F47C3C]'
                        : 'border-[#008A60]/35 text-[#008A60] dark:border-[#34F5B5]/35 dark:text-[#34F5B5]'
                    }`}
                  >
                    {isFigma ? (
                      <Figma className="h-5 w-5" strokeWidth={1.8} />
                    ) : (
                      <Sparkles className="h-5 w-5" strokeWidth={1.8} />
                    )}
                  </div>
                  <div>
                    <div className="font-display text-lg font-extrabold uppercase tracking-[-0.015em] text-[#141413] dark:text-[#F4F1EA]">
                      <AsciiHoverText text={profile.name} />
                    </div>
                    <div className="mt-0.5 font-mono text-xs text-[#76736B] dark:text-[#848179]">
                      {profile.handle} · {profile.label[locale]}
                    </div>
                  </div>
                </div>

                <ArrowUpRight
                  className="h-5 w-5 shrink-0 text-[#76736B] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#141413] dark:text-[#848179] dark:group-hover:text-[#F4F1EA]"
                  strokeWidth={1.9}
                />
              </a>
            );
          })}
        </div>
      </section>

      {/* Bottom Detail Sheet: Production Work */}
      <BottomDetailSheet
        open={Boolean(selectedWork)}
        onClose={() => setSelectedWorkId(null)}
        soundEnabled={soundEnabled}
        accent="amber"
        kicker={
          selectedWork
            ? `PROJECT ${selectedWork.number} · ${selectedWork.periodLocalized[locale]}`
            : undefined
        }
        title={selectedWork ? selectedWork.titleLocalized[locale] : ''}
        subtitle={
          selectedWork
            ? `${selectedWork.roleLocalized[locale]} · ${selectedWork.teamLocalized[locale]}`
            : undefined
        }
        meta={selectedWork ? [SHOKUMU_DATA.companyName, selectedWork.environment] : undefined}
        actions={
          selectedWork
            ? [
                {
                  label: TRANSLATIONS[locale].notes.closeNote,
                  onClick: () => setSelectedWorkId(null),
                },
              ]
            : undefined
        }
      >
        {selectedWork && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-4 space-y-3 border border-[#141413]/14 bg-[#F4F1EA] p-5 dark:border-white/12 dark:bg-[#080A0E]">
              <div>
                <div className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#76736B] dark:text-[#848179]">
                  {ui.stack}
                </div>
                <div className="mt-1 font-mono text-xs text-[#141413] dark:text-[#EAE6DD]">
                  {selectedWork.environment}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 border-t border-[#141413]/12 pt-3 dark:border-white/10">
                <div>
                  <div className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#76736B] dark:text-[#848179]">
                    {ui.role}
                  </div>
                  <div className="mt-0.5 text-xs font-semibold text-[#141413] dark:text-[#F4F1EA]">
                    {selectedWork.roleLocalized[locale]}
                  </div>
                </div>
                <div>
                  <div className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#76736B] dark:text-[#848179]">
                    {ui.team}
                  </div>
                  <div className="mt-0.5 font-mono text-xs text-[#141413] dark:text-[#F4F1EA]">
                    {selectedWork.teamLocalized[locale]}
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-8 space-y-3">
              <div className="font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#008A60] dark:text-[#34F5B5]">
                {ui.details}
              </div>
              <ul className="space-y-2.5">
                {selectedWork.detailsLocalized[locale].map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm leading-relaxed text-[#34332F] dark:text-[#D9D5CA]"
                  >
                    <Layers
                      className="mt-1 h-3.5 w-3.5 shrink-0 text-[#C9561E] dark:text-[#F47C3C]"
                      strokeWidth={1.9}
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </BottomDetailSheet>

      {/* Bottom Detail Sheet: GitHub Repository (Grainy Color + Glyph Art Visual) */}
      <BottomDetailSheet
        open={Boolean(selectedRepo)}
        onClose={() => setSelectedRepo(null)}
        soundEnabled={soundEnabled}
        accent="emerald"
        kicker={selectedRepo ? `${selectedRepo.project.code} · ${selectedRepo.project.year}` : undefined}
        title={selectedRepo ? selectedRepo.project.title[locale] : ''}
        subtitle={selectedRepo ? selectedRepo.project.repoName : undefined}
        meta={selectedRepo ? selectedRepo.project.stack : undefined}
        actions={
          selectedRepo
            ? [
                {
                  label: t.openRepo,
                  href: selectedRepo.project.repoUrl,
                  primary: true,
                  external: true,
                },
              ]
            : undefined
        }
      >
        {selectedRepo && selectedRepoPalette && selectedRepoGlyph && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-12 md:items-center">
            <div
              className="contain-paint relative flex h-36 items-center justify-between overflow-hidden p-5 text-white md:col-span-5"
              style={{ backgroundImage: selectedRepoPalette.cardStripBg }}
            >
              <div
                aria-hidden="true"
                className="glyph-dither-overlay pointer-events-none absolute inset-0"
                style={{ opacity: selectedRepoPalette.ditherOpacity }}
              />
              <div
                aria-hidden="true"
                className="glyph-analog-grain pointer-events-none absolute inset-0 opacity-45"
              />
              <div className="relative z-10 text-white">
                {selectedRepoGlyph.renderSvg('h-16 w-16')}
              </div>
              <div className="relative z-10 text-right font-mono">
                <div className="text-[10px] uppercase tracking-[0.14em] text-white/75">
                  {selectedRepoGlyph.code} · {selectedRepo.project.category.toUpperCase()}
                </div>
                <div className="mt-0.5 text-sm font-bold text-white">
                  {selectedRepo.project.stack[0]}
                </div>
                <div className="mt-0.5 text-[10px] text-white/75">
                  {selectedRepoPalette.label}
                </div>
              </div>
            </div>

            <div className="space-y-3 md:col-span-7">
              <p className="text-sm leading-relaxed text-[#34332F] dark:text-[#D9D5CA]">
                {selectedRepo.project.summary[locale]}
              </p>
              <div className="font-mono text-xs text-[#76736B] dark:text-[#848179]">
                {ui.repoUrl}: {selectedRepo.project.repoUrl}
              </div>
            </div>
          </div>
        )}
      </BottomDetailSheet>
    </div>
  );
}
