import { useState } from 'react';
import {
  ArrowDownRight,
  ArrowLeft,
  ArrowUpRight,
  Code2,
  FileDown,
  FolderGit2,
  History,
  Mail,
  MapPin,
  Moon,
  Send,
  Sun,
} from 'lucide-react';
import { Locale, LOCALE_OPTIONS, PageId, TRANSLATIONS } from '../i18n/translations';
import {
  DESIGN_SHOWCASE,
  GITHUB_PROJECTS,
  LEARNING_NOTES,
  RIREKISHO_DATA,
  SOCIAL_CHANNELS,
  SOCIAL_LINKS,
  STUDY_TRACKERS,
} from '../data/portfolioData';
import { HardwareShowcase } from './HardwareShowcase';
import { AsciiHoverText } from './AsciiHoverText';
import { AmbientBackdrop } from './AmbientBackdrop';
import { playHoverTick, playKeyClick } from '../utils/sound';

interface UiVersionArchivePageProps {
  locale: Locale;
  isDark: boolean;
  soundEnabled: boolean;
  onToggleTheme: () => void;
  onChangeLocale: (next: Locale) => void;
  onNavigate: (page: PageId) => void;
  onExportCv: () => void;
  onOpenInquiry: () => void;
}

type V1Page = 'overview' | 'projects' | 'social' | 'notes';

const V1_CRT_CONSOLE_ASCII = [
  '  +---------------------------------------------+',
  '  |  RMDHN-01 · FROSTED SPATIAL CONSOLE (V1.0)  |',
  '  +---------------------------------------------+',
  '  |   .-------------------------------------.   |',
  '  |   |  :: CRT PHOSPHOR VIEWPORT ::        |   |',
  '  |   |                                     |   |',
  '  |   |          ***         ***            |   |',
  '  |   |        *******     *******          |   |',
  '  |   |        *******************          |   |',
  '  |   |          ***************            |   |',
  '  |   |             *********               |   |',
  '  |   |                ***                  |   |',
  '  |   |                                     |   |',
  '  |   |  MODE: HEART   RADIUS: 26PX  V1.0   |   |',
  '  |   \'-------------------------------------\'   |',
  '  |                                             |',
  '  |    [  ^  ]               (o)  =========     |',
  '  +---------------------------------------------+',
  '       |___________________________________|     ',
].join('\n');

const ARCHIVE_BAR_COPY: Record<
  Locale,
  {
    banner: string;
    backToV2: string;
    pages: Record<V1Page, string>;
    v1Note: string;
  }
> = {
  en: {
    banner: 'UI VERSION ARCHIVE · FULL PRESERVED V1.0 FROSTED SPATIAL CONSOLE',
    backToV2: 'Return to Active V2',
    pages: {
      overview: 'Overview',
      projects: 'Projects',
      social: 'Social',
      notes: 'Notes',
    },
    v1Note: 'Archived V1.0 full-page experience preserved verbatim for design history.',
  },
  id: {
    banner: 'ARSIP VERSI UI · TAMPILAN PENUH V1.0 FROSTED SPATIAL CONSOLE',
    backToV2: 'Kembali ke V2 Aktif',
    pages: {
      overview: 'Beranda',
      projects: 'Proyek',
      social: 'Sosial',
      notes: 'Catatan',
    },
    v1Note: 'Tampilan penuh V1.0 yang diarsipkan untuk menjaga riwayat evolusi desain.',
  },
  jp: {
    banner: 'UIバージョンアーカイブ · V1.0 フロスト空間コンソール完全保存版',
    backToV2: '現行V2へ戻る',
    pages: {
      overview: 'ホーム',
      projects: 'プロジェクト',
      social: 'ソーシャル',
      notes: '学習ノート',
    },
    v1Note: 'デザイン進化の履歴として当時のV1.0フルページ構成をそのまま保存しています。',
  },
};

export function UiVersionArchivePage({
  locale,
  isDark,
  soundEnabled,
  onToggleTheme,
  onChangeLocale,
  onNavigate,
  onExportCv,
  onOpenInquiry,
}: UiVersionArchivePageProps) {
  const t = TRANSLATIONS[locale];
  const bar = ARCHIVE_BAR_COPY[locale];
  const [v1Page, setV1Page] = useState<V1Page>('overview');
  const [v1FocusIdx, setV1FocusIdx] = useState(0);

  const switchV1Page = (next: V1Page) => {
    playHoverTick(soundEnabled);
    setV1Page(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="relative min-h-screen bg-[#F4F1EA] text-[#141413] dark:bg-[#08090B] dark:text-[#F4F1EA]">
      {/* Preserved Ambient Backdrop */}
      <AmbientBackdrop isDark={isDark} />

      {/* Top Slim Time-Capsule Bar — Clearly Identifies Preserved V1 Full-Page Experience */}
      <div className="sticky top-0 z-50 border-b border-[#C9561E]/30 bg-[#141413] text-[#F4F1EA] dark:border-[#F47C3C]/35 dark:bg-[#0D1015]">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-3 px-5 py-2.5 lg:px-10">
          <div className="flex items-center gap-2.5 font-mono text-[11px] tracking-[0.08em]">
            <History className="h-3.5 w-3.5 text-[#F47C3C]" strokeWidth={1.75} />
            <span className="font-semibold text-[#F4F1EA]">{bar.banner}</span>
          </div>

          <button
            type="button"
            onClick={() => {
              playKeyClick(soundEnabled);
              onNavigate('overview');
            }}
            className="press-scale inline-flex items-center gap-1.5 rounded-lg bg-[#34F5B5] px-3 py-1.5 font-mono text-[11px] font-bold text-[#08090B] transition-colors hover:bg-[#57F9C4] whitespace-nowrap cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2} />
            <span>{bar.backToV2}</span>
          </button>
        </div>
      </div>

      {/* Authentic Preserved V1 Frosted Sticky Navigation Header */}
      <header className="sticky top-[45px] z-40 border-b border-[#141413]/9 bg-[#F4F1EA]/82 backdrop-blur-xl dark:border-white/9 dark:bg-[#08090B]/78">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-4 px-5 lg:px-10">
          <button
            type="button"
            onClick={() => switchV1Page('overview')}
            className="flex items-center gap-2 font-display text-lg font-extrabold tracking-tight text-[#141413] dark:text-[#F4F1EA] cursor-pointer"
          >
            <span>RMDHN</span>
            <span className="font-mono text-[10px] font-semibold text-[#C9561E] dark:text-[#F47C3C]">
              v1.0
            </span>
          </button>

          <nav aria-label="Archived V1 navigation" className="hidden items-center gap-6 md:flex">
            {(['overview', 'projects', 'social', 'notes'] as V1Page[]).map((page) => {
              const isActive = v1Page === page;
              return (
                <button
                  key={page}
                  type="button"
                  onClick={() => switchV1Page(page)}
                  className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'text-[#141413] dark:text-[#F4F1EA]'
                      : 'text-[#52504A] hover:text-[#141413] dark:text-[#9A9891] dark:hover:text-[#F4F1EA]'
                  }`}
                >
                  <AsciiHoverText text={bar.pages[page]} />
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-gradient-to-r from-[#008A60] to-[#C9561E] dark:from-[#34F5B5] dark:to-[#F47C3C] transition-transform duration-200 origin-left ${
                      isActive ? 'scale-x-100' : 'scale-x-0'
                    }`}
                  />
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <div className="inline-flex items-center gap-1 font-mono text-[11px]">
              {LOCALE_OPTIONS.map((opt, idx) => (
                <span key={opt.code} className="inline-flex items-center gap-1">
                  {idx > 0 && <span className="opacity-25">/</span>}
                  <button
                    type="button"
                    onClick={() => onChangeLocale(opt.code)}
                    className={`rounded px-1 py-0.5 cursor-pointer ${
                      locale === opt.code
                        ? 'font-bold text-[#008A60] dark:text-[#34F5B5]'
                        : 'text-[#52504A] hover:text-[#141413] dark:text-[#9A9891] dark:hover:text-[#F4F1EA]'
                    }`}
                  >
                    {opt.label}
                  </button>
                </span>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                playKeyClick(soundEnabled);
                onOpenInquiry();
              }}
              className="press-scale rounded-xl bg-[#141413] px-3.5 py-2 text-xs font-semibold text-[#F4F1EA] hover:bg-[#252523] dark:bg-[#F4F1EA] dark:text-[#08090B] whitespace-nowrap cursor-pointer"
            >
              {t.nav.startProject}
            </button>
          </div>
        </div>

        {/* V1 Mobile Navigation Strip */}
        <nav
          aria-label="Archived V1 mobile navigation"
          className="flex items-center gap-1 overflow-x-auto border-t border-[#141413]/8 px-4 py-2 md:hidden dark:border-white/8"
        >
          {(['overview', 'projects', 'social', 'notes'] as V1Page[]).map((page) => (
            <button
              key={page}
              type="button"
              onClick={() => switchV1Page(page)}
              className={`press-scale rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap cursor-pointer ${
                v1Page === page
                  ? 'bg-[#141413] text-[#F4F1EA] dark:bg-[#34F5B5] dark:text-[#08090B]'
                  : 'text-[#52504A] dark:text-[#9A9891]'
              }`}
            >
              {bar.pages[page]}
            </button>
          ))}
        </nav>
      </header>

      {/* Authentic Full-Page Preserved V1 Content */}
      <main className="relative z-10 mx-auto max-w-[1280px] px-5 pb-24 pt-8 sm:px-6 lg:px-10 lg:pt-12">
        {v1Page === 'overview' && (
          <div className="space-y-16 lg:space-y-24">
            {/* V1 SECTION 1: Classic Frosted Rounded Hero Split (5 cols Narrative + 7 cols Console CRT Plate) */}
            <section className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
              <div className="frosted-panel frosted-panel-interactive flex flex-col justify-between rounded-[26px] p-7 sm:p-10 lg:col-span-5">
                <div>
                  <p className="text-xs font-medium text-[#52504A] dark:text-[#9A9891]">
                    {t.overview.eyebrow}
                  </p>
                  <h1 className="mt-5 font-display text-[clamp(2.2rem,3.8vw,3.4rem)] font-extrabold leading-[1.06] tracking-tight text-[#141413] [text-wrap:balance] dark:text-[#F4F1EA]">
                    {t.overview.headline}
                  </h1>
                  <p className="mt-5 max-w-[52ch] text-[15px] leading-relaxed text-[#52504A] dark:text-[#B9B5AA]">
                    {t.overview.descriptionPrefix}{' '}
                    <span className="font-mono font-semibold text-[#C9561E] dark:text-[#F47C3C]">
                      ^
                    </span>{' '}
                    {t.overview.descriptionSuffix}
                  </p>

                  <div className="mt-8 flex flex-wrap items-center gap-3.5">
                    <button
                      type="button"
                      onClick={() => switchV1Page('projects')}
                      className="press-scale inline-flex items-center gap-2.5 rounded-xl bg-[#141413] px-5 py-3 text-sm font-semibold text-[#F4F1EA] hover:bg-[#232321] dark:bg-[#34F5B5] dark:text-[#08090B] whitespace-nowrap cursor-pointer"
                    >
                      <span>{t.overview.exploreProjects}</span>
                      <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        playHoverTick(soundEnabled);
                        document.getElementById('v1-hardware')?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="press-scale inline-flex items-center gap-2 rounded-xl border border-[#141413]/14 px-4 py-3 text-sm font-medium text-[#141413] hover:border-[#008A60]/45 dark:border-white/14 dark:text-[#F4F1EA] whitespace-nowrap cursor-pointer"
                    >
                      <span>{t.overview.exploreHardware}</span>
                      <ArrowDownRight className="h-4 w-4" strokeWidth={1.75} />
                    </button>
                  </div>
                </div>

                <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-5 border-t border-[#141413]/10 pt-6 sm:grid-cols-4 dark:border-white/10">
                  <div>
                    <div className="font-mono text-base font-semibold tabular-nums">5+ Yrs</div>
                    <div className="mt-0.5 text-[11px] text-[#76736B] dark:text-[#848179]">
                      {t.overview.specs.meshParts}
                    </div>
                  </div>
                  <div>
                    <div className="font-mono text-base font-semibold text-[#008A60] dark:text-[#34F5B5]">
                      JLPT N3
                    </div>
                    <div className="mt-0.5 text-[11px] text-[#76736B] dark:text-[#848179]">
                      {t.overview.specs.inertia}
                    </div>
                  </div>
                  <div>
                    <div className="font-mono text-base font-semibold text-[#008A60] dark:text-[#34F5B5]">
                      TOEIC 840
                    </div>
                    <div className="mt-0.5 text-[11px] text-[#76736B] dark:text-[#848179]">
                      {t.overview.specs.toeic}
                    </div>
                  </div>
                  <div>
                    <div className="font-mono text-base font-semibold text-[#C9561E] dark:text-[#F47C3C]">
                      V1.0
                    </div>
                    <div className="mt-0.5 text-[11px] text-[#76736B] dark:text-[#848179]">
                      Archived Build
                    </div>
                  </div>
                </div>
              </div>

              {/* Right V1 Frosted CRT Hardware Stage */}
              <div className="frosted-panel flex flex-col justify-between rounded-[26px] p-6 sm:p-8 lg:col-span-7">
                <div className="flex items-center justify-between font-mono text-xs text-[#76736B] dark:text-[#848179]">
                  <span className="text-[#008A60] dark:text-[#34F5B5]">
                    RMDHN-01 · V1 SPATIAL CONSOLE STAGE
                  </span>
                  <span>26PX FROSTED SHELL</span>
                </div>

                <div className="lcd-grid-bg my-6 flex flex-1 items-center justify-center rounded-[20px] border border-[#141413]/12 bg-[#ECE7DC]/75 p-5 dark:border-white/10 dark:bg-[#0B0E12]/90">
                  <pre className="overflow-x-auto font-mono text-[10.5px] leading-[1.4] text-[#141413] sm:text-xs dark:text-[#34F5B5]">
                    {V1_CRT_CONSOLE_ASCII}
                  </pre>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#52504A] dark:text-[#9A9891]">
                  <span>Original V1 Hero Pairing · Rounded Glass &amp; Phosphor CRT</span>
                  <button
                    type="button"
                    onClick={() => {
                      playKeyClick(soundEnabled);
                      onNavigate('overview');
                    }}
                    className="font-mono text-xs font-semibold text-[#008A60] hover:underline dark:text-[#34F5B5] cursor-pointer"
                  >
                    Compare with Live V2 →
                  </button>
                </div>
              </div>
            </section>

            {/* V1 SECTION 2: Preserved Frosted Rounded Digital Meishi (名刺) */}
            <section>
              <aside className="frosted-panel rounded-[24px] p-6 sm:p-8">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex items-start gap-4">
                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-[#141413]/14 bg-[#E9E4D8] dark:border-white/14 dark:bg-[#141820]">
                      <img
                        src={RIREKISHO_DATA.placeholderPhotoUrl}
                        alt="Rio Ramadhan portrait"
                        className="h-full w-full object-cover object-top grayscale"
                      />
                    </div>
                    <div>
                      <div className="font-mono text-[11px] font-medium text-[#008A60] dark:text-[#34F5B5]">
                        V1 Digital Meishi · 名刺 · 60-Second Profile
                      </div>
                      <h2 className="mt-1 font-display text-2xl font-extrabold text-[#141413] dark:text-[#F4F1EA]">
                        Rio Ramadhan
                      </h2>
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-[#52504A] dark:text-[#A9A69E]">
                        <MapPin className="h-3.5 w-3.5 text-[#C9561E] dark:text-[#F47C3C]" />
                        <span>Bogor / Jakarta, Indonesia · JLPT N3 · TOEIC 840 · Japan Ready</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        playKeyClick(soundEnabled);
                        onExportCv();
                      }}
                      className="press-scale inline-flex items-center gap-2 rounded-xl bg-[#141413] px-4 py-2.5 text-xs font-semibold text-[#F4F1EA] dark:bg-[#34F5B5] dark:text-[#08090B] cursor-pointer"
                    >
                      <FileDown className="h-3.5 w-3.5" />
                      <span>Download CV (PDF)</span>
                    </button>
                    <a
                      href={SOCIAL_LINKS.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#141413]/14 px-3.5 py-2.5 text-xs font-semibold text-[#141413] dark:border-white/14 dark:text-[#F4F1EA]"
                    >
                      <FolderGit2 className="h-3.5 w-3.5" />
                      <span>GitHub</span>
                    </a>
                  </div>
                </div>
              </aside>
            </section>

            {/* V1 SECTION 3: Full Preserved Procedural ASCII Hardware Blueprints (HardwareShowcase) */}
            <section id="v1-hardware">
              <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
                <div className="max-w-2xl">
                  <p className="text-xs font-medium text-[#008A60] dark:text-[#34F5B5]">
                    {t.overview.hardwareEyebrow}
                  </p>
                  <h2 className="mt-2 font-display text-[clamp(1.75rem,3vw,2.6rem)] font-bold leading-tight tracking-tight text-[#141413] dark:text-[#F4F1EA]">
                    {t.overview.hardwareTitle}
                  </h2>
                </div>
                <p className="max-w-sm text-sm leading-relaxed text-[#52504A] dark:text-[#B9B5AA]">
                  {t.overview.hardwareBody}
                </p>
              </div>
              <HardwareShowcase soundEnabled={soundEnabled} />
            </section>

            {/* V1 SECTION 4: Frosted Rounded Capabilities Matrix */}
            <section>
              <div className="mb-8 max-w-2xl">
                <p className="text-xs font-medium text-[#C9561E] dark:text-[#F47C3C]">
                  {t.overview.playgroundEyebrow}
                </p>
                <h2 className="mt-2 font-display text-[clamp(1.75rem,3vw,2.5rem)] font-bold tracking-tight">
                  {t.overview.playgroundTitle}
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {t.overview.capabilities.map((cap) => (
                  <div
                    key={cap.num}
                    className={`frosted-panel frosted-panel-interactive rounded-[24px] p-6 sm:p-7 ${
                      cap.accent === 'amber' ? 'frosted-amber-hover' : ''
                    }`}
                  >
                    <h3 className="font-display text-lg font-bold tracking-tight">
                      <span
                        className={`mr-2 font-mono text-xs font-semibold ${
                          cap.accent === 'amber'
                            ? 'text-[#C9561E] dark:text-[#F47C3C]'
                            : 'text-[#008A60] dark:text-[#34F5B5]'
                        }`}
                      >
                        {cap.num}
                      </span>
                      {cap.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#52504A] dark:text-[#B9B5AA]">
                      {cap.detail}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* V1 SECTION 5: Classic Rounded Collaboration Mail Card */}
            <section>
              <div className="frosted-panel frosted-panel-interactive grid grid-cols-1 gap-8 rounded-[28px] p-7 sm:p-10 lg:grid-cols-12">
                <div className="lg:col-span-6">
                  <p className="text-xs font-medium text-[#008A60] dark:text-[#34F5B5]">
                    {t.overview.studioEyebrow}
                  </p>
                  <h2 className="mt-2.5 font-display text-2xl font-bold tracking-tight sm:text-3xl">
                    {t.overview.studioTitle}
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-[#52504A] dark:text-[#B9B5AA]">
                    {t.overview.studioBody}
                  </p>
                </div>

                <div className="flex flex-col justify-between gap-5 lg:col-span-6">
                  <div className="inline-flex flex-wrap gap-1.5 rounded-xl bg-[#E5E0D5] p-1 dark:bg-[#0B0D10]">
                    {t.inquiry.focusOptions.map((opt, idx) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          playHoverTick(soundEnabled);
                          setV1FocusIdx(idx);
                        }}
                        className={`rounded-lg px-3.5 py-2 text-xs font-medium cursor-pointer ${
                          v1FocusIdx === idx
                            ? 'bg-[#141413] text-[#F4F1EA] dark:bg-[#F47C3C] dark:text-[#08090B]'
                            : 'text-[#52504A] dark:text-[#9A9891]'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="font-mono text-xs text-[#76736B] dark:text-[#848179]">
                      {SOCIAL_LINKS.email}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        playKeyClick(soundEnabled);
                        onOpenInquiry();
                      }}
                      className="press-scale inline-flex items-center gap-2 rounded-xl bg-[#141413] px-5 py-3 text-xs font-semibold text-[#F4F1EA] dark:bg-[#34F5B5] dark:text-[#08090B] cursor-pointer"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>{t.overview.openMailAutomation}</span>
                    </button>
                  </div>
                </div>
              </div>
            </section>
          </div>
        )}

        {v1Page === 'projects' && (
          <div className="space-y-12">
            <div className="max-w-2xl">
              <p className="text-xs font-medium text-[#008A60] dark:text-[#34F5B5]">
                V1.0 · {t.projects.eyebrow}
              </p>
              <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
                {t.projects.title}
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-[#52504A] dark:text-[#B9B5AA]">
                {t.projects.subtitle}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {GITHUB_PROJECTS.map((project) => (
                <article
                  key={project.id}
                  className="frosted-panel frosted-panel-interactive flex h-full flex-col justify-between rounded-[24px] p-5"
                >
                  <div>
                    <div className="lcd-grid-bg mb-4 rounded-[16px] border border-[#141413]/10 bg-[#ECE7DC]/70 p-4 dark:border-white/10 dark:bg-[#0B0E12]/85">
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
                    <h2 className="mt-1 font-display text-lg font-bold">{project.title[locale]}</h2>
                    <p className="mt-2 text-xs leading-relaxed text-[#52504A] dark:text-[#B9B5AA]">
                      {project.summary[locale]}
                    </p>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-[#141413]/10 pt-3 dark:border-white/10">
                    <span className="text-[11px] font-medium text-[#C9561E] dark:text-[#F47C3C]">
                      {project.metrics[locale]}
                    </span>
                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-[#141413]/14 px-2.5 py-1 font-mono text-[11px] font-semibold dark:border-white/14"
                    >
                      <Code2 className="h-3 w-3" />
                      <span>GitHub</span>
                    </a>
                  </div>
                </article>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {DESIGN_SHOWCASE.map((item) => (
                <a
                  key={item.id}
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="frosted-panel frosted-panel-interactive rounded-[24px] p-6"
                >
                  <div className="font-mono text-[11px] font-semibold text-[#008A60] dark:text-[#34F5B5]">
                    {item.tag}
                  </div>
                  <div className="lcd-grid-bg my-4 rounded-[16px] border border-[#141413]/10 bg-[#ECE7DC]/75 p-4 dark:border-white/10 dark:bg-[#0B0E12]/90">
                    <pre className="overflow-x-auto font-mono text-[11px] leading-[1.42] text-[#141413] dark:text-[#7BF7CE]">
                      {item.wireframe}
                    </pre>
                  </div>
                  <h2 className="font-display text-lg font-bold">{item.title[locale]}</h2>
                </a>
              ))}
            </div>
          </div>
        )}

        {v1Page === 'social' && (
          <div className="space-y-10">
            <div className="max-w-2xl">
              <p className="text-xs font-medium text-[#008A60] dark:text-[#34F5B5]">
                V1.0 · {t.social.eyebrow}
              </p>
              <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
                {t.social.title}
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-[#52504A] dark:text-[#B9B5AA]">
                {t.social.subtitle}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {SOCIAL_CHANNELS.map((ch) => (
                <a
                  key={ch.id}
                  href={ch.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="frosted-panel frosted-panel-interactive flex items-start justify-between gap-3 rounded-[22px] p-6"
                >
                  <div>
                    <div className="font-display text-lg font-bold">
                      <AsciiHoverText text={ch.name} />
                    </div>
                    <div className="font-mono text-[11px] text-[#76736B] dark:text-[#848179]">
                      {ch.handle}
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-[#52504A] dark:text-[#B9B5AA]">
                      {ch.description[locale]}
                    </p>
                  </div>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-[#008A60] dark:text-[#34F5B5]" />
                </a>
              ))}
            </div>
          </div>
        )}

        {v1Page === 'notes' && (
          <div className="space-y-10">
            <div className="max-w-2xl">
              <p className="text-xs font-medium text-[#008A60] dark:text-[#34F5B5]">
                V1.0 · {t.notes.eyebrow}
              </p>
              <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
                {t.notes.title}
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-[#52504A] dark:text-[#B9B5AA]">
                {t.notes.subtitle}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {STUDY_TRACKERS.map((tracker) => {
                const isAmber = tracker.accent === 'amber';
                return (
                  <div
                    key={tracker.id}
                    className={`frosted-panel frosted-panel-interactive flex flex-col justify-between rounded-[22px] p-5 ${
                      isAmber ? 'frosted-amber-hover' : ''
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between font-mono text-[11px]">
                        <span
                          className={
                            isAmber
                              ? 'font-semibold text-[#C9561E] dark:text-[#F47C3C]'
                              : 'font-semibold text-[#008A60] dark:text-[#34F5B5]'
                          }
                        >
                          {tracker.code}
                        </span>
                        <span className="font-semibold tabular-nums">{tracker.progress}%</span>
                      </div>
                      <h2 className="mt-3 font-display text-base font-bold">
                        {tracker.title[locale]}
                      </h2>
                      <p className="mt-2 text-xs leading-relaxed text-[#52504A] dark:text-[#B9B5AA]">
                        {tracker.milestone[locale]}
                      </p>
                    </div>
                    <div className="mt-5 h-1.5 w-full overflow-hidden rounded-full bg-[#141413]/10 dark:bg-white/10">
                      <div
                        className={`h-full rounded-full ${
                          isAmber
                            ? 'bg-gradient-to-r from-[#C9561E] to-[#F47C3C]'
                            : 'bg-gradient-to-r from-[#008A60] to-[#34F5B5]'
                        }`}
                        style={{ width: `${tracker.progress}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="frosted-panel overflow-hidden rounded-[24px] p-5 sm:p-6">
              <div className="divide-y divide-[#141413]/10 dark:divide-white/10">
                {LEARNING_NOTES.map((note) => (
                  <div
                    key={note.id}
                    className="flex flex-col justify-between gap-2 py-4 sm:flex-row sm:items-center"
                  >
                    <div>
                      <div className="font-mono text-[11px] text-[#008A60] dark:text-[#34F5B5]">
                        {note.code} · {note.topic}
                      </div>
                      <div className="mt-0.5 font-display text-base font-bold">
                        {note.title[locale]}
                      </div>
                    </div>
                    <div className="font-mono text-xs text-[#76736B] dark:text-[#848179]">
                      {note.updated} · {note.readTime}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Authentic Preserved V1 Frosted Footer */}
      <footer className="relative z-10 border-t border-[#141413]/9 bg-[#F4F1EA]/78 backdrop-blur-md dark:border-white/9 dark:bg-[#08090B]/80">
        <div className="mx-auto flex max-w-[1280px] flex-col items-start justify-between gap-5 px-6 py-8 sm:flex-row sm:items-center lg:px-10">
          <div className="flex flex-wrap items-center gap-3 text-xs text-[#76736B] dark:text-[#848179]">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded bg-[#141413] font-mono text-xs font-semibold text-[#F4F1EA] dark:bg-[#F4F1EA] dark:text-[#08090B]">
              ^
            </span>
            <span className="font-display text-sm font-bold text-[#141413] dark:text-[#F4F1EA]">
              RMDHN v1.0
            </span>
            <span>·</span>
            <span>{bar.v1Note}</span>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs font-medium">
            <button
              type="button"
              onClick={() => {
                playHoverTick(soundEnabled);
                onToggleTheme();
              }}
              className="inline-flex items-center gap-1.5 text-[#52504A] hover:text-[#141413] dark:text-[#9A9891] dark:hover:text-[#F4F1EA] cursor-pointer"
            >
              {isDark ? (
                <Sun className="h-3.5 w-3.5 text-[#F47C3C]" />
              ) : (
                <Moon className="h-3.5 w-3.5 text-[#008A60]" />
              )}
              <span>{isDark ? t.footer.whiteBoneMode : t.footer.darkObsidianMode}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                playKeyClick(soundEnabled);
                onNavigate('overview');
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#141413] px-3.5 py-2 font-semibold text-[#F4F1EA] dark:bg-[#34F5B5] dark:text-[#08090B] cursor-pointer"
            >
              <Mail className="h-3.5 w-3.5" />
              <span>{bar.backToV2}</span>
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
