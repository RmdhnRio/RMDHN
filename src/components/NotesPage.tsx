import { useState } from 'react';
import { ArrowUpRight, Check, ExternalLink, Maximize2 } from 'lucide-react';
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
    figjamLink: string;
    tapHint: string;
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
    timelineTitle: '15-Month Milestone Log',
    launchTimeline: 'Fullscreen Timeline',
    figjamLink: 'FigJam Board',
    tapHint: 'Click any month for full log.',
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
    timelineTitle: 'Log 15 Bulan Milestone',
    launchTimeline: 'Timeline Layar Penuh',
    figjamLink: 'Papan FigJam',
    tapHint: 'Klik bulan untuk melihat detail.',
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
    timelineTitle: '15ヶ月マイルストーン',
    launchTimeline: '全画面タイムライン',
    figjamLink: 'FigJamボード',
    tapHint: '月をクリックして詳細を表示。',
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

      {/* 03 · Japanese 0 → N3 FigJam Milestone Grid (Minimal Cards -> Bottom Sheet Detail) */}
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

          <div className="flex flex-wrap items-center gap-2">
            <a
              href={FIGMA_TIMELINE_BOARD_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => playHoverTick(soundEnabled)}
              className="press-scale subtle-neon-ring inline-flex items-center gap-1.5 border border-[#141413]/22 px-3.5 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[#141413] transition-colors hover:border-[#141413] hover:bg-[#141413] hover:text-[#F4F1EA] dark:border-white/22 dark:text-[#F4F1EA] dark:hover:border-[#F4F1EA] dark:hover:bg-[#F4F1EA] dark:hover:text-[#08090B]"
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
                className="press-scale subtle-neon-ring hero-skew-btn inline-flex items-center gap-1.5 border border-[#141413] bg-[#141413] px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[#F4F1EA] transition-colors hover:border-[#008A60] hover:bg-[#008A60] dark:border-[#34F5B5] dark:bg-[#34F5B5] dark:text-[#08090B] dark:hover:border-[#F4F1EA] dark:hover:bg-[#F4F1EA] cursor-pointer"
              >
                <Maximize2 className="h-3.5 w-3.5" strokeWidth={2} />
                <span>{copy.launchTimeline}</span>
              </button>
            )}
          </div>
        </ScrollReveal>

        <p className="font-mono text-[11px] text-[#76736B] dark:text-[#848179]">
          {JAPANESE_ROADMAP_STATS.trajectory} · {copy.tapHint}
        </p>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7">
          {JAPANESE_TIMELINE_MILESTONES.map((ms) => {
            const active = selectedMilestone?.id === ms.id;
            return (
              <button
                key={ms.id}
                type="button"
                onClick={() => setSelectedMilestone(ms)}
                onMouseEnter={() => playHoverTick(soundEnabled)}
                className={`press-scale group flex flex-col justify-between border bg-[#FAF8F3] p-6 text-left transition-colors hover:border-[#141413] dark:bg-[#0B0E13] dark:hover:border-[#34F5B5] cursor-pointer ${
                  active
                    ? 'border-[#008A60] ring-1 ring-[#008A60] dark:border-[#34F5B5] dark:ring-[#34F5B5]'
                    : 'border-[#141413]/16 dark:border-white/14'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                    <span
                      className={`font-bold uppercase tracking-[0.1em] ${
                        ms.isMajorCheckpoint
                          ? 'text-[#C9561E] dark:text-[#F47C3C]'
                          : 'text-[#008A60] dark:text-[#34F5B5]'
                      }`}
                    >
                      {ms.code} · {ms.monthLabel[locale]}
                    </span>
                    <ArrowUpRight
                      className="h-4 w-4 shrink-0 text-[#76736B] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#141413] dark:text-[#848179] dark:group-hover:text-[#F4F1EA]"
                      strokeWidth={1.9}
                    />
                  </div>

                  <h3 className="mt-3.5 font-display text-base font-extrabold uppercase leading-snug tracking-[-0.015em] text-[#141413] dark:text-[#F4F1EA]">
                    {ms.milestoneTitle}
                  </h3>
                </div>

                <div className="mt-6 border-t border-[#141413]/10 pt-3.5 font-mono text-[10.5px] text-[#76736B] truncate dark:border-white/10 dark:text-[#848179]">
                  {ms.highlights.join(' · ')}
                </div>
              </button>
            );
          })}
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
