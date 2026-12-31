import { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, Check, Copy, Mail, Send, X } from 'lucide-react';
import { Locale, TRANSLATIONS } from '../i18n/translations';
import { buildProjectInquiryEmail, SOCIAL_LINKS } from '../data/portfolioData';
import { AsciiHoverText } from './AsciiHoverText';
import { playHoverTick, playKeyClick } from '../utils/sound';

interface StartProjectModalProps {
  isOpen: boolean;
  locale: Locale;
  soundEnabled: boolean;
  onClose: () => void;
}

export function StartProjectModal({
  isOpen,
  locale,
  soundEnabled,
  onClose,
}: StartProjectModalProps) {
  const t = TRANSLATIONS[locale].inquiry;

  const [focusIdx, setFocusIdx] = useState(0);
  const [timelineIdx, setTimelineIdx] = useState(0);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [outline, setOutline] = useState('');
  const [copied, setCopied] = useState(false);

  const selectedFocus = t.focusOptions[focusIdx] ?? t.focusOptions[0];
  const selectedTimeline = t.timelineOptions[timelineIdx] ?? t.timelineOptions[0];

  const formatted = useMemo(
    () =>
      buildProjectInquiryEmail({
        locale,
        focus: selectedFocus,
        name,
        email,
        timeline: selectedTimeline,
        outline,
      }),
    [locale, selectedFocus, name, email, selectedTimeline, outline]
  );

  // Escape dismissal
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleCopy = async () => {
    playKeyClick(soundEnabled);
    try {
      await navigator.clipboard.writeText(
        `To: ${formatted.to}\nSubject: ${formatted.subject}\n\n${formatted.body}`
      );
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="start-project-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#08090B]/76 p-4 backdrop-blur-sm sm:p-6"
      onClick={onClose}
    >
      <div
        data-lenis-prevent
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90dvh] w-full max-w-4xl overflow-y-auto overscroll-contain rounded-none border border-[#141413]/25 bg-[#F4F1EA] p-7 sm:p-9 dark:border-white/22 dark:bg-[#0B0D12]"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-5 border-b border-[#141413]/20 pb-6 dark:border-white/18">
          <div>
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#008A60] dark:text-[#34F5B5]">
              <Mail className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>
                {t.targetLabel}: {SOCIAL_LINKS.email}
              </span>
            </div>
            <h2
              id="start-project-title"
              className="mt-2.5 font-display text-2xl font-extrabold uppercase tracking-tight text-[#141413] dark:text-[#F4F1EA]"
            >
              {t.modalTitle}
            </h2>
            <p className="mt-1.5 max-w-[46ch] text-xs leading-relaxed text-[#52504A] dark:text-[#B9B5AA]">
              {t.modalSubtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              playHoverTick(soundEnabled);
              onClose();
            }}
            aria-label={t.closeModal}
            className="press-scale subtle-neon-ring inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-none border border-[#141413]/22 text-[#141413] transition-colors hover:bg-[#141413] hover:text-[#F4F1EA] dark:border-white/22 dark:text-[#F4F1EA] dark:hover:bg-[#F4F1EA] dark:hover:text-[#08090B] cursor-pointer"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>

        {/* Two-Column Builder + Live Automated Email Preview */}
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left Form Controls */}
          <div className="space-y-7 lg:col-span-6">
            <div>
              <label className="block font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#52504A] dark:text-[#B9B5AA]">
                {t.focusLabel}
              </label>
              <div className="mt-3 flex flex-wrap gap-2.5">
                {t.focusOptions.map((opt, idx) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      playHoverTick(soundEnabled);
                      setFocusIdx(idx);
                    }}
                    className={`press-scale rounded-none border px-3.5 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] transition-colors cursor-pointer ${
                      focusIdx === idx
                        ? 'border-[#141413] bg-[#141413] text-[#F4F1EA] dark:border-[#34F5B5] dark:bg-[#34F5B5] dark:text-[#08090B]'
                        : 'border-[#141413]/20 text-[#52504A] hover:border-[#141413] hover:text-[#141413] dark:border-white/18 dark:text-[#9A9891] dark:hover:border-white dark:hover:text-[#F4F1EA]'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#52504A] dark:text-[#B9B5AA]">
                {t.timelineLabel}
              </label>
              <div className="mt-3 flex flex-wrap gap-2.5">
                {t.timelineOptions.map((opt, idx) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      playHoverTick(soundEnabled);
                      setTimelineIdx(idx);
                    }}
                    className={`press-scale rounded-none border px-3.5 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] transition-colors cursor-pointer ${
                      timelineIdx === idx
                        ? 'border-[#C9561E] bg-[#C9561E] text-[#F4F1EA] dark:border-[#F47C3C] dark:bg-[#F47C3C] dark:text-[#08090B]'
                        : 'border-[#141413]/20 text-[#52504A] hover:border-[#141413] hover:text-[#141413] dark:border-white/18 dark:text-[#9A9891] dark:hover:border-white dark:hover:text-[#F4F1EA]'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="modal-inquiry-name"
                  className="block font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#52504A] dark:text-[#B9B5AA]"
                >
                  {t.nameLabel}
                </label>
                <input
                  id="modal-inquiry-name"
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t.namePlaceholder}
                  className="subtle-neon-ring mt-2.5 w-full rounded-none border border-[#141413]/24 bg-[#FAF8F3] px-4 py-3 text-base text-[#141413] placeholder:text-[#8E8A80] sm:text-sm dark:border-white/20 dark:bg-[#08090B] dark:text-[#F4F1EA] dark:placeholder:text-[#666A73]"
                />
              </div>

              <div>
                <label
                  htmlFor="modal-inquiry-email"
                  className="block font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#52504A] dark:text-[#B9B5AA]"
                >
                  {t.emailLabel}
                </label>
                <input
                  id="modal-inquiry-email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.emailPlaceholder}
                  className="subtle-neon-ring mt-2.5 w-full rounded-none border border-[#141413]/24 bg-[#FAF8F3] px-4 py-3 text-base text-[#141413] placeholder:text-[#8E8A80] sm:text-sm dark:border-white/20 dark:bg-[#08090B] dark:text-[#F4F1EA] dark:placeholder:text-[#666A73]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="modal-inquiry-outline"
                className="block font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#52504A] dark:text-[#B9B5AA]"
              >
                {t.outlineLabel}
              </label>
              <textarea
                id="modal-inquiry-outline"
                rows={4}
                value={outline}
                onChange={(e) => setOutline(e.target.value)}
                placeholder={t.outlinePlaceholder}
                className="subtle-neon-ring mt-2.5 w-full resize-none rounded-none border border-[#141413]/24 bg-[#FAF8F3] px-4 py-3 text-base text-[#141413] placeholder:text-[#8E8A80] sm:text-sm dark:border-white/20 dark:bg-[#08090B] dark:text-[#F4F1EA] dark:placeholder:text-[#666A73]"
              />
            </div>
          </div>

          {/* Right Automated Email Preview */}
          <div className="flex flex-col justify-between rounded-none border border-[#141413]/22 bg-[#ECE7DC] p-5 sm:p-6 dark:border-white/18 dark:bg-[#08090B] lg:col-span-6">
            <div>
              <div className="flex items-center justify-between border-b border-[#141413]/18 pb-3 font-mono text-[10px] uppercase tracking-[0.14em] text-[#76736B] dark:border-white/15 dark:text-[#848179]">
                <span>{t.previewLabel}</span>
                <span className="text-[#008A60] dark:text-[#34F5B5]">AUTO-FORMAT</span>
              </div>

              <div className="mt-4 space-y-2 border-b border-[#141413]/18 pb-4 font-mono text-[11px] dark:border-white/15">
                <div className="truncate text-[#52504A] dark:text-[#9A9891]">
                  <span className="font-semibold text-[#141413] dark:text-[#F4F1EA]">To:</span>{' '}
                  {formatted.to}
                </div>
                <div className="break-words text-[#52504A] dark:text-[#9A9891]">
                  <span className="font-semibold text-[#141413] dark:text-[#F4F1EA]">Subject:</span>{' '}
                  {formatted.subject}
                </div>
              </div>

              <pre className="mt-4 max-h-[210px] overflow-y-auto whitespace-pre-wrap break-words font-mono text-[11px] leading-relaxed text-[#141413] dark:text-[#D9D5CA]">
                {formatted.body}
              </pre>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[#141413]/18 pt-5 dark:border-white/15">
              <a
                href={formatted.mailtoHref}
                onClick={() => playKeyClick(soundEnabled)}
                className="press-scale subtle-neon-ring inline-flex flex-1 items-center justify-center gap-2 rounded-none border border-[#141413] bg-[#141413] px-4 py-3 font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[#F4F1EA] transition-colors hover:bg-[#008A60] hover:border-[#008A60] dark:border-[#34F5B5] dark:bg-[#34F5B5] dark:text-[#08090B] dark:hover:bg-[#F4F1EA] dark:hover:border-[#F4F1EA] whitespace-nowrap"
              >
                <Send className="h-3.5 w-3.5" strokeWidth={1.75} />
                <AsciiHoverText text={t.launchMailApp} />
              </a>

              <a
                href={formatted.gmailHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => playKeyClick(soundEnabled)}
                className="press-scale subtle-neon-ring inline-flex items-center justify-center gap-1.5 rounded-none border border-[#C9561E] bg-[#C9561E]/10 px-4 py-3 font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[#C9561E] transition-colors hover:bg-[#C9561E] hover:text-[#F4F1EA] dark:border-[#F47C3C] dark:bg-[#F47C3C]/12 dark:text-[#F47C3C] dark:hover:bg-[#F47C3C] dark:hover:text-[#08090B] whitespace-nowrap"
              >
                <span>{t.openGmail}</span>
                <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
              </a>

              <button
                type="button"
                onClick={handleCopy}
                className="press-scale subtle-neon-ring inline-flex items-center justify-center gap-1.5 rounded-none border border-[#141413]/24 bg-[#FAF8F3] px-3.5 py-2.5 font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[#141413] transition-colors hover:bg-[#141413] hover:text-[#F4F1EA] dark:border-white/22 dark:bg-[#11141B] dark:text-[#F4F1EA] dark:hover:bg-[#F4F1EA] dark:hover:text-[#08090B] whitespace-nowrap cursor-pointer"
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-[#008A60] dark:text-[#34F5B5]" strokeWidth={2} />
                ) : (
                  <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
                )}
                <span>{copied ? t.copiedLabel : t.copyFormatted}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
