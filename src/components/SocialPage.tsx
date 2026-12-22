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
import { NEGATIVE_SPACE_GLYPHS, TechnicalLeaderCallout } from './NegativeSpaceGlyphs';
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
    <div className="space-y-20 lg:space-y-28">
      {/* V2 Editorial Bold-Square Hero */}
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
                label="DISPATCH // 06 CHANNELS"
                sublabel="VERIFIED IDENTITIES"
                className="hidden sm:inline-flex text-[#76736B] dark:text-[#848179]"
              />
            </div>

            <h1
              data-cursor="large"
              className="mt-5 font-display text-[clamp(2.35rem,4.5vw,4rem)] font-extrabold uppercase leading-[0.98] tracking-[-0.035em] text-[#141413] [text-wrap:balance] dark:text-[#F4F1EA]"
            >
              {t.title}
            </h1>

            <p className="mt-6 max-w-[56ch] text-[15px] leading-relaxed text-[#52504A] [text-wrap:pretty] dark:text-[#B9B5AA]">
              {t.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleCopyEmail}
              className="press-scale subtle-neon-ring inline-flex items-center gap-2 border border-[#141413]/25 bg-transparent px-4 py-3 font-mono text-xs font-bold uppercase tracking-[0.08em] text-[#141413] transition-[background-color,color,border-color] duration-150 hover:border-[#141413] hover:bg-[#141413] hover:text-[#F4F1EA] dark:border-white/22 dark:text-[#F4F1EA] dark:hover:border-[#F4F1EA] dark:hover:bg-[#F4F1EA] dark:hover:text-[#08090B] whitespace-nowrap cursor-pointer"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-[#008A60] dark:text-[#34F5B5]" strokeWidth={2} />
              ) : (
                <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
              )}
              <span>{copied ? t.emailCopied : t.copyEmail}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                playKeyClick(soundEnabled);
                onOpenInquiry();
              }}
              className="press-scale subtle-neon-ring inline-flex items-center gap-2 border border-[#141413] bg-[#141413] px-5 py-3 font-mono text-xs font-bold uppercase tracking-[0.1em] text-[#F4F1EA] transition-[background-color,color,border-color] duration-150 hover:border-[#008A60] hover:bg-[#008A60] dark:border-[#34F5B5] dark:bg-[#34F5B5] dark:text-[#08090B] dark:hover:border-[#F4F1EA] dark:hover:bg-[#F4F1EA] whitespace-nowrap cursor-pointer"
            >
              <Mail className="h-3.5 w-3.5" strokeWidth={1.75} />
              <AsciiHoverText text={t.startInquiry} />
            </button>
          </div>
        </div>
      </section>

      {/* Main Split: Instagram Live Frame (Left 7 cols) + Bold-Square Channel Matrix (Right 5 cols) */}
      <section className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
        {/* Live Instagram Iframe Preview Panel */}
        <ScrollReveal className="lg:col-span-7">
          <div className="border border-[#141413]/22 bg-[#FAF8F3] dark:border-white/18 dark:bg-[#0D1014]">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#141413]/15 p-5 sm:p-7 dark:border-white/12">
              <div>
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#C9561E] dark:text-[#F47C3C]">
                  {t.instagramEyebrow}
                </p>
                <h2 className="mt-1.5 font-display text-2xl font-extrabold uppercase tracking-[-0.02em] text-[#141413] dark:text-[#F4F1EA]">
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
                  className="press-scale subtle-neon-ring inline-flex h-9 w-9 items-center justify-center border border-[#141413]/25 bg-transparent text-[#52504A] transition-[background-color,color] duration-150 hover:bg-[#141413] hover:text-[#F4F1EA] dark:border-white/20 dark:text-[#B9B5AA] dark:hover:bg-[#F4F1EA] dark:hover:text-[#08090B] cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.75} />
                </button>

                <a
                  href={SOCIAL_LINKS.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => playKeyClick(soundEnabled)}
                  className="press-scale subtle-neon-ring inline-flex items-center gap-1.5 border border-[#C9561E] bg-[#C9561E] px-3.5 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[#F4F1EA] transition-[background-color,color,border-color] duration-150 hover:border-[#141413] hover:bg-[#141413] dark:border-[#F47C3C] dark:bg-[#F47C3C] dark:text-[#08090B] dark:hover:border-[#F4F1EA] dark:hover:bg-[#F4F1EA] whitespace-nowrap"
                >
                  <Instagram className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>{t.openInstagram}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                </a>
              </div>
            </div>

            {/* Sharp 0px Architectural Frame housing the real Instagram embed */}
            <div className="p-5 sm:p-7">
              <div className="overflow-hidden border border-[#141413]/20 bg-[#ECE7DC]/80 dark:border-white/15 dark:bg-[#080A0D]">
                <div className="flex items-center justify-between border-b border-[#141413]/15 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#76736B] dark:border-white/12 dark:text-[#848179]">
                  <span>IFRAME // INSTAGRAM.COM/RAMADHANRIO__/EMBED</span>
                  <span className="font-bold text-[#008A60] dark:text-[#34F5B5]">LIVE FEED</span>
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

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#141413]/15 px-4 py-2.5 font-mono text-[11px] text-[#52504A] dark:border-white/12 dark:text-[#9A9891]">
                  <span>{t.embedFallbackHint}</span>
                  <a
                    href={SOCIAL_LINKS.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-bold text-[#008A60] underline-offset-4 hover:underline dark:text-[#34F5B5]"
                  >
                    instagram.com/ramadhanrio__
                  </a>
                </div>
              </div>
            </div>
          </div>
        </ScrollReveal>

        {/* Right Column: Hairline Matrix Social Channels */}
        <ScrollReveal className="lg:col-span-5" delayMs={90}>
          <div className="space-y-5">
            <div className="border-b border-[#141413]/18 pb-4 dark:border-white/14">
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#008A60] dark:text-[#34F5B5]">
                {t.shortcutsEyebrow}
              </p>
              <h2 className="mt-1.5 font-display text-2xl font-extrabold uppercase tracking-[-0.02em] text-[#141413] dark:text-[#F4F1EA]">
                {t.shortcutsTitle}
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-px border border-[#141413]/20 bg-[#141413]/20 dark:border-white/16 dark:bg-white/16">
              {SOCIAL_CHANNELS.map((channel, idx) => {
                const Icon = CHANNEL_ICON[channel.id] ?? ArrowUpRight;
                const isAmber = channel.accent === 'amber';
                const glyph = NEGATIVE_SPACE_GLYPHS[idx % NEGATIVE_SPACE_GLYPHS.length];

                return (
                  <a
                    key={channel.id}
                    href={channel.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => playHoverTick(soundEnabled)}
                    className="press-scale group relative flex items-start justify-between gap-4 overflow-hidden bg-[#FAF8F3] p-5 transition-[background-color,color] duration-150 hover:bg-[#141413] hover:text-[#F4F1EA] dark:bg-[#0D1014] dark:hover:bg-[#F4F1EA] dark:hover:text-[#08090B]"
                  >
                    <div className="flex items-start gap-4">
                      <span
                        className={`mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center border ${
                          isAmber
                            ? 'border-[#C9561E]/40 bg-[#C9561E]/10 text-[#C9561E] group-hover:border-[#F47C3C] group-hover:bg-[#F47C3C] group-hover:text-[#08090B] dark:border-[#F47C3C]/40 dark:bg-[#F47C3C]/12 dark:text-[#F47C3C]'
                            : 'border-[#008A60]/40 bg-[#008A60]/10 text-[#008A60] group-hover:border-[#34F5B5] group-hover:bg-[#34F5B5] group-hover:text-[#08090B] dark:border-[#34F5B5]/40 dark:bg-[#34F5B5]/12 dark:text-[#34F5B5]'
                        }`}
                      >
                        <Icon className="h-4 w-4" strokeWidth={1.75} />
                      </span>

                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-display text-base font-extrabold uppercase tracking-[-0.015em]">
                            <AsciiHoverText text={channel.name} />
                          </h3>
                          <span className="font-mono text-[11px] opacity-65">
                            {channel.handle}
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed opacity-75">
                          {channel.description[locale]}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-col items-end justify-between gap-2">
                      <span className="inline-flex h-8 w-8 items-center justify-center border border-current/25">
                        <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
                      </span>
                      <span aria-hidden="true" className="opacity-20 group-hover:opacity-40">
                        {glyph.renderSvg('h-5 w-5')}
                      </span>
                    </div>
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
