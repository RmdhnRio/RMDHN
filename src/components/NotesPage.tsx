import { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, CheckCircle2, Search, X } from 'lucide-react';
import { Locale, TRANSLATIONS } from '../i18n/translations';
import { LEARNING_NOTES, LearningNote, STUDY_TRACKERS } from '../data/portfolioData';
import { AsciiHoverText } from './AsciiHoverText';
import { ScrollReveal } from './ScrollReveal';
import { playHoverTick, playKeyClick } from '../utils/sound';

interface NotesPageProps {
  locale: Locale;
  soundEnabled: boolean;
}

const TOPICS: Array<'all' | LearningNote['topic']> = [
  'all',
  'Go & Microservices',
  '.NET & Architecture',
  'Japanese & Career',
  'Creative 3D & UI',
];

export function NotesPage({ locale, soundEnabled }: NotesPageProps) {
  const t = TRANSLATIONS[locale].notes;
  const [selectedTopic, setSelectedTopic] = useState<'all' | LearningNote['topic']>('all');
  const [query, setQuery] = useState('');
  const [activeNote, setActiveNote] = useState<LearningNote | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const filteredNotes = useMemo(() => {
    const q = query.trim().toLowerCase();
    return LEARNING_NOTES.filter((note) => {
      const topicMatch = selectedTopic === 'all' || note.topic === selectedTopic;
      if (!topicMatch) return false;
      if (!q) return true;
      return (
        note.title[locale].toLowerCase().includes(q) ||
        note.excerpt[locale].toLowerCase().includes(q) ||
        note.topic.toLowerCase().includes(q) ||
        note.code.toLowerCase().includes(q)
      );
    });
  }, [locale, query, selectedTopic]);

  // Escape-key dismissal & focus restoration for the Note Reader modal
  useEffect(() => {
    if (!activeNote) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveNote(null);
        triggerRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeNote]);

  return (
    <div className="space-y-16 lg:space-y-20">
      {/* Page Hero */}
      <section className="frosted-panel frosted-panel-interactive rounded-[28px] p-7 sm:p-10 lg:p-12">
        <p className="font-mono text-xs font-medium text-[#008A60] dark:text-[#34F5B5]">
          {t.eyebrow}
        </p>
        <h1 className="mt-3 font-display text-[clamp(2.1rem,3.8vw,3.3rem)] font-extrabold leading-[1.08] tracking-tight text-[#141413] [text-wrap:balance] dark:text-[#F4F1EA]">
          {t.title}
        </h1>
        <p className="mt-4 max-w-[58ch] text-[15px] leading-relaxed text-[#52504A] [text-wrap:pretty] dark:text-[#B9B5AA]">
          {t.subtitle}
        </p>
      </section>

      {/* Active Study Sprint Progress Trackers */}
      <section className="space-y-6">
        <ScrollReveal>
          <p className="font-mono text-xs font-medium text-[#C9561E] dark:text-[#F47C3C]">
            {t.trackerEyebrow}
          </p>
          <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#141413] dark:text-[#F4F1EA]">
            {t.trackerTitle}
          </h2>
        </ScrollReveal>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STUDY_TRACKERS.map((tracker, idx) => {
            const isAmber = tracker.accent === 'amber';
            return (
              <ScrollReveal key={tracker.id} delayMs={idx * 60}>
                <div
                  className={`frosted-panel frosted-panel-interactive flex h-full flex-col justify-between rounded-[22px] p-5 ${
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
                      <span className="font-semibold tabular-nums text-[#141413] dark:text-[#F4F1EA]">
                        {tracker.progress}%
                      </span>
                    </div>

                    <h3 className="mt-3 font-display text-base font-bold leading-snug text-[#141413] dark:text-[#F4F1EA]">
                      {tracker.title[locale]}
                    </h3>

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
              </ScrollReveal>
            );
          })}
        </div>
      </section>

      {/* Notion-Style Filterable Knowledge Base Table */}
      <section className="space-y-6">
        <ScrollReveal>
          <div className="frosted-panel rounded-[26px] p-5 sm:p-7">
            {/* Search + Topic Filter Bar */}
            <div className="flex flex-col justify-between gap-4 border-b border-[#141413]/10 pb-5 lg:flex-row lg:items-center dark:border-white/10">
              <div className="relative w-full lg:max-w-sm">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#76736B] dark:text-[#848179]"
                  strokeWidth={1.75}
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t.searchPlaceholder}
                  aria-label={t.searchPlaceholder}
                  className="subtle-neon-ring w-full rounded-xl border border-[#141413]/14 bg-[#FAF8F3]/85 py-2.5 pl-10 pr-4 text-base text-[#141413] placeholder:text-[#8E8A80] sm:text-sm dark:border-white/12 dark:bg-[#0D1015]/90 dark:text-[#F4F1EA] dark:placeholder:text-[#666A73]"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {TOPICS.map((topic) => {
                  const active = selectedTopic === topic;
                  return (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => {
                        playHoverTick(soundEnabled);
                        setSelectedTopic(topic);
                      }}
                      className={`press-scale rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-[#141413] text-[#F4F1EA] dark:bg-[#34F5B5] dark:text-[#08090B]'
                          : 'border border-[#141413]/12 text-[#52504A] hover:text-[#141413] dark:border-white/12 dark:text-[#9A9891] dark:hover:text-[#F4F1EA]'
                      }`}
                    >
                      {topic === 'all' ? t.allTopics : topic}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Clean Database Rows */}
            {filteredNotes.length === 0 ? (
              <div className="py-12 text-center text-sm text-[#76736B] dark:text-[#848179]">
                {t.emptySearch}
              </div>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[680px] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-[#141413]/10 font-mono text-[11px] uppercase tracking-[0.08em] text-[#76736B] dark:border-white/10 dark:text-[#848179]">
                      <th className="py-3 pr-4 font-medium">{t.tableColumns.note}</th>
                      <th className="py-3 px-3 font-medium">{t.tableColumns.topic}</th>
                      <th className="py-3 px-3 font-medium">{t.tableColumns.status}</th>
                      <th className="py-3 px-3 font-medium">{t.tableColumns.updated}</th>
                      <th className="py-3 pl-3 text-right font-medium">{t.tableColumns.read}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#141413]/8 dark:divide-white/8">
                    {filteredNotes.map((note) => (
                      <tr
                        key={note.id}
                        className="group transition-colors hover:bg-[#141413]/[0.025] dark:hover:bg-white/[0.03]"
                      >
                        <td className="py-4 pr-4">
                          <div className="flex items-start gap-3">
                            <span className="mt-0.5 font-mono text-[11px] font-semibold text-[#008A60] tabular-nums dark:text-[#34F5B5]">
                              {note.code}
                            </span>
                            <div>
                              <div className="font-display text-[15px] font-bold text-[#141413] dark:text-[#F4F1EA]">
                                {note.title[locale]}
                              </div>
                              <p className="mt-1 max-w-[54ch] text-xs leading-relaxed text-[#52504A] dark:text-[#9A9891]">
                                {note.excerpt[locale]}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="py-4 px-3 align-top font-mono text-xs text-[#52504A] whitespace-nowrap dark:text-[#B9B5AA]">
                          {note.topic}
                        </td>

                        <td className="py-4 px-3 align-top whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1.5 font-mono text-xs font-medium ${
                              note.status === 'published'
                                ? 'text-[#008A60] dark:text-[#34F5B5]'
                                : note.status === 'inProgress'
                                ? 'text-[#C9561E] dark:text-[#F47C3C]'
                                : 'text-[#52504A] dark:text-[#B9B5AA]'
                            }`}
                          >
                            <span className="h-1.5 w-1.5 rounded-full bg-current" />
                            <span>{t.statusLabels[note.status]}</span>
                          </span>
                        </td>

                        <td className="py-4 px-3 align-top font-mono text-xs text-[#76736B] tabular-nums whitespace-nowrap dark:text-[#848179]">
                          {note.updated}
                        </td>

                        <td className="py-4 pl-3 text-right align-top whitespace-nowrap">
                          <button
                            type="button"
                            onClick={(e) => {
                              playKeyClick(soundEnabled);
                              triggerRef.current = e.currentTarget;
                              setActiveNote(note);
                            }}
                            className="press-scale subtle-neon-ring inline-flex items-center gap-1.5 rounded-lg border border-[#141413]/14 px-3 py-1.5 font-mono text-xs font-semibold text-[#141413] hover:border-[#008A60] hover:text-[#008A60] dark:border-white/14 dark:text-[#F4F1EA] dark:hover:border-[#34F5B5] dark:hover:text-[#34F5B5] cursor-pointer"
                          >
                            <BookOpen className="h-3.5 w-3.5" strokeWidth={1.75} />
                            <AsciiHoverText text={t.readNote} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </ScrollReveal>
      </section>

      {/* Escape-Dismissible Note Reader Modal */}
      {activeNote && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="note-reader-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#08090B]/65 p-4 backdrop-blur-md sm:p-6"
          onClick={() => {
            setActiveNote(null);
            triggerRef.current?.focus();
          }}
        >
          <div
            data-lenis-prevent
            onClick={(e) => e.stopPropagation()}
            className="frosted-panel max-h-[85dvh] w-full max-w-2xl overflow-y-auto overscroll-contain rounded-[26px] bg-[#F4F1EA]/96 p-6 sm:p-8 dark:bg-[#0E1116]/96"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#141413]/10 pb-4 dark:border-white/10">
              <div>
                <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-[#008A60] dark:text-[#34F5B5]">
                  <span>{activeNote.code}</span>
                  <span>·</span>
                  <span>{activeNote.topic}</span>
                  <span>·</span>
                  <span className="tabular-nums text-[#76736B] dark:text-[#848179]">
                    {activeNote.updated} · {activeNote.readTime}
                  </span>
                </div>
                <h3
                  id="note-reader-title"
                  className="mt-2 font-display text-2xl font-bold leading-snug text-[#141413] dark:text-[#F4F1EA]"
                >
                  {activeNote.title[locale]}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => {
                  playHoverTick(soundEnabled);
                  setActiveNote(null);
                  triggerRef.current?.focus();
                }}
                aria-label={t.closeNote}
                className="press-scale subtle-neon-ring inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#141413]/14 text-[#52504A] hover:text-[#141413] dark:border-white/14 dark:text-[#9A9891] dark:hover:text-[#F4F1EA] cursor-pointer"
              >
                <X className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>

            <div className="mt-5 space-y-6">
              <p className="text-[15px] leading-relaxed text-[#141413] dark:text-[#E5E1D8]">
                {activeNote.body[locale]}
              </p>

              <div className="rounded-[18px] border border-[#141413]/10 bg-[#ECE7DC]/70 p-5 dark:border-white/10 dark:bg-[#141820]/80">
                <h4 className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-[#C9561E] dark:text-[#F47C3C]">
                  {t.keyTakeaways}
                </h4>
                <ul className="mt-3 space-y-2.5">
                  {activeNote.takeaways[locale].map((point) => (
                    <li key={point} className="flex items-start gap-2.5 text-sm leading-relaxed text-[#52504A] dark:text-[#B9B5AA]">
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#008A60] dark:text-[#34F5B5]"
                        strokeWidth={1.75}
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
