import { useMemo, useState } from 'react';
import { ArrowUpRight, Code2, Figma, FolderGit2, Layers, Palette, RefreshCw } from 'lucide-react';
import { Locale, TRANSLATIONS } from '../i18n/translations';
import { DESIGN_SHOWCASE, GITHUB_PROJECTS, ProjectItem, SOCIAL_LINKS } from '../data/portfolioData';
import { V2_GRAIN_PALETTES, V2PaletteId } from '../data/v2Atmospheres';
import {
  NEGATIVE_SPACE_GLYPHS,
  PixelDisplayMetric,
  TechnicalLeaderCallout,
} from './NegativeSpaceGlyphs';
import { AsciiHoverText } from './AsciiHoverText';
import { ScrollReveal } from './ScrollReveal';
import { TradeoffErrorViewer } from './TradeoffErrorViewer';
import { playHoverTick, playKeyClick } from '../utils/sound';

interface ProjectsPageProps {
  locale: Locale;
  soundEnabled: boolean;
}

type CategoryFilter = 'all' | ProjectItem['category'];

const CYCLE_METRICS: Array<{
  pixel: string;
  label: Record<Locale, string>;
  detail: Record<Locale, string>;
  code: string;
  paletteId: V2PaletteId;
}> = [
  {
    pixel: '08',
    label: {
      en: 'Public GitHub Repositories',
      id: 'Repositori Publik GitHub',
      jp: '公開GitHubリポジトリ数',
    },
    detail: {
      en: 'Web platforms, Android native, fitness trackers & learning systems.',
      id: 'Platform web, Android native, pelacak kebugaran & sistem belajar.',
      jp: 'Web・Android・モバイル・日本語学習アプリまで幅広く公開。',
    },
    code: 'METRIC // REPO-08',
    paletteId: 'emerald-obsidian',
  },
  {
    pixel: '5+ YRS',
    label: {
      en: 'Enterprise Full-Stack Delivery',
      id: 'Pengalaman Full-Stack Enterprise',
      jp: 'エンタープライズ実務経験',
    },
    detail: {
      en: '.NET 8 Clean Architecture, Go Hexagonal, SQL Server & CI/CD.',
      id: '.NET 8 Clean Architecture, Go Hexagonal, SQL Server & CI/CD.',
      jp: '.NET 8・Goヘキサゴナル・SQL Server・Jenkins CI/CD運用。',
    },
    code: 'METRIC // EXP-05',
    paletteId: 'amber-solar',
  },
  {
    pixel: '840',
    label: {
      en: 'TOEIC Listening & Reading',
      id: 'Skor TOEIC Listening & Reading',
      jp: 'TOEIC L&R 公開スコア',
    },
    detail: {
      en: 'Certified Apr 2026 · Technical specs & global engineering teams.',
      id: 'Sertifikasi Apr 2026 · Siap kolaborasi & dokumentasi global.',
      jp: '2026年4月取得 · 英語での設計書読解・グローバル協業対応。',
    },
    code: 'METRIC // ENG-840',
    paletteId: 'cobalt-void',
  },
  {
    pixel: 'N3',
    label: {
      en: 'JLPT Certified · Studying N2',
      id: 'Lulus JLPT N3 · Menuju N2',
      jp: 'JLPT N3 合格 · N2挑戦中',
    },
    detail: {
      en: 'Certified Jan 2026 · Japan relocation ready (Tokyo / Osaka / Fukuoka).',
      id: 'Lulus Jan 2026 · Siap relokasi Jepang (Tokyo / Osaka / Fukuoka).',
      jp: '2026年1月合格 · 東京・大阪・福岡での長期勤務を希望。',
    },
    code: 'METRIC // JP-N3',
    paletteId: 'violet-obsidian',
  },
  {
    pixel: 'V2.0',
    label: {
      en: 'Bold-Square Grain Architecture',
      id: 'Arsitektur Bold-Square Grain V2',
      jp: 'V2 ボールドスクエア設計',
    },
    detail: {
      en: 'Zero static raster thumbnails — live optical glyphs & dither plates.',
      id: 'Tanpa thumbnail statis — glyph optik & pelat grainy gradient live.',
      jp: '静的サムネ廃止・光学グリフ＆グレイングラデーション可視化。',
    },
    code: 'METRIC // SYS-V2',
    paletteId: 'halftone-rose',
  },
];

export function ProjectsPage({ locale, soundEnabled }: ProjectsPageProps) {
  const t = TRANSLATIONS[locale].projects;
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('all');
  const [metricIdx, setMetricIdx] = useState(0);
  const [paletteId, setPaletteId] = useState<V2PaletteId>('emerald-obsidian');

  const categories: Array<{ id: CategoryFilter; label: string }> = [
    { id: 'all', label: t.categories.all },
    { id: 'web', label: t.categories.web },
    { id: 'mobile', label: t.categories.mobile },
    { id: 'apps', label: t.categories.apps },
  ];

  const featuredProject = GITHUB_PROJECTS.find((p) => p.featured) ?? GITHUB_PROJECTS[0];
  const currentMetric = CYCLE_METRICS[metricIdx];
  const activePalette =
    V2_GRAIN_PALETTES.find((p) => p.id === paletteId) ?? V2_GRAIN_PALETTES[0];

  const filteredProjects = useMemo(() => {
    if (activeCategory === 'all') return GITHUB_PROJECTS;
    return GITHUB_PROJECTS.filter((item) => item.category === activeCategory);
  }, [activeCategory]);

  const handleCycleMetric = () => {
    playKeyClick(soundEnabled);
    const nextIdx = (metricIdx + 1) % CYCLE_METRICS.length;
    setMetricIdx(nextIdx);
    setPaletteId(CYCLE_METRICS[nextIdx].paletteId);
  };

  return (
    <div className="space-y-24 lg:space-y-32">
      {/* V2 Editorial Hero — Expansive Whitespace, Bold Square 0px & Technical Leader */}
      <section className="relative border border-[#141413]/22 bg-[#FAF8F3] p-7 sm:p-11 lg:p-14 dark:border-white/18 dark:bg-[#0D1014]">
        <span aria-hidden="true" className="absolute left-0 top-0 h-3 w-3 bg-[#008A60] dark:bg-[#34F5B5]" />
        <span aria-hidden="true" className="absolute bottom-0 right-0 h-3 w-3 bg-[#C9561E] dark:bg-[#F47C3C]" />

        <div className="flex flex-col justify-between gap-10 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-4">
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-[#008A60] dark:text-[#34F5B5]">
                {t.eyebrow}
              </p>
              <TechnicalLeaderCallout
                label="V2 // OPTICAL PLATES"
                sublabel="08 REPOS · 5 PALETTES"
                className="hidden sm:inline-flex text-[#76736B] dark:text-[#848179]"
              />
            </div>

            <h1
              data-cursor="large"
              className="mt-5 font-display text-[clamp(2.35rem,4.6vw,4.1rem)] font-extrabold uppercase leading-[0.98] tracking-[-0.035em] text-[#141413] [text-wrap:balance] dark:text-[#F4F1EA]"
            >
              {t.title}
            </h1>

            <p className="mt-6 max-w-[58ch] text-[15px] leading-relaxed text-[#52504A] [text-wrap:pretty] dark:text-[#B9B5AA]">
              {t.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={SOCIAL_LINKS.github}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => playKeyClick(soundEnabled)}
              className="press-scale subtle-neon-ring inline-flex items-center gap-2.5 border border-[#141413] bg-[#141413] px-5 py-3 font-mono text-xs font-bold uppercase tracking-[0.1em] text-[#F4F1EA] transition-[background-color,color,border-color] duration-150 hover:border-[#008A60] hover:bg-[#008A60] dark:border-[#34F5B5] dark:bg-[#34F5B5] dark:text-[#08090B] dark:hover:border-[#F4F1EA] dark:hover:bg-[#F4F1EA] whitespace-nowrap"
            >
              <FolderGit2 className="h-4 w-4" strokeWidth={1.75} />
              <AsciiHoverText text={t.githubShortcut} />
              <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
            </a>

            <a
              href={SOCIAL_LINKS.dribbble}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => playHoverTick(soundEnabled)}
              className="press-scale subtle-neon-ring inline-flex items-center gap-2 border border-[#141413]/25 bg-transparent px-4 py-3 font-mono text-xs font-bold uppercase tracking-[0.1em] text-[#141413] transition-[background-color,color,border-color] duration-150 hover:border-[#C9561E] hover:bg-[#C9561E] hover:text-[#F4F1EA] dark:border-white/22 dark:text-[#F4F1EA] dark:hover:border-[#F47C3C] dark:hover:bg-[#F47C3C] dark:hover:text-[#08090B] whitespace-nowrap"
            >
              <Palette className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>Dribbble</span>
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
            </a>

            <a
              href={SOCIAL_LINKS.figma}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => playHoverTick(soundEnabled)}
              className="press-scale subtle-neon-ring inline-flex items-center gap-2 border border-[#141413]/25 bg-transparent px-4 py-3 font-mono text-xs font-bold uppercase tracking-[0.1em] text-[#141413] transition-[background-color,color,border-color] duration-150 hover:border-[#008A60] hover:bg-[#008A60] hover:text-[#F4F1EA] dark:border-white/22 dark:text-[#F4F1EA] dark:hover:border-[#34F5B5] dark:hover:bg-[#34F5B5] dark:hover:text-[#08090B] whitespace-nowrap"
            >
              <Figma className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>Figma</span>
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
            </a>
          </div>
        </div>
      </section>

      {/* SECTION 01: Flagship Repo + Interactive Cycle Metric Grainy-Gradient Monolith */}
      <section className="space-y-10">
        <ScrollReveal className="flex flex-col justify-between gap-6 border-b border-[#141413]/18 pb-6 md:flex-row md:items-end dark:border-white/14">
          <div>
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-[#008A60] dark:text-[#34F5B5]">
              {t.repoSectionLabel}
            </p>
            <h2
              data-cursor="large"
              className="mt-2 font-display text-[clamp(1.85rem,3.2vw,2.85rem)] font-extrabold uppercase tracking-[-0.03em] text-[#141413] dark:text-[#F4F1EA]"
            >
              {t.repoSectionTitle}
            </h2>
          </div>

          {/* Sharp 0px Filter Matrix */}
          <div
            role="tablist"
            aria-label="Project categories"
            className="inline-flex flex-wrap gap-px border border-[#141413]/22 bg-[#141413]/22 dark:border-white/20 dark:bg-white/20"
          >
            {categories.map((cat) => {
              const active = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    playHoverTick(soundEnabled);
                    setActiveCategory(cat.id);
                  }}
                  className={`press-scale px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.1em] whitespace-nowrap transition-[background-color,color] duration-150 cursor-pointer ${
                    active
                      ? 'bg-[#141413] text-[#F4F1EA] dark:bg-[#34F5B5] dark:text-[#08090B]'
                      : 'bg-[#FAF8F3] text-[#52504A] hover:bg-[#141413] hover:text-[#F4F1EA] dark:bg-[#0D1014] dark:text-[#9A9891] dark:hover:bg-[#F4F1EA] dark:hover:text-[#08090B]'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </ScrollReveal>

        {/* Flagship Pinned Repo + New V2 Cycle Metric Grainy-Gradient Card (when All is selected) */}
        {activeCategory === 'all' && (
          <ScrollReveal>
            <article className="border border-[#141413]/22 bg-[#FAF8F3] p-6 sm:p-9 dark:border-white/18 dark:bg-[#0D1014]">
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                {/* Left 7 Cols: Flagship Repository Details */}
                <div className="flex flex-col justify-between lg:col-span-7">
                  <div>
                    <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-[0.12em]">
                      <span className="bg-[#C9561E] px-2 py-0.5 font-bold text-[#F4F1EA] dark:bg-[#F47C3C] dark:text-[#08090B]">
                        ★ {t.featuredTag}
                      </span>
                      <span className="font-semibold text-[#141413] dark:text-[#F4F1EA]">
                        {featuredProject.repoName}
                      </span>
                      <span className="tabular-nums text-[#76736B] dark:text-[#848179]">
                        // {featuredProject.year}
                      </span>
                    </div>

                    <h3
                      data-cursor="large"
                      className="mt-4 font-display text-2xl font-extrabold uppercase tracking-[-0.025em] text-[#141413] sm:text-3xl dark:text-[#F4F1EA]"
                    >
                      {featuredProject.title[locale]}
                    </h3>

                    <p className="mt-4 max-w-[58ch] text-sm leading-relaxed text-[#52504A] dark:text-[#B9B5AA]">
                      {featuredProject.summary[locale]}
                    </p>

                    <div className="mt-6 flex flex-wrap gap-2 font-mono text-[10.5px] uppercase tracking-[0.08em] text-[#52504A] dark:text-[#9A9891]">
                      {featuredProject.stack.map((tech) => (
                        <span
                          key={tech}
                          className="border border-[#141413]/18 bg-[#ECE7DC]/70 px-2.5 py-1 dark:border-white/14 dark:bg-[#141820]"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#141413]/15 pt-5 dark:border-white/12">
                    <div className="font-mono text-xs font-semibold text-[#008A60] dark:text-[#34F5B5]">
                      {featuredProject.metrics[locale]}
                    </div>

                    <a
                      href={featuredProject.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => playKeyClick(soundEnabled)}
                      className="press-scale subtle-neon-ring inline-flex items-center gap-2 border border-[#141413] bg-[#141413] px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.1em] text-[#F4F1EA] transition-[background-color,color,border-color] duration-150 hover:border-[#008A60] hover:bg-[#008A60] dark:border-[#F4F1EA] dark:bg-[#F4F1EA] dark:text-[#08090B] dark:hover:border-[#34F5B5] dark:hover:bg-[#34F5B5] whitespace-nowrap"
                    >
                      <Code2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                      <AsciiHoverText text={t.openRepo} />
                      <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </a>
                  </div>
                </div>

                {/* Right 5 Cols: V2 Cycle Metric Grainy-Gradient Monolith Card with Switchable Background Palettes */}
                <div className="relative flex min-h-[340px] flex-col justify-between overflow-hidden border border-[#141413]/25 bg-[#05070A] text-[#F4F1EA] lg:col-span-5 dark:border-white/22">
                  {/* Dynamic Grainy-Gradient Atmosphere */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 transition-[opacity] duration-300"
                    style={{ background: activePalette.metricBg }}
                  />
                  {/* Halftone Crosshatch Dither Overlay */}
                  <div
                    aria-hidden="true"
                    className="glyph-dither-overlay pointer-events-none absolute inset-0"
                    style={{ opacity: activePalette.ditherOpacity }}
                  />
                  {/* Analog Photographic Film Grain */}
                  <div
                    aria-hidden="true"
                    className="glyph-analog-grain pointer-events-none absolute inset-0 opacity-60"
                  />
                  {/* Negative-Space Watermark Glyph in Background */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-10 -top-10 text-white/[0.11]"
                  >
                    {NEGATIVE_SPACE_GLYPHS[metricIdx % NEGATIVE_SPACE_GLYPHS.length].renderSvg(
                      'h-48 w-48'
                    )}
                  </div>

                  {/* Top Row: Code + Interactive Palette Swatches */}
                  <div className="relative z-10 flex items-center justify-between gap-2 border-b border-white/15 bg-black/30 px-5 py-3 font-mono text-[10px] uppercase tracking-[0.16em] backdrop-blur-[2px]">
                    <span className="font-bold text-white/90">{currentMetric.code}</span>
                    <div className="flex items-center gap-1.5" role="group" aria-label="Cycle Metric background palette">
                      {V2_GRAIN_PALETTES.map((pal) => {
                        const isSelected = pal.id === paletteId;
                        return (
                          <button
                            key={pal.id}
                            type="button"
                            title={pal.label}
                            aria-label={`Atmosphere ${pal.label}`}
                            aria-pressed={isSelected}
                            onClick={() => {
                              playHoverTick(soundEnabled);
                              setPaletteId(pal.id);
                            }}
                            className={`press-scale h-4 w-4 border transition-transform cursor-pointer ${
                              isSelected
                                ? 'scale-110 border-white ring-1 ring-white/80'
                                : 'border-white/35 opacity-75 hover:opacity-100'
                            }`}
                            style={{ backgroundColor: pal.accentHex }}
                          />
                        );
                      })}
                    </div>
                  </div>

                  {/* Center Focal: Oversized Pixel-Matrix Display Numeral */}
                  <div className="relative z-10 flex flex-1 flex-col justify-center px-6 py-7">
                    <div data-cursor="large" className="text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.45)]">
                      <PixelDisplayMetric text={currentMetric.pixel} pixelSize={8} />
                    </div>
                    <h4 className="mt-5 font-display text-lg font-extrabold uppercase tracking-[-0.02em] text-white">
                      {currentMetric.label[locale]}
                    </h4>
                    <p className="mt-1.5 max-w-[36ch] text-xs leading-relaxed text-white/75">
                      {currentMetric.detail[locale]}
                    </p>
                  </div>

                  {/* Bottom Control Strip: Cycle Metric Action */}
                  <div className="relative z-10 flex items-center justify-between gap-3 border-t border-white/15 bg-black/40 px-5 py-3 backdrop-blur-[2px]">
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/70 tabular-nums">
                      {activePalette.code} · {activePalette.label}
                    </span>

                    <button
                      type="button"
                      onClick={handleCycleMetric}
                      className="press-scale subtle-neon-ring inline-flex items-center gap-2 border border-white/40 bg-white px-3.5 py-1.5 font-mono text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#08090B] transition-[background-color,color,border-color] duration-150 hover:border-[#34F5B5] hover:bg-[#34F5B5] whitespace-nowrap cursor-pointer"
                    >
                      <RefreshCw className="h-3 w-3" strokeWidth={2} />
                      <span>Cycle Metric ({metricIdx + 1}/{CYCLE_METRICS.length})</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Embedded Interactive Architecture Tradeoff & Error-State Simulator */}
              <TradeoffErrorViewer locale={locale} soundEnabled={soundEnabled} />
            </article>
          </ScrollReveal>
        )}

        {/* Repository Grid — V2 Bold-Square Cards with Varied Grainy-Gradient + Negative-Space Visualizations */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredProjects.map((project, index) => {
            const pal = V2_GRAIN_PALETTES[index % V2_GRAIN_PALETTES.length];
            const glyph = NEGATIVE_SPACE_GLYPHS[index % NEGATIVE_SPACE_GLYPHS.length];

            return (
              <ScrollReveal key={project.id} delayMs={index * 45}>
                <article className="group flex h-full flex-col justify-between border border-[#141413]/20 bg-[#FAF8F3] transition-[border-color] duration-200 hover:border-[#141413] dark:border-white/16 dark:bg-[#0D1014] dark:hover:border-[#34F5B5]">
                  <div>
                    {/* V2 Grainy-Gradient + Halftone + Optical Negative-Space Visualization Plate */}
                    <div className="relative h-44 overflow-hidden border-b border-[#141413]/20 bg-[#05070A] p-4 text-[#F4F1EA] dark:border-white/16">
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 transition-transform duration-500 ease-out group-hover:scale-105"
                        style={{ background: pal.cardStripBg }}
                      />
                      <div
                        aria-hidden="true"
                        className="glyph-dither-overlay pointer-events-none absolute inset-0"
                        style={{ opacity: pal.ditherOpacity }}
                      />
                      <div
                        aria-hidden="true"
                        className="glyph-analog-grain pointer-events-none absolute inset-0 opacity-60"
                      />

                      {/* Top Plate Telemetry */}
                      <div className="relative z-10 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-white/85">
                        <span className="bg-black/45 px-2 py-0.5 font-bold backdrop-blur-[2px]">
                          {project.code}
                        </span>
                        <span className="tabular-nums bg-black/45 px-2 py-0.5 backdrop-blur-[2px]">
                          {project.year}
                        </span>
                      </div>

                      {/* Centered Optical Negative-Space Symbol + Palette Label */}
                      <div className="relative z-10 mt-3 flex items-center justify-between gap-4">
                        <div className="text-white drop-shadow-[0_6px_18px_rgba(0,0,0,0.45)] transition-transform duration-300 ease-out group-hover:scale-105">
                          {glyph.renderSvg('h-20 w-20')}
                        </div>
                        <div className="text-right font-mono">
                          <div className="text-[10px] uppercase tracking-[0.14em] text-white/70">
                            {glyph.code} // {project.category.toUpperCase()}
                          </div>
                          <div className="mt-1 text-xs font-bold tracking-[0.06em] text-white">
                            {project.stack[0]}
                          </div>
                          <div className="mt-0.5 text-[10px] text-white/75">
                            {pal.label}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Card Editorial Body */}
                    <div className="p-5 sm:p-6">
                      <div className="font-mono text-[11px] font-semibold text-[#008A60] dark:text-[#34F5B5]">
                        {project.repoName}
                      </div>

                      <h3 className="mt-1.5 font-display text-lg font-extrabold leading-snug tracking-[-0.02em] text-[#141413] dark:text-[#F4F1EA]">
                        {project.title[locale]}
                      </h3>

                      <p className="mt-2.5 text-sm leading-relaxed text-[#52504A] dark:text-[#B9B5AA]">
                        {project.summary[locale]}
                      </p>
                    </div>
                  </div>

                  {/* Card Footer */}
                  <div className="space-y-4 border-t border-[#141413]/14 px-5 py-4 sm:px-6 dark:border-white/12">
                    <div className="flex flex-wrap gap-x-2.5 gap-y-1 font-mono text-[10.5px] uppercase tracking-[0.06em] text-[#76736B] dark:text-[#848179]">
                      {project.stack.map((tech) => (
                        <span key={tech}>{tech}</span>
                      ))}
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-semibold text-[#C9561E] dark:text-[#F47C3C]">
                        {project.metrics[locale]}
                      </span>
                      <a
                        href={project.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => playHoverTick(soundEnabled)}
                        className="press-scale subtle-neon-ring inline-flex items-center gap-1 border border-[#141413]/25 bg-transparent px-3 py-1.5 font-mono text-[10.5px] font-bold uppercase tracking-[0.1em] text-[#141413] transition-[background-color,color,border-color] duration-150 hover:border-[#141413] hover:bg-[#141413] hover:text-[#F4F1EA] dark:border-white/20 dark:text-[#F4F1EA] dark:hover:border-[#34F5B5] dark:hover:bg-[#34F5B5] dark:hover:text-[#08090B] whitespace-nowrap shrink-0"
                      >
                        <span>GitHub</span>
                        <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                      </a>
                    </div>
                  </div>
                </article>
              </ScrollReveal>
            );
          })}
        </div>

        {/* Bottom GitHub Profile Shortcut Strip */}
        <div className="flex justify-center pt-2">
          <a
            href={SOCIAL_LINKS.github}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => playKeyClick(soundEnabled)}
            className="press-scale subtle-neon-ring inline-flex items-center gap-2.5 border border-[#141413]/25 bg-[#FAF8F3] px-6 py-3 font-mono text-xs font-bold uppercase tracking-[0.12em] text-[#141413] transition-[background-color,color,border-color] duration-150 hover:border-[#141413] hover:bg-[#141413] hover:text-[#F4F1EA] dark:border-white/22 dark:bg-[#0D1014] dark:text-[#F4F1EA] dark:hover:border-[#34F5B5] dark:hover:bg-[#34F5B5] dark:hover:text-[#08090B]"
          >
            <FolderGit2 className="h-4 w-4" strokeWidth={1.75} />
            <AsciiHoverText text={t.viewAllGithub} />
            <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
          </a>
        </div>
      </section>

      {/* SECTION 02: Design Showcase (Dribbble & Figma) in V2 Grainy-Gradient Negative-Space Style */}
      <section className="space-y-10 border-t border-[#141413]/18 pt-20 dark:border-white/14">
        <ScrollReveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-[#C9561E] dark:text-[#F47C3C]">
              {t.designEyebrow}
            </p>
            <h2
              data-cursor="large"
              className="mt-2 font-display text-[clamp(1.85rem,3.2vw,2.85rem)] font-extrabold uppercase tracking-[-0.03em] text-[#141413] dark:text-[#F4F1EA]"
            >
              {t.designTitle}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#52504A] dark:text-[#B9B5AA]">
              {t.designSubtitle}
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <a
              href={SOCIAL_LINKS.dribbble}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => playKeyClick(soundEnabled)}
              className="press-scale subtle-neon-ring inline-flex items-center gap-2 border border-[#C9561E] bg-[#C9561E] px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.1em] text-[#F4F1EA] transition-[background-color,color] duration-150 hover:bg-[#141413] hover:border-[#141413] dark:border-[#F47C3C] dark:bg-[#F47C3C] dark:text-[#08090B] dark:hover:bg-[#F4F1EA] dark:hover:border-[#F4F1EA] whitespace-nowrap"
            >
              <Palette className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>{t.openDribbble}</span>
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
            </a>

            <a
              href={SOCIAL_LINKS.figma}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => playKeyClick(soundEnabled)}
              className="press-scale subtle-neon-ring inline-flex items-center gap-2 border border-[#008A60] bg-[#008A60] px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.1em] text-[#F4F1EA] transition-[background-color,color] duration-150 hover:bg-[#141413] hover:border-[#141413] dark:border-[#34F5B5] dark:bg-[#34F5B5] dark:text-[#08090B] dark:hover:bg-[#F4F1EA] dark:hover:border-[#F4F1EA] whitespace-nowrap"
            >
              <Layers className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>{t.openFigma}</span>
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
            </a>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {DESIGN_SHOWCASE.map((item, idx) => {
            const isDribbble = item.platform === 'dribbble';
            const pal = V2_GRAIN_PALETTES[(idx + 1) % V2_GRAIN_PALETTES.length];
            const glyph = NEGATIVE_SPACE_GLYPHS[(idx + 4) % NEGATIVE_SPACE_GLYPHS.length];

            return (
              <ScrollReveal key={item.id} delayMs={idx * 70}>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => playKeyClick(soundEnabled)}
                  className="group flex h-full flex-col justify-between border border-[#141413]/20 bg-[#FAF8F3] transition-[border-color] duration-200 hover:border-[#141413] dark:border-white/16 dark:bg-[#0D1014] dark:hover:border-[#F47C3C]"
                >
                  {/* V2 Grainy-Gradient Visual Plate */}
                  <div className="relative h-52 overflow-hidden border-b border-[#141413]/18 bg-[#05070A] p-5 text-[#F4F1EA] dark:border-white/16">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 transition-transform duration-500 ease-out group-hover:scale-105"
                      style={{ background: pal.heroBg }}
                    />
                    <div
                      aria-hidden="true"
                      className="glyph-dither-overlay pointer-events-none absolute inset-0"
                      style={{ opacity: pal.ditherOpacity }}
                    />
                    <div
                      aria-hidden="true"
                      className="glyph-analog-grain pointer-events-none absolute inset-0 opacity-55"
                    />

                    <div className="relative z-10 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em]">
                      <span className="bg-black/55 px-2.5 py-1 font-bold text-white backdrop-blur-[2px]">
                        {item.tag}
                      </span>
                      <span className="inline-flex items-center gap-1 bg-white px-2.5 py-1 font-bold text-[#08090B]">
                        <span>{t.inspectShot}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2} />
                      </span>
                    </div>

                    <div className="relative z-10 mt-5 flex items-end justify-between">
                      <div className="text-white drop-shadow-[0_6px_20px_rgba(0,0,0,0.4)] transition-transform duration-300 group-hover:scale-105">
                        {glyph.renderSvg('h-24 w-24')}
                      </div>
                      <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/80 bg-black/45 px-2 py-1">
                        {isDribbble ? 'DRIBBBLE // UI STUDY' : 'FIGMA // DESIGN SYSTEM'}
                      </span>
                    </div>
                  </div>

                  {/* Body */}
                  <div className="p-6">
                    <h3 className="font-display text-xl font-extrabold uppercase tracking-[-0.02em] text-[#141413] dark:text-[#F4F1EA]">
                      {item.title[locale]}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#52504A] dark:text-[#B9B5AA]">
                      {item.description[locale]}
                    </p>
                  </div>
                </a>
              </ScrollReveal>
            );
          })}
        </div>
      </section>
    </div>
  );
}
