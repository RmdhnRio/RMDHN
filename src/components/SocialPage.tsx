import { useState } from 'react';
import {
  ArrowUpRight,
  AtSign,
  Check,
  Code2,
  Copy,
  Figma,
  Instagram,
  Linkedin,
  Mail,
  RefreshCw,
  Sparkles,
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

export function SocialPage({ locale, soundEnabled, onOpenInquiry }: SocialPageProps) {
  const t = TRANSLATIONS[locale].social;
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [iframeKey, setIframeKey] = useState(0);

  const handleCopyEmail = async () => {
    playKeyClick(soundEnabled);
    try {
      await navigator.clipboard.writeText(SOCIAL_LINKS.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      // Ignore clipboard failures inside restricted sandboxes
    }
  };

  const renderChannelIcon = (id: string) => {
    switch (id) {
      case 'instagram':
        return <Instagram className="h-4 w-4" strokeWidth={1.8} />;
      case 'linkedin':
        return <Linkedin className="h-4 w-4" strokeWidth={1.8} />;
      case 'github':
        return <Code2 className="h-4 w-4" strokeWidth={1.8} />;
      case 'figma':
        return <Figma className="h-4 w-4" strokeWidth={1.8} />;
      case 'dribbble':
        return <Sparkles className="h-4 w-4" strokeWidth={1.8} />;
      default:
        return <AtSign className="h-4 w-4" strokeWidth={1.8} />;
    }
  };

  return (
    <div className="space-y-24 lg:space-y-28">
      {/* Spacious Editorial Header */}
      <section className="border-b border-[#141413]/16 pb-10 pt-2 dark:border-white/14">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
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

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleCopyEmail}
              className="press-scale subtle-neon-ring hero-skew-btn inline-flex items-center gap-2 border border-[#141413]/25 bg-transparent px-4 py-3 font-mono text-xs font-bold uppercase tracking-[0.08em] text-[#141413] transition-[background-color,color,border-color] duration-150 hover:border-[#141413] hover:bg-[#141413] hover:text-[#F4F1EA] dark:border-white/22 dark:text-[#F4F1EA] dark:hover:border-[#F4F1EA] dark:hover:bg-[#F4F1EA] dark:hover:text-[#08090B] whitespace-nowrap cursor-pointer"
            >
              {copiedEmail ? (
                <Check className="h-3.5 w-3.5 text-[#008A60] dark:text-[#34F5B5]" strokeWidth={2.2} />
              ) : (
                <Copy className="h-3.5 w-3.5" strokeWidth={1.8} />
              )}
              <span>{copiedEmail ? t.emailCopied : SOCIAL_LINKS.email}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                playKeyClick(soundEnabled);
                onOpenInquiry();
              }}
              className="press-scale subtle-neon-ring hero-skew-btn inline-flex items-center gap-2 border border-[#C9561E] bg-[#C9561E] px-5 py-3 font-mono text-xs font-bold uppercase tracking-[0.08em] text-[#F4F1EA] transition-[background-color,color,border-color] duration-150 hover:border-[#141413] hover:bg-[#141413] dark:border-[#F47C3C] dark:bg-[#F47C3C] dark:text-[#08090B] dark:hover:border-[#F4F1EA] dark:hover:bg-[#F4F1EA] whitespace-nowrap cursor-pointer"
            >
              <Mail className="h-3.5 w-3.5" strokeWidth={1.9} />
              <AsciiHoverText text={t.startInquiry} />
            </button>
          </div>
        </div>
      </section>

      {/* Main Layout: Clean Accounts Grid + Compact Instagram Embed */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <ScrollReveal className="lg:col-span-7 space-y-4">
          <div className="border-b border-[#141413]/18 pb-3 dark:border-white/15">
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#C9561E] dark:text-[#F47C3C]">
              {t.shortcutsEyebrow}
            </p>
            <h2 className="mt-1 font-display text-2xl font-extrabold uppercase tracking-[-0.02em] text-[#141413] dark:text-[#F4F1EA]">
              {t.shortcutsTitle}
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {SOCIAL_CHANNELS.map((channel) => {
              const isAmber = channel.accent === 'amber';
              return (
                <a
                  key={channel.id}
                  href={channel.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onMouseEnter={() => playHoverTick(soundEnabled)}
                  className="press-scale group flex flex-col justify-between border border-[#141413]/16 bg-[#FAF8F3] p-6 transition-colors hover:border-[#141413] dark:border-white/14 dark:bg-[#0B0E13] dark:hover:border-[#34F5B5]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center border ${
                          isAmber
                            ? 'border-[#C9561E]/35 text-[#C9561E] dark:border-[#F47C3C]/35 dark:text-[#F47C3C]'
                            : 'border-[#008A60]/35 text-[#008A60] dark:border-[#34F5B5]/35 dark:text-[#34F5B5]'
                        }`}
                      >
                        {renderChannelIcon(channel.id)}
                      </span>
                      <div>
                        <div className="font-display text-base font-extrabold uppercase tracking-[-0.015em] text-[#141413] dark:text-[#F4F1EA]">
                          <AsciiHoverText text={channel.name} />
                        </div>
                        <div className="font-mono text-[11px] text-[#76736B] dark:text-[#848179]">
                          {channel.handle}
                        </div>
                      </div>
                    </div>

                    <ArrowUpRight
                      className="h-4 w-4 shrink-0 text-[#76736B] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#141413] dark:text-[#848179] dark:group-hover:text-[#F4F1EA]"
                      strokeWidth={1.9}
                    />
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[#141413]/10 pt-3.5 font-mono text-[10.5px] text-[#76736B] dark:border-white/10 dark:text-[#848179]">
                    <span>{channel.description[locale]}</span>
                    <span className="font-bold uppercase tracking-[0.1em] text-[#008A60] dark:text-[#34F5B5]">
                      {channel.badge}
                    </span>
                  </div>
                </a>
              );
            })}
          </div>
        </ScrollReveal>

        <ScrollReveal delayMs={70} className="lg:col-span-5">
          <div className="border border-[#141413]/20 bg-[#FAF8F3] p-5 dark:border-white/16 dark:bg-[#0D1014]">
            <div className="mb-4 flex items-center justify-between gap-2 border-b border-[#141413]/14 pb-3 dark:border-white/12">
              <div>
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#008A60] dark:text-[#34F5B5]">
                  {t.instagramEyebrow}
                </p>
                <h2 className="mt-0.5 font-display text-lg font-extrabold uppercase tracking-[-0.015em] text-[#141413] dark:text-[#F4F1EA]">
                  {t.instagramTitle}
                </h2>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    playHoverTick(soundEnabled);
                    setIframeKey((k) => k + 1);
                  }}
                  aria-label={t.reloadEmbed}
                  className="press-scale inline-flex h-8 w-8 items-center justify-center border border-[#141413]/20 text-[#141413] hover:border-[#008A60] dark:border-white/18 dark:text-[#F4F1EA] dark:hover:border-[#34F5B5] cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.8} />
                </button>
                <a
                  href={SOCIAL_LINKS.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="press-scale inline-flex items-center gap-1 border border-[#141413] bg-[#141413] px-3 py-1.5 font-mono text-[10.5px] font-bold uppercase tracking-[0.06em] text-[#F4F1EA] hover:border-[#008A60] hover:bg-[#008A60] dark:border-[#34F5B5] dark:bg-[#34F5B5] dark:text-[#08090B]"
                >
                  <span>{t.directLink}</span>
                  <ArrowUpRight className="h-3 w-3" strokeWidth={2} />
                </a>
              </div>
            </div>

            <div className="overflow-hidden border border-[#141413]/15 bg-[#F4F1EA] dark:border-white/12 dark:bg-[#08090B]">
              <iframe
                key={iframeKey}
                title="Instagram @ramadhanrio__"
                src={SOCIAL_LINKS.instagramEmbed}
                className="h-[460px] w-full border-0 bg-white"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </ScrollReveal>
      </div>
    </div>
  );
}
