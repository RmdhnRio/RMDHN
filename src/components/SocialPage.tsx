import { useState } from 'react';
import {
  ArrowUpRight,
  AtSign,
  Check,
  Copy,
  Figma,
  FolderGit2,
  Instagram,
  Linkedin,
  Mail,
  Palette,
  RefreshCw,
} from 'lucide-react';
import { Locale, TRANSLATIONS } from '../i18n/translations';
import { SOCIAL_CHANNELS, SOCIAL_LINKS } from '../data/portfolioData';
import { AsciiHoverText } from './AsciiHoverText';
import { ScrollReveal } from './ScrollReveal';
import { playHoverTick, playKeyClick } from '../utils/sound';

interface SocialPageProps {
  locale: Locale;
  soundEnabled: boolean;
  onOpenInquiry: () => void;
}

const CHANNEL_ICON: Record<string, typeof Instagram> = {
  threads: AtSign,
  linkedin: Linkedin,
  dribbble: Palette,
  github: FolderGit2,
  figma: Figma,
  instagram: Instagram,
};

export function SocialPage({ locale, soundEnabled, onOpenInquiry }: SocialPageProps) {
  const t = TRANSLATIONS[locale].social;
  const [copied, setCopied] = useState(false);
  const [embedSeed, setEmbedSeed] = useState(0);

  const handleCopyEmail = async () => {
    playKeyClick(soundEnabled);
    try {
      await navigator.clipboard.writeText(SOCIAL_LINKS.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="space-y-16 lg:space-y-20">
      {/* Hero Banner with Direct Email & Mail Automation CTA */}
      <section className="frosted-panel frosted-panel-interactive rounded-[28px] p-7 sm:p-10 lg:p-12">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-medium text-[#008A60] dark:text-[#34F5B5]">
              {t.eyebrow}
            </p>
            <h1 className="mt-3 font-display text-[clamp(2.1rem,3.8vw,3.3rem)] font-extrabold leading-[1.08] tracking-tight text-[#141413] [text-wrap:balance] dark:text-[#F4F1EA]">
              {t.title}
            </h1>
            <p className="mt-4 max-w-[54ch] text-[15px] leading-relaxed text-[#52504A] [text-wrap:pretty] dark:text-[#B9B5AA]">
              {t.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleCopyEmail}
              className="press-scale subtle-neon-ring inline-flex items-center gap-2 rounded-xl border border-[#141413]/14 bg-[#FAF8F3]/85 px-4 py-3 font-mono text-xs font-semibold text-[#141413] hover:border-[#008A60]/50 dark:border-white/14 dark:bg-[#111419]/85 dark:text-[#F4F1EA] dark:hover:border-[#34F5B5]/50 whitespace-nowrap cursor-pointer"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-[#008A60] dark:text-[#34F5B5]" strokeWidth={2} />
              ) : (
                <Copy className="h-3.5 w-3.5 text-[#52504A] dark:text-[#9A9891]" strokeWidth={1.75} />
              )}
              <span>{copied ? t.emailCopied : t.copyEmail}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                playKeyClick(soundEnabled);
                onOpenInquiry();
              }}
              className="press-scale subtle-neon-ring inline-flex items-center gap-2 rounded-xl bg-[#141413] px-5 py-3 text-xs font-semibold text-[#F4F1EA] hover:bg-[#232321] dark:bg-[#34F5B5] dark:text-[#08090B] dark:hover:bg-[#57F9C4] whitespace-nowrap cursor-pointer"
            >
              <Mail className="h-3.5 w-3.5" strokeWidth={1.75} />
              <AsciiHoverText text={t.startInquiry} />
            </button>
          </div>
        </div>
      </section>

      {/* Main Split: Instagram Iframe Preview (Left 7 cols) + Social Shortcuts (Right 5 cols) */}
      <section className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        {/* Live Instagram Iframe Preview Panel */}
        <ScrollReveal className="lg:col-span-7">
          <div className="frosted-panel frosted-panel-interactive rounded-[26px] p-5 sm:p-7">
            <div className="flex flex-wrap items-start justify-between gap-4 pb-5">
              <div>
                <p className="font-mono text-xs font-medium text-[#C9561E] dark:text-[#F47C3C]">
                  {t.instagramEyebrow}
                </p>
                <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#141413] dark:text-[#F4F1EA]">
                  {t.instagramTitle}
                </h2>
                <p className="mt-2 max-w-[50ch] text-xs leading-relaxed text-[#52504A] dark:text-[#B9B5AA]">
                  {t.instagramNote}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    playHoverTick(soundEnabled);
                    setEmbedSeed((s) => s + 1);
                  }}
                  aria-label={t.reloadEmbed}
                  className="press-scale subtle-neon-ring inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#141413]/14 bg-[#FAF8F3]/80 text-[#52504A] hover:text-[#141413] dark:border-white/14 dark:bg-[#111419]/80 dark:text-[#B9B5AA] dark:hover:text-[#F4F1EA] cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.75} />
                </button>

                <a
                  href={SOCIAL_LINKS.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => playKeyClick(soundEnabled)}
                  className="press-scale subtle-neon-ring inline-flex items-center gap-1.5 rounded-lg bg-[#141413] px-3.5 py-2 text-xs font-semibold text-[#F4F1EA] hover:bg-[#242422] dark:bg-[#F47C3C] dark:text-[#08090B] whitespace-nowrap"
                >
                  <Instagram className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>{t.openInstagram}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                </a>
              </div>
            </div>

            {/* Concentric CRT Frame housing the real Instagram embed */}
            <div className="lcd-grid-bg overflow-hidden rounded-[18px] border border-[#141413]/14 bg-[#ECE7DC]/80 dark:border-white/12 dark:bg-[#0C0F14]">
              <div className="flex items-center justify-between border-b border-[#141413]/10 px-4 py-2 font-mono text-[10px] text-[#76736B] dark:border-white/10 dark:text-[#848179]">
                <span>IFRAME // INSTAGRAM.COM/RAMADHANRIO__/EMBED</span>
                <span className="text-[#008A60] dark:text-[#34F5B5]">LIVE FEED</span>
              </div>

              <div className="relative h-[540px] w-full bg-[#F4F1EA] dark:bg-[#0D1015]">
                <iframe
                  key={embedSeed}
                  src={SOCIAL_LINKS.instagramEmbed}
                  title="Instagram @ramadhanrio__ live preview"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="h-full w-full border-0"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#141413]/10 px-4 py-2.5 text-[11px] text-[#52504A] dark:border-white/10 dark:text-[#9A9891]">
                <span>{t.embedFallbackHint}</span>
                <a
                  href={SOCIAL_LINKS.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono font-semibold text-[#008A60] underline-offset-4 hover:underline dark:text-[#34F5B5]"
                >
                  instagram.com/ramadhanrio__
                </a>
              </div>
            </div>
          </div>
        </ScrollReveal>

        {/* Right Column: Prominent Social Media Shortcut Buttons (Threads, LinkedIn, Dribbble + GitHub, Figma, Instagram) */}
        <ScrollReveal className="lg:col-span-5" delayMs={90}>
          <div className="space-y-4">
            <div className="px-1">
              <p className="font-mono text-xs font-medium text-[#008A60] dark:text-[#34F5B5]">
                {t.shortcutsEyebrow}
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#141413] dark:text-[#F4F1EA]">
                {t.shortcutsTitle}
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-3.5">
              {SOCIAL_CHANNELS.map((channel) => {
                const Icon = CHANNEL_ICON[channel.id] ?? ArrowUpRight;
                const isAmber = channel.accent === 'amber';
                return (
                  <a
                    key={channel.id}
                    href={channel.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => playHoverTick(soundEnabled)}
                    className={`frosted-panel frosted-panel-interactive press-scale group flex items-start justify-between gap-4 rounded-[20px] p-5 ${
                      isAmber ? 'frosted-amber-hover' : ''
                    }`}
                  >
                    <div className="flex items-start gap-3.5">
                      <span
                        className={`mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                          isAmber
                            ? 'border-[#C9561E]/25 bg-[#C9561E]/10 text-[#C9561E] dark:border-[#F47C3C]/30 dark:bg-[#F47C3C]/12 dark:text-[#F47C3C]'
                            : 'border-[#008A60]/25 bg-[#008A60]/10 text-[#008A60] dark:border-[#34F5B5]/30 dark:bg-[#34F5B5]/12 dark:text-[#34F5B5]'
                        }`}
                      >
                        <Icon className="h-4 w-4" strokeWidth={1.75} />
                      </span>

                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-display text-base font-bold text-[#141413] dark:text-[#F4F1EA]">
                            <AsciiHoverText text={channel.name} />
                          </h3>
                          <span className="font-mono text-[11px] text-[#76736B] dark:text-[#848179]">
                            {channel.handle}
                          </span>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-[#52504A] dark:text-[#B9B5AA]">
                          {channel.description[locale]}
                        </p>
                      </div>
                    </div>

                    <span className="mt-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#141413]/10 text-[#52504A] transition-colors group-hover:border-[#008A60]/40 group-hover:text-[#008A60] dark:border-white/10 dark:text-[#9A9891] dark:group-hover:border-[#34F5B5]/40 dark:group-hover:text-[#34F5B5]">
                      <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
                    </span>
                  </a>
                );
              })}
            </div>
          </div>
        </ScrollReveal>
      </section>
    </div>
  );
}
