import { useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Maximize2,
} from 'lucide-react';
import { Locale, TRANSLATIONS } from '../i18n/translations';
import { GraphDataset, NeuralKnowledgeGraph } from './NeuralKnowledgeGraph';
import { ScrollReveal } from './ScrollReveal';
import { AudioNotePlayerCard } from './AudioNotePlayerCard';
import { BottomDetailSheet } from './BottomDetailSheet';
import {
  FIGMA_TIMELINE_BOARD_URL,
  JAPANESE_ROADMAP_STATS,
  JAPANESE_TIMELINE_MILESTONES,
  JapaneseMilestone,
} from '../data/japaneseTimelineData';
import { playHoverTick, playKeyClick } from '../utils/sound';

interface NotesPageProps {
  locale: Locale;
  isDark: boolean;
  soundEnabled: boolean;
  onEnterGraphFullscreen?: (dataset: GraphDataset) => void;
  onEnterTimelineFullscreen?: (initialMilestoneId?: string) => void;
}

const NOTES_COPY: Record<
  Locale,
  {
    audioEyebrow: string;
    audioTitle: string;
    graphEyebrow: string;
    graphTitle: string;
    timelineEyebrow: string;
    timelineTitle: string;
    launchTimeline: string;
    continueFullscreen: string;
    continueSubtitle: string;
    figjamLink: string;
    tapHint: string;
    boardLabel: string;
    checkpointLabel: string;
    milestoneLabel: string;
    swimlanes: {
      tasks: string;
      steps: string;
      results: string;
    };
  }
> = {
  en: {
    audioEyebrow: '01 · Audio Notes',
    audioTitle: 'Mensetsu Read-Along',
    graphEyebrow: '02 · Notion Graph',
    graphTitle: '~日記毎日 · Nikki ↔ Kotoba',
    timelineEyebrow: '03 · Japanese 0 → N3',
    timelineTitle: '15-Month Milestone Board',
    launchTimeline: 'Continue to Fullscreen',
    continueFullscreen: 'Continue to Fullscreen',
    continueSubtitle: 'Open full interactive board with all swimlanes & checkpoints.',
    figjamLink: 'FigJam Board',
    tapHint: 'Scroll horizontally or click any node for full log.',
    boardLabel: 'BOARD TIMELINE · 15 MONTHS',
    checkpointLabel: 'Checkpoint',
    milestoneLabel: 'Month Node',
    swimlanes: {
      tasks: 'Tasks',
      steps: 'Steps',
      results: 'Results',
    },
  },
  id: {
    audioEyebrow: '01 · Audio Notes',
    audioTitle: 'Latihan Mensetsu Read-Along',
    graphEyebrow: '02 · Graf Notion',
    graphTitle: '~日記毎日 · Nikki ↔ Kotoba',
    timelineEyebrow: '03 · Jepang 0 → N3',
    timelineTitle: 'Papan Timeline 15 Bulan',
    launchTimeline: 'Lanjut ke Layar Penuh',
    continueFullscreen: 'Lanjut ke Layar Penuh',
    continueSubtitle: 'Buka papan interaktif penuh dengan seluruh swimlane & checkpoint.',
    figjamLink: 'Papan FigJam',
    tapHint: 'Geser horizontal atau klik node untuk detail lengkap.',
    boardLabel: 'BOARD TIMELINE · 15 BULAN',
    checkpointLabel: 'Checkpoint',
    milestoneLabel: 'Node Bulan',
    swimlanes: {
      tasks: 'Target',
      steps: 'Strategi',
      results: 'Hasil',
    },
  },
  jp: {
    audioEyebrow: '01 · 音声ノート',
    audioTitle: '面接リード・アロング',
    graphEyebrow: '02 · Notionグラフ',
    graphTitle: '~日記毎日 · 日記 ↔ 語彙',
    timelineEyebrow: '03 · 日本語 0 → N3',
    timelineTitle: '15ヶ月マイルストーンボード',
    launchTimeline: '全画面へ進む',
    continueFullscreen: '全画面へ進む',
    continueSubtitle: 'すべてのスイムレーンと詳細を全画面ボードで閲覧。',
    figjamLink: 'FigJamボード',
    tapHint: '横スクロールまたはノードをクリックして詳細を表示。',
    boardLabel: 'BOARD TIMELINE · 15ヶ月',
    checkpointLabel: '重要節目',
    milestoneLabel: '月次ノード',
    swimlanes: {
      tasks: '目標',
      steps: '施策',
      results: '成果',
    },
  },
};

export function NotesPage({
  locale,
  isDark,
  soundEnabled,
  onEnterGraphFullscreen,
  onEnterTimelineFullscreen,
}: NotesPageProps) {
  const t = TRANSLATIONS[locale].notes;
  const copy = NOTES_COPY[locale];
  const [selectedMilestone, setSelectedMilestone] = useState<JapaneseMilestone | null>(null);
  const boardTrackRef = useRef<HTMLDivElement | null>(null);

  const scrollBoardBy = (delta: number) => {
    playHoverTick(soundEnabled);
    boardTrackRef.current?.scrollBy({ left: delta, behavior: 'smooth' });
  };

  return (
    <div className="space-y-24 lg:space-y-32">
      {/* Spacious Editorial Header */}
      <section className="border-b border-[#141413]/16 pb-10 pt-2 dark:border-white/14">
        <div className="max-w-3xl">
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
      </section>

      {/* 01 · Audio Notes — Synchronized Mensetsu Drill (TechnoPro default + Sankyo playlist) */}
      <section className="space-y-5">
        <ScrollReveal className="flex flex-wrap items-end justify-between gap-4 border-b border-[#141413]/18 pb-4 dark:border-white/15">
          <div>
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#008A60] dark:text-[#34F5B5]">
              {copy.audioEyebrow}
            </p>
            <h2 className="mt-1.5 font-display text-2xl font-extrabold uppercase tracking-[-0.02em] text-[#141413] sm:text-3xl dark:text-[#F4F1EA]">
              {copy.audioTitle}
            </h2>
          </div>
        </ScrollReveal>

        <AudioNotePlayerCard locale={locale} isDark={isDark} soundEnabled={soundEnabled} />
      </section>

      {/* 02 · Authentic Notion Neural Knowledge Graph (~日記毎日) */}
      <section className="space-y-5">
        <ScrollReveal className="flex flex-wrap items-end justify-between gap-4 border-b border-[#141413]/18 pb-4 dark:border-white/15">
          <div>
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#C9561E] dark:text-[#F47C3C]">
              {copy.graphEyebrow}
            </p>
            <h2 className="mt-1.5 font-display text-2xl font-extrabold uppercase tracking-[-0.02em] text-[#141413] sm:text-3xl dark:text-[#F4F1EA]">
              {copy.graphTitle}
            </h2>
          </div>
        </ScrollReveal>

        <div className="border border-[#141413]/20 bg-[#FAF8F3] p-5 sm:p-6 dark:border-white/16 dark:bg-[#0D1014]">
          <NeuralKnowledgeGraph
            locale={locale}
            isDark={isDark}
            soundEnabled={soundEnabled}
            selectedTopic="all"
            onOpenNoteById={() => {}}
            onEnterFullscreen={onEnterGraphFullscreen}
          />
        </div>
      </section>

      {/* 03 · Japanese 0 → N3 Horizontal Board Timeline + Continue to Fullscreen */}
      <section className="space-y-6">
        <ScrollReveal className="flex flex-col justify-between gap-4 border-b border-[#141413]/18 pb-4 sm:flex-row sm:items-end dark:border-white/15">
          <div>
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#008A60] dark:text-[#34F5B5]">
              {copy.timelineEyebrow} · {JAPANESE_ROADMAP_STATS.duration[locale]}
            </p>
            <h2 className="mt-1.5 font-display text-2xl font-extrabold uppercase tracking-[-0.02em] text-[#141413] sm:text-3xl dark:text-[#F4F1EA]">
              {copy.timelineTitle}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={FIGMA_TIMELINE_BOARD_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => playHoverTick(soundEnabled)}
              className="press-scale subtle-neon-ring inline-flex items-center gap-1.5 rounded-none border border-[#141413]/22 px-3.5 py-2.5 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[#141413] transition-colors hover:border-[#141413] hover:bg-[#141413] hover:text-[#F4F1EA] dark:border-white/22 dark:text-[#F4F1EA] dark:hover:border-[#F4F1EA] dark:hover:bg-[#F4F1EA] dark:hover:text-[#08090B]"
            >
              <span>{copy.figjamLink}</span>
              <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.8} />
            </a>

            {onEnterTimelineFullscreen && (
              <button
                type="button"
                onClick={() => {
                  playKeyClick(soundEnabled);
                  onEnterTimelineFullscreen();
                }}
                className="press-scale subtle-neon-ring hero-skew-btn inline-flex items-center gap-2 rounded-none border border-[#141413] bg-[#141413] px-4 py-2.5 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[#F4F1EA] transition-colors hover:border-[#008A60] hover:bg-[#008A60] dark:border-[#34F5B5] dark:bg-[#34F5B5] dark:text-[#08090B] dark:hover:border-[#F4F1EA] dark:hover:bg-[#F4F1EA] cursor-pointer"
              >
                <Maximize2 className="h-3.5 w-3.5" strokeWidth={2} />
                <span>{copy.launchTimeline}</span>
              </button>
            )}
          </div>
        </ScrollReveal>

        {/* Horizontal Tactical Timeline Board */}
        <div className="rounded-none border border-[#141413]/22 bg-[#ECE7DC]/80 dark:border-white/16 dark:bg-[#0A0D12]">
          {/* Top Board Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#141413]/14 bg-[#FAF8F3] px-5 py-3.5 dark:border-white/12 dark:bg-[#0D1015]">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[10.5px]">
              <span className="font-bold uppercase tracking-[0.12em] text-[#141413] dark:text-[#F4F1EA]">
                {copy.boardLabel}
              </span>
              <span className="text-[#76736B] dark:text-[#848179]">
                {JAPANESE_ROADMAP_STATS.trajectory}
              </span>
              <span className="hidden items-center gap-3 sm:inline-flex">
                <span className="inline-flex items-center gap-1.5 text-[#52504A] dark:text-[#9A9891]">
                  <span className="h-2 w-2 rounded-none bg-[#008A60] dark:bg-[#34F5B5]" />
                  {copy.milestoneLabel}
                </span>
                <span className="inline-flex items-center gap-1.5 text-[#52504A] dark:text-[#9A9891]">
                  <span className="h-2 w-2 rounded-none bg-[#C9561E] dark:bg-[#F47C3C]" />
                  {copy.checkpointLabel}
                </span>
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollBoardBy(-360)}
                aria-label="Scroll timeline left"
                className="press-scale subtle-neon-ring inline-flex h-8 w-8 items-center justify-center rounded-none border border-[#141413]/22 bg-[#F4F1EA] text-[#141413] transition-colors hover:border-[#141413] hover:bg-[#141413] hover:text-[#F4F1EA] dark:border-white/20 dark:bg-[#08090B] dark:text-[#F4F1EA] dark:hover:border-[#34F5B5] dark:hover:text-[#34F5B5] cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" strokeWidth={1.9} />
              </button>
              <button
                type="button"
                onClick={() => scrollBoardBy(360)}
                aria-label="Scroll timeline right"
                className="press-scale subtle-neon-ring inline-flex h-8 w-8 items-center justify-center rounded-none border border-[#141413]/22 bg-[#F4F1EA] text-[#141413] transition-colors hover:border-[#141413] hover:bg-[#141413] hover:text-[#F4F1EA] dark:border-white/20 dark:bg-[#08090B] dark:text-[#F4F1EA] dark:hover:border-[#34F5B5] dark:hover:text-[#34F5B5] cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" strokeWidth={1.9} />
              </button>
            </div>
          </div>

          {/* Horizontal Scrollable Board Canvas */}
          <div
            ref={boardTrackRef}
            data-lenis-prevent
            className="lcd-grid-bg overflow-x-auto overscroll-x-contain px-6 py-8 sm:px-8"
          >
            <div className="relative flex w-max items-stretch gap-5">
              {/* Continuous Horizontal Timeline Rail */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-0 right-0 top-[15px] h-[2px] bg-[#141413]/20 dark:bg-white/16"
              />

              {JAPANESE_TIMELINE_MILESTONES.map((ms) => {
                const active = selectedMilestone?.id === ms.id;
                const isMajor = Boolean(ms.isMajorCheckpoint);
                return (
                  <div
                    key={ms.id}
                    className="relative flex w-[268px] shrink-0 flex-col sm:w-[288px]"
                  >
                    {/* Rail Node Header */}
                    <div className="relative z-10 mb-5 flex items-center gap-2.5">
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-none border font-mono text-[10px] font-bold tabular-nums ${
                          isMajor
                            ? 'border-[#C9561E] bg-[#C9561E] text-[#F4F1EA] dark:border-[#F47C3C] dark:bg-[#F47C3C] dark:text-[#08090B]'
                            : 'border-[#008A60] bg-[#FAF8F3] text-[#008A60] dark:border-[#34F5B5] dark:bg-[#08090B] dark:text-[#34F5B5]'
                        }`}
                      >
                        {ms.code}
                      </span>
                      <span className="rounded-none border border-[#141413]/16 bg-[#FAF8F3] px-2.5 py-1 font-mono text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#141413] dark:border-white/16 dark:bg-[#08090B] dark:text-[#F4F1EA]">
                        {ms.monthLabel[locale]}
                      </span>
                    </div>

                    {/* Vertical Stem Connector */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute left-[15px] top-[32px] h-5 w-[1.5px] bg-[#141413]/22 dark:bg-white/18"
                    />

                    {/* Pinned Board Card */}
                    <button
                      type="button"
                      onClick={() => {
                        playKeyClick(soundEnabled);
                        setSelectedMilestone(ms);
                      }}
                      onMouseEnter={() => playHoverTick(soundEnabled)}
                      className={`press-scale group flex flex-1 flex-col justify-between rounded-none border bg-[#FAF8F3] p-5 text-left transition-colors hover:border-[#141413] dark:bg-[#0C1016] dark:hover:border-[#34F5B5] cursor-pointer ${
                        active
                          ? 'border-[#008A60] ring-1 ring-[#008A60] dark:border-[#34F5B5] dark:ring-[#34F5B5]'
                          : isMajor
                          ? 'border-[#C9561E]/55 dark:border-[#F47C3C]/50'
                          : 'border-[#141413]/18 dark:border-white/14'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 font-mono text-[10px]">
                          <span
                            className={`font-bold uppercase tracking-[0.12em] ${
                              isMajor
                                ? 'text-[#C9561E] dark:text-[#F47C3C]'
                                : 'text-[#008A60] dark:text-[#34F5B5]'
                            }`}
                          >
                            {ms.phaseTag}
                          </span>
                          <ArrowUpRight
                            className="h-4 w-4 shrink-0 text-[#76736B] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#141413] dark:text-[#848179] dark:group-hover:text-[#F4F1EA]"
                            strokeWidth={1.9}
                          />
                        </div>

                        <h3 className="mt-3 font-display text-base font-extrabold uppercase leading-snug tracking-[-0.015em] text-[#141413] dark:text-[#F4F1EA]">
                          {ms.milestoneTitle}
                        </h3>
                      </div>

                      <div className="mt-5 flex flex-wrap gap-1.5 border-t border-[#141413]/12 pt-3.5 dark:border-white/10">
                        {ms.highlights.slice(0, 3).map((hl) => (
                          <span
                            key={hl}
                            className="rounded-none border border-[#141413]/14 bg-[#F4F1EA] px-2 py-0.5 font-mono text-[10px] text-[#52504A] dark:border-white/12 dark:bg-[#08090B] dark:text-[#9A9891]"
                          >
                            {hl}
                          </span>
                        ))}
                      </div>
                    </button>
                  </div>
                );
              })}

              {/* End-of-Rail "Continue to Fullscreen" Launch Card */}
              {onEnterTimelineFullscreen && (
                <div className="relative flex w-[280px] shrink-0 flex-col sm:w-[300px]">
                  <div className="relative z-10 mb-5 flex items-center gap-2.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-none border border-[#141413] bg-[#141413] font-mono text-[10px] font-bold text-[#F4F1EA] dark:border-[#34F5B5] dark:bg-[#34F5B5] dark:text-[#08090B]">
                      FS
                    </span>
                    <span className="rounded-none border border-[#141413]/20 bg-[#FAF8F3] px-2.5 py-1 font-mono text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#008A60] dark:border-[#34F5B5]/40 dark:bg-[#08090B] dark:text-[#34F5B5]">
                      15 / 15 · FULL BOARD
                    </span>
                  </div>

                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute left-[15px] top-[32px] h-5 w-[1.5px] bg-[#008A60] dark:bg-[#34F5B5]"
                  />

                  <button
                    type="button"
                    onClick={() => {
                      playKeyClick(soundEnabled);
                      onEnterTimelineFullscreen();
                    }}
                    onMouseEnter={() => playHoverTick(soundEnabled)}
                    className="press-scale group flex flex-1 flex-col justify-between rounded-none border border-[#141413] bg-[#141413] p-6 text-left text-[#F4F1EA] transition-colors hover:border-[#008A60] hover:bg-[#008A60] dark:border-[#34F5B5] dark:bg-[#0D1614] dark:text-[#F4F1EA] dark:hover:bg-[#34F5B5] dark:hover:text-[#08090B] cursor-pointer"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#34F5B5] group-hover:text-[#F4F1EA] dark:group-hover:text-[#08090B]">
                        <span>FULLSCREEN BOARD</span>
                        <Maximize2 className="h-4 w-4" strokeWidth={2} />
                      </div>

                      <h3 className="mt-3.5 font-display text-lg font-extrabold uppercase leading-tight tracking-[-0.02em]">
                        {copy.continueFullscreen}
                      </h3>

                      <p className="mt-2.5 text-xs leading-relaxed opacity-80">
                        {copy.continueSubtitle}
                      </p>
                    </div>

                    <div className="mt-6 inline-flex items-center gap-2 border-t border-white/20 pt-4 font-mono text-[11px] font-bold uppercase tracking-[0.1em] dark:border-[#34F5B5]/30 dark:group-hover:border-[#08090B]/25">
                      <span>{copy.launchTimeline}</span>
                      <ArrowRight
                        className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1"
                        strokeWidth={2}
                      />
                    </div>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Bottom Board Helper Caption */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#141413]/14 bg-[#FAF8F3] px-5 py-3 font-mono text-[10.5px] text-[#76736B] dark:border-white/12 dark:bg-[#0D1015] dark:text-[#848179]">
            <span>{copy.tapHint}</span>
            {onEnterTimelineFullscreen && (
              <button
                type="button"
                onClick={() => {
                  playKeyClick(soundEnabled);
                  onEnterTimelineFullscreen();
                }}
                className="inline-flex items-center gap-1.5 font-bold uppercase tracking-[0.1em] text-[#008A60] transition-colors hover:text-[#141413] dark:text-[#34F5B5] dark:hover:text-[#F4F1EA] cursor-pointer"
              >
                <span>{copy.continueFullscreen}</span>
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Bottom Detail Sheet for Milestone Inspection */}
      <BottomDetailSheet
        open={Boolean(selectedMilestone)}
        onClose={() => setSelectedMilestone(null)}
        soundEnabled={soundEnabled}
        accent={selectedMilestone?.accent ?? 'emerald'}
        kicker={
          selectedMilestone
            ? `${selectedMilestone.code} · ${selectedMilestone.monthLabel[locale]} · ${selectedMilestone.phaseTag}`
            : undefined
        }
        title={selectedMilestone ? selectedMilestone.milestoneTitle : ''}
        subtitle={selectedMilestone?.personalQuote}
        meta={selectedMilestone?.highlights}
        actions={
          selectedMilestone
            ? [
                ...(onEnterTimelineFullscreen
                  ? [
                      {
                        label: copy.launchTimeline,
                        primary: true,
                        onClick: () => {
                          const id = selectedMilestone.id;
                          setSelectedMilestone(null);
                          onEnterTimelineFullscreen(id);
                        },
                      },
                    ]
                  : []),
                {
                  label: copy.figjamLink,
                  href: FIGMA_TIMELINE_BOARD_URL,
                  external: true,
                },
              ]
            : undefined
        }
      >
        {selectedMilestone && (
          <div className="space-y-5">
            <p className="text-sm leading-relaxed text-[#34332F] dark:text-[#D9D5CA]">
              {selectedMilestone.summary[locale]}
            </p>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className="border border-[#141413]/14 bg-[#F4F1EA] p-4 dark:border-white/12 dark:bg-[#080A0E]">
                <div className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#008A60] dark:text-[#34F5B5]">
                  {copy.swimlanes.tasks}
                </div>
                <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-[#45433E] dark:text-[#B9B5AA]">
                  {selectedMilestone.swimlanes.tasks.map((item) => (
                    <li key={item}>· {item}</li>
                  ))}
                </ul>
              </div>

              <div className="border border-[#141413]/14 bg-[#F4F1EA] p-4 dark:border-white/12 dark:bg-[#080A0E]">
                <div className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#C9561E] dark:text-[#F47C3C]">
                  {copy.swimlanes.steps}
                </div>
                <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-[#45433E] dark:text-[#B9B5AA]">
                  {selectedMilestone.swimlanes.stepsAndStrategies.map((item) => (
                    <li key={item}>· {item}</li>
                  ))}
                </ul>
              </div>

              <div className="border border-[#141413]/14 bg-[#F4F1EA] p-4 dark:border-white/12 dark:bg-[#080A0E]">
                <div className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#008A60] dark:text-[#34F5B5]">
                  {copy.swimlanes.results}
                </div>
                <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-[#45433E] dark:text-[#B9B5AA]">
                  {selectedMilestone.swimlanes.results.map((item) => (
                    <li key={item}>· {item}</li>
                  ))}
                </ul>
              </div>
            </div>

            {selectedMilestone.checklist && (
              <div className="border-t border-[#141413]/12 pt-4 dark:border-white/12">
                <div className="font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#76736B] dark:text-[#848179]">
                  {selectedMilestone.checklist.title}
                </div>
                <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {selectedMilestone.checklist.items.map((item) => (
                    <div
                      key={item.label}
                      className="flex items-center justify-between gap-2 border border-[#141413]/12 bg-[#F4F1EA] px-3 py-2 text-xs dark:border-white/10 dark:bg-[#080A0E]"
                    >
                      <span className="inline-flex items-center gap-2 text-[#141413] dark:text-[#EAE6DD]">
                        <Check className="h-3.5 w-3.5 text-[#008A60] dark:text-[#34F5B5]" strokeWidth={2.2} />
                        <span>{item.label}</span>
                      </span>
                      {item.date && (
                        <span className="font-mono text-[10px] text-[#76736B] tabular-nums dark:text-[#848179]">
                          {item.date}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </BottomDetailSheet>
    </div>
  );
}
