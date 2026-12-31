import { ReactNode, useEffect, useRef } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import { playSheetClose, playSheetOpen } from '../utils/sound';

export interface BottomDetailAction {
  label: string;
  href?: string;
  onClick?: () => void;
  primary?: boolean;
  external?: boolean;
}

export interface BottomDetailSheetProps {
  open: boolean;
  onClose: () => void;
  soundEnabled: boolean;
  kicker?: string;
  title: string;
  subtitle?: string;
  meta?: string[];
  accent?: 'emerald' | 'amber';
  actions?: BottomDetailAction[];
  children?: ReactNode;
}

/**
 * Full-width bottom-anchored detail dialog.
 * Constrained to the lower viewport with a translucent non-blurring upper scrim
 * so the primary cards/grid above stay visible rather than being covered.
 */
export function BottomDetailSheet({
  open,
  onClose,
  soundEnabled,
  kicker,
  title,
  subtitle,
  meta,
  accent = 'emerald',
  actions,
  children,
}: BottomDetailSheetProps) {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (open && !wasOpenRef.current) {
      playSheetOpen(soundEnabled);
    } else if (!open && wasOpenRef.current) {
      playSheetClose(soundEnabled);
    }
    wasOpenRef.current = open;
  }, [open, soundEnabled]);

  useEffect(() => {
    if (!open) return;

    const prevFocused = document.activeElement as HTMLElement | null;
    const raf = window.requestAnimationFrame(() => {
      closeBtnRef.current?.focus({ preventScroll: true });
    });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('keydown', onKeyDown);
      prevFocused?.focus?.({ preventScroll: true });
    };
  }, [open, onClose]);

  if (!open) return null;

  const isAmber = accent === 'amber';

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bottom-detail-sheet-title"
    >
      {/* Subtle non-blocking top scrim so the main cards above remain visible */}
      <button
        type="button"
        aria-label="Close detail sheet"
        onClick={onClose}
        className="sheet-scrim-enter flex-1 w-full bg-[#141413]/18 dark:bg-[#050608]/42 cursor-default"
      />

      {/* Full-width bottom drawer with diagonal corner notch */}
      <div
        data-lenis-prevent
        className="sheet-drawer-enter relative w-full max-h-[60dvh] sm:max-h-[62dvh] overflow-hidden border-t border-[#141413]/24 bg-[#FAF8F3] text-[#141413] shadow-[0_-24px_64px_-20px_rgba(0,0,0,0.28)] dark:border-white/20 dark:bg-[#0B0E12] dark:text-[#F4F1EA] dark:shadow-[0_-28px_72px_-18px_rgba(0,0,0,0.75)]"
      >
        {/* Top Accent Track + Diagonal Notch Geometry */}
        <div
          aria-hidden="true"
          className={`h-[3px] w-full ${
            isAmber
              ? 'bg-[#C9561E] dark:bg-[#F47C3C]'
              : 'bg-[#008A60] dark:bg-[#34F5B5]'
          }`}
        />
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute left-0 top-[3px] h-3.5 w-3.5 ${
            isAmber
              ? 'bg-[#C9561E] dark:bg-[#F47C3C]'
              : 'bg-[#008A60] dark:bg-[#34F5B5]'
          }`}
          style={{ clipPath: 'polygon(0 0, 100% 0, 0 100%)' }}
        />

        <div className="mx-auto flex max-h-[calc(60dvh-3px)] sm:max-h-[calc(62dvh-3px)] max-w-[1320px] flex-col">
          {/* Sticky Compact Header */}
          <div className="flex items-start justify-between gap-4 border-b border-[#141413]/14 px-5 py-4 sm:px-8 sm:py-5 dark:border-white/12">
            <div className="min-w-0 space-y-1">
              {kicker && (
                <div
                  className={`font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] ${
                    isAmber
                      ? 'text-[#C9561E] dark:text-[#F47C3C]'
                      : 'text-[#008A60] dark:text-[#34F5B5]'
                  }`}
                >
                  {kicker}
                </div>
              )}

              <h2
                id="bottom-detail-sheet-title"
                className="font-display text-xl font-extrabold uppercase leading-tight tracking-[-0.02em] text-[#141413] sm:text-2xl dark:text-[#F4F1EA]"
              >
                {title}
              </h2>

              {subtitle && (
                <p className="text-xs sm:text-sm text-[#52504A] dark:text-[#A8A49B]">
                  {subtitle}
                </p>
              )}

              {meta && meta.length > 0 && (
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 pt-1 font-mono text-[10.5px] text-[#76736B] tabular-nums dark:text-[#848179]">
                  {meta.map((item, idx) => (
                    <span key={`${item}-${idx}`} className="inline-flex items-center gap-2.5">
                      {idx > 0 && <span aria-hidden="true" className="opacity-45">·</span>}
                      <span>{item}</span>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              aria-label="Close detail sheet"
              className="press-scale subtle-neon-ring inline-flex h-9 w-9 shrink-0 items-center justify-center border border-[#141413]/20 text-[#141413] transition-[background-color,color,border-color] duration-150 hover:border-[#141413] hover:bg-[#141413] hover:text-[#F4F1EA] dark:border-white/20 dark:text-[#F4F1EA] dark:hover:border-[#F4F1EA] dark:hover:bg-[#F4F1EA] dark:hover:text-[#08090B] cursor-pointer"
            >
              <X className="h-4 w-4" strokeWidth={2} />
            </button>
          </div>

          {/* Scrollable Body */}
          <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-8 sm:py-6">
            {children}
          </div>

          {/* Footer Action Bar */}
          {actions && actions.length > 0 && (
            <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[#141413]/14 bg-[#F4F1EA]/85 px-5 py-3.5 sm:px-8 dark:border-white/12 dark:bg-[#080A0E]/90">
              {actions.map((action) => {
                const baseClass = action.primary
                  ? isAmber
                    ? 'border-[#C9561E] bg-[#C9561E] text-[#F4F1EA] hover:border-[#141413] hover:bg-[#141413] dark:border-[#F47C3C] dark:bg-[#F47C3C] dark:text-[#08090B] dark:hover:border-[#F4F1EA] dark:hover:bg-[#F4F1EA]'
                    : 'border-[#141413] bg-[#141413] text-[#F4F1EA] hover:border-[#008A60] hover:bg-[#008A60] dark:border-[#34F5B5] dark:bg-[#34F5B5] dark:text-[#08090B] dark:hover:border-[#F4F1EA] dark:hover:bg-[#F4F1EA]'
                  : 'border-[#141413]/22 bg-transparent text-[#141413] hover:border-[#141413] hover:bg-[#141413] hover:text-[#F4F1EA] dark:border-white/22 dark:text-[#F4F1EA] dark:hover:border-[#F4F1EA] dark:hover:bg-[#F4F1EA] dark:hover:text-[#08090B]';

                if (action.href) {
                  return (
                    <a
                      key={action.label}
                      href={action.href}
                      target={action.external === false ? undefined : '_blank'}
                      rel={action.external === false ? undefined : 'noopener noreferrer'}
                      onClick={action.onClick}
                      className={`press-scale subtle-neon-ring inline-flex items-center gap-2 border px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.08em] transition-[background-color,color,border-color] duration-150 whitespace-nowrap ${baseClass}`}
                    >
                      <span>{action.label}</span>
                      {action.external !== false && (
                        <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2} />
                      )}
                    </a>
                  );
                }

                return (
                  <button
                    key={action.label}
                    type="button"
                    onClick={action.onClick}
                    className={`press-scale subtle-neon-ring inline-flex items-center gap-2 border px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.08em] transition-[background-color,color,border-color] duration-150 whitespace-nowrap cursor-pointer ${baseClass}`}
                  >
                    <span>{action.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
