import { useMemo, useState } from 'react';
import { ArrowUpRight, Code2, Figma, FolderGit2, Layers, Palette } from 'lucide-react';
import { Locale, TRANSLATIONS } from '../i18n/translations';
import { DESIGN_SHOWCASE, GITHUB_PROJECTS, ProjectItem, SOCIAL_LINKS } from '../data/portfolioData';
import { AsciiHoverText } from './AsciiHoverText';
import { ScrollReveal } from './ScrollReveal';
import { TradeoffErrorViewer } from './TradeoffErrorViewer';
import { playHoverTick, playKeyClick } from '../utils/sound';

interface ProjectsPageProps {
  locale: Locale;
  soundEnabled: boolean;
}

type CategoryFilter = 'all' | ProjectItem['category'];

export function ProjectsPage({ locale, soundEnabled }: ProjectsPageProps) {
  const t = TRANSLATIONS[locale].projects;
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('all');

  const categories: Array<{ id: CategoryFilter; label: string }> = [
    { id: 'all', label: t.categories.all },
    { id: 'web', label: t.categories.web },
    { id: 'mobile', label: t.categories.mobile },
    { id: 'apps', label: t.categories.apps },
  ];

  const featuredProject = GITHUB_PROJECTS.find((p) => p.featured) ?? GITHUB_PROJECTS[0];

  const filteredProjects = useMemo(() => {
    if (activeCategory === 'all') return GITHUB_PROJECTS;
    return GITHUB_PROJECTS.filter((item) => item.category === activeCategory);
  }, [activeCategory]);

  return (
    <div className="space-y-20 lg:space-y-24">
      {/* Page Hero & Direct GitHub Shortcut */}
      <section className="frosted-panel frosted-panel-interactive rounded-[28px] p-7 sm:p-10 lg:p-12">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-medium text-[#008A60] dark:text-[#34F5B5]">
              {t.eyebrow}
            </p>
            <h1 className="mt-3 font-display text-[clamp(2.1rem,3.8vw,3.3rem)] font-extrabold leading-[1.08] tracking-tight text-[#141413] [text-wrap:balance] dark:text-[#F4F1EA]">
              {t.title}
            </h1>
            <p className="mt-4 max-w-[56ch] text-[15px] leading-relaxed text-[#52504A] [text-wrap:pretty] dark:text-[#B9B5AA]">
              {t.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href={SOCIAL_LINKS.github}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => playKeyClick(soundEnabled)}
              className="press-scale subtle-neon-ring inline-flex items-center gap-2.5 rounded-xl bg-[#141413] px-5 py-3 text-sm font-semibold text-[#F4F1EA] hover:bg-[#232321] dark:bg-[#34F5B5] dark:text-[#08090B] dark:hover:bg-[#57F9C4] whitespace-nowrap"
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
              className="press-scale subtle-neon-ring inline-flex items-center gap-2 rounded-xl border border-[#141413]/14 bg-[#FAF8F3]/80 px-4 py-3 text-xs font-semibold text-[#141413] hover:border-[#C9561E]/45 dark:border-white/14 dark:bg-[#111419]/80 dark:text-[#F4F1EA] dark:hover:border-[#F47C3C]/50 whitespace-nowrap"
            >
              <Palette className="h-3.5 w-3.5 text-[#C9561E] dark:text-[#F47C3C]" strokeWidth={1.75} />
              <span>Dribbble</span>
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
            </a>

            <a
              href={SOCIAL_LINKS.figma}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => playHoverTick(soundEnabled)}
              className="press-scale subtle-neon-ring inline-flex items-center gap-2 rounded-xl border border-[#141413]/14 bg-[#FAF8F3]/80 px-4 py-3 text-xs font-semibold text-[#141413] hover:border-[#008A60]/45 dark:border-white/14 dark:bg-[#111419]/80 dark:text-[#F4F1EA] dark:hover:border-[#34F5B5]/50 whitespace-nowrap"
            >
              <Figma className="h-3.5 w-3.5 text-[#008A60] dark:text-[#34F5B5]" strokeWidth={1.75} />
              <span>Figma</span>
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
            </a>
          </div>
        </div>
      </section>

      {/* SECTION 01: GitHub Repository Showcase */}
      <section className="space-y-8">
        <ScrollReveal className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-xs font-medium text-[#008A60] dark:text-[#34F5B5]">
              {t.repoSectionLabel}
            </p>
            <h2 className="mt-2 font-display text-[clamp(1.7rem,2.8vw,2.45rem)] font-bold tracking-tight text-[#141413] dark:text-[#F4F1EA]">
              {t.repoSectionTitle}
            </h2>
          </div>

          {/* Filter Tabs */}
          <div
            role="tablist"
            aria-label="Project categories"
            className="inline-flex flex-wrap gap-1.5 rounded-xl bg-[#E5E0D5]/85 p-1 dark:bg-[#101318]"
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
                  className={`press-scale rounded-lg px-3.5 py-2 text-xs font-medium whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#141413] text-[#F4F1EA] dark:bg-[#34F5B5] dark:text-[#08090B]'
                      : 'text-[#52504A] hover:text-[#141413] dark:text-[#9A9891] dark:hover:text-[#F4F1EA]'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </ScrollReveal>

        {/* Flagship Pinned Repo Banner (when All is selected) */}
        {activeCategory === 'all' && (
          <ScrollReveal>
            <article className="frosted-panel frosted-panel-interactive grid grid-cols-1 gap-8 rounded-[26px] p-6 sm:p-8 lg:grid-cols-12">
              <div className="flex flex-col justify-between lg:col-span-7">
                <div>
                  <div className="flex flex-wrap items-center gap-3 font-mono text-[11px]">
                    <span className="font-semibold text-[#C9561E] dark:text-[#F47C3C]">
                      ★ {t.featuredTag}
                    </span>
                    <span className="text-[#76736B] dark:text-[#848179]">·</span>
                    <span className="text-[#52504A] dark:text-[#B9B5AA]">{featuredProject.repoName}</span>
                    <span className="text-[#76736B] dark:text-[#848179]">·</span>
                    <span className="tabular-nums text-[#76736B] dark:text-[#848179]">{featuredProject.year}</span>
                  </div>

                  <h3 className="mt-3 font-display text-2xl font-bold tracking-tight text-[#141413] sm:text-3xl dark:text-[#F4F1EA]">
                    {featuredProject.title[locale]}
                  </h3>

                  <p className="mt-3 max-w-[58ch] text-sm leading-relaxed text-[#52504A] dark:text-[#B9B5AA]">
                    {featuredProject.summary[locale]}
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#141413]/10 pt-5 dark:border-white/10">
                  <div className="font-mono text-xs text-[#008A60] dark:text-[#34F5B5]">
                    {featuredProject.metrics[locale]}
                  </div>

                  <a
                    href={featuredProject.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => playKeyClick(soundEnabled)}
                    className="press-scale subtle-neon-ring inline-flex items-center gap-2 rounded-xl bg-[#141413] px-4 py-2.5 text-xs font-semibold text-[#F4F1EA] hover:bg-[#242422] dark:bg-[#F4F1EA] dark:text-[#08090B] dark:hover:bg-[#E5E1D8] whitespace-nowrap"
                  >
                    <Code2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                    <AsciiHoverText text={t.openRepo} />
                    <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </a>
                </div>
              </div>

              {/* Procedural CRT ASCII Architecture Plate */}
              <div className="lcd-grid-bg flex flex-col justify-between rounded-[18px] border border-[#141413]/12 bg-[#ECE7DC]/75 p-5 dark:border-white/10 dark:bg-[#0B0E12]/90 lg:col-span-5">
                <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.14em] uppercase text-[#76736B] dark:text-[#848179]">
                  <span>{featuredProject.code}</span>
                  <span className="text-[#008A60] dark:text-[#34F5B5]">ASCII // TOPOLOGY</span>
                </div>

                <pre className="my-4 overflow-x-auto font-mono text-[11px] leading-[1.45] text-[#141413] sm:text-xs dark:text-[#34F5B5]">
                  {featuredProject.asciiArt}
                </pre>

                <div className="flex flex-wrap gap-x-3 gap-y-1 font-mono text-[11px] text-[#52504A] dark:text-[#9A9891]">
                  {featuredProject.stack.map((tech) => (
                    <span key={tech}>#{tech}</span>
                  ))}
                </div>
              </div>

              {/* Embedded Interactive Architecture Tradeoff & Error-State Simulator */}
              <div className="lg:col-span-12">
                <TradeoffErrorViewer locale={locale} soundEnabled={soundEnabled} />
              </div>
            </article>
          </ScrollReveal>
        )}

        {/* Repository Grid */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredProjects.map((project, index) => (
            <ScrollReveal key={project.id} delayMs={index * 55}>
              <article className="frosted-panel frosted-panel-interactive flex h-full flex-col justify-between rounded-[24px] p-5 sm:p-6">
                <div>
                  {/* Procedural Glyph Header */}
                  <div className="lcd-grid-bg mb-5 rounded-[16px] border border-[#141413]/10 bg-[#ECE7DC]/70 p-4 dark:border-white/10 dark:bg-[#0B0E12]/85">
                    <div className="mb-2 flex items-center justify-between font-mono text-[10px] text-[#76736B] dark:text-[#848179]">
                      <span>{project.code}</span>
                      <span className="tabular-nums">{project.year}</span>
                    </div>
                    <pre className="overflow-x-auto font-mono text-[10px] leading-[1.38] text-[#141413] dark:text-[#D9D5CA]">
                      {project.asciiArt}
                    </pre>
                  </div>

                  <div className="font-mono text-[11px] text-[#008A60] dark:text-[#34F5B5]">
                    {project.repoName}
                  </div>

                  <h3 className="mt-1.5 font-display text-lg font-bold leading-snug tracking-tight text-[#141413] dark:text-[#F4F1EA]">
                    {project.title[locale]}
                  </h3>

                  <p className="mt-2.5 text-sm leading-relaxed text-[#52504A] dark:text-[#B9B5AA]">
                    {project.summary[locale]}
                  </p>
                </div>

                <div className="mt-5 space-y-4 border-t border-[#141413]/10 pt-4 dark:border-white/10">
                  <div className="flex flex-wrap gap-x-2.5 gap-y-1 font-mono text-[11px] text-[#76736B] dark:text-[#848179]">
                    {project.stack.map((tech) => (
                      <span key={tech}>{tech}</span>
                    ))}
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-medium text-[#C9561E] dark:text-[#F47C3C]">
                      {project.metrics[locale]}
                    </span>
                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => playHoverTick(soundEnabled)}
                      className="press-scale subtle-neon-ring inline-flex items-center gap-1 rounded-lg border border-[#141413]/14 px-2.5 py-1.5 font-mono text-[11px] font-semibold text-[#141413] hover:border-[#008A60] hover:text-[#008A60] dark:border-white/14 dark:text-[#F4F1EA] dark:hover:border-[#34F5B5] dark:hover:text-[#34F5B5] whitespace-nowrap shrink-0"
                    >
                      <span>GitHub</span>
                      <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </a>
                  </div>
                </div>
              </article>
            </ScrollReveal>
          ))}
        </div>

        {/* Bottom GitHub Profile Shortcut Strip */}
        <div className="flex justify-center pt-2">
          <a
            href={SOCIAL_LINKS.github}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => playKeyClick(soundEnabled)}
            className="press-scale subtle-neon-ring inline-flex items-center gap-2.5 rounded-xl border border-[#141413]/14 bg-[#FAF8F3]/75 px-5 py-3 font-mono text-xs font-semibold text-[#141413] hover:border-[#008A60]/50 dark:border-white/14 dark:bg-[#101318]/80 dark:text-[#F4F1EA] dark:hover:border-[#34F5B5]/50"
          >
            <FolderGit2 className="h-4 w-4 text-[#008A60] dark:text-[#34F5B5]" strokeWidth={1.75} />
            <AsciiHoverText text={t.viewAllGithub} />
            <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
          </a>
        </div>
      </section>

      {/* SECTION 02: Design Showcase (Dribbble & Figma) */}
      <section className="space-y-8 border-t border-[#141413]/10 pt-16 dark:border-white/10">
        <ScrollReveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-medium text-[#C9561E] dark:text-[#F47C3C]">
              {t.designEyebrow}
            </p>
            <h2 className="mt-2 font-display text-[clamp(1.7rem,2.8vw,2.45rem)] font-bold tracking-tight text-[#141413] dark:text-[#F4F1EA]">
              {t.designTitle}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#52504A] dark:text-[#B9B5AA]">
              {t.designSubtitle}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <a
              href={SOCIAL_LINKS.dribbble}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => playKeyClick(soundEnabled)}
              className="press-scale subtle-neon-ring inline-flex items-center gap-2 rounded-xl border border-[#C9561E]/30 bg-[#C9561E]/[0.08] px-4 py-2.5 text-xs font-semibold text-[#C9561E] hover:bg-[#C9561E]/[0.14] dark:border-[#F47C3C]/35 dark:bg-[#F47C3C]/[0.1] dark:text-[#F47C3C] whitespace-nowrap"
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
              className="press-scale subtle-neon-ring inline-flex items-center gap-2 rounded-xl border border-[#008A60]/30 bg-[#008A60]/[0.08] px-4 py-2.5 text-xs font-semibold text-[#008A60] hover:bg-[#008A60]/[0.14] dark:border-[#34F5B5]/35 dark:bg-[#34F5B5]/[0.1] dark:text-[#34F5B5] whitespace-nowrap"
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
            return (
              <ScrollReveal key={item.id} delayMs={idx * 70}>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => playKeyClick(soundEnabled)}
                  className={`frosted-panel frosted-panel-interactive group flex h-full flex-col justify-between rounded-[24px] p-6 ${
                    isDribbble ? 'frosted-amber-hover' : ''
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between font-mono text-[11px]">
                      <span
                        className={
                          isDribbble
                            ? 'font-semibold text-[#C9561E] dark:text-[#F47C3C]'
                            : 'font-semibold text-[#008A60] dark:text-[#34F5B5]'
                        }
                      >
                        {item.tag}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[#76736B] transition-colors group-hover:text-[#141413] dark:text-[#848179] dark:group-hover:text-[#F4F1EA]">
                        <span>{t.inspectShot}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                      </span>
                    </div>

                    <div className="lcd-grid-bg my-5 rounded-[16px] border border-[#141413]/10 bg-[#ECE7DC]/75 p-4 dark:border-white/10 dark:bg-[#0B0E12]/90">
                      <pre
                        className={`overflow-x-auto font-mono text-[11px] leading-[1.42] ${
                          isDribbble
                            ? 'text-[#141413] dark:text-[#F4A276]'
                            : 'text-[#141413] dark:text-[#7BF7CE]'
                        }`}
                      >
                        {item.wireframe}
                      </pre>
                    </div>

                    <h3 className="font-display text-xl font-bold tracking-tight text-[#141413] dark:text-[#F4F1EA]">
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
