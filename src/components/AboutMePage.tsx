import { useEffect, useMemo, useState } from 'react';
import {
  Award,
  Briefcase,
  ChevronDown,
  Download,
  FileText,
  GraduationCap,
  Layers,
  Mail,
  MapPin,
  Phone,
  Printer,
  User,
} from 'lucide-react';
import { Locale, TRANSLATIONS } from '../i18n/translations';
import { getDynamicResumeDates, RIREKISHO_DATA, SHOKUMU_DATA } from '../data/portfolioData';
import { ResumePrintMode } from './ResumePrintSheet';
import { AsciiHoverText } from './AsciiHoverText';
import { ScrollReveal } from './ScrollReveal';
import { playHoverTick, playKeyClick } from '../utils/sound';

interface AboutMePageProps {
  locale: Locale;
  soundEnabled: boolean;
  onExportPdf: (mode: ResumePrintMode) => void;
  onOpenInquiry: () => void;
}

const EYE_GLITCH_FRAMES = [
  '░▒ RMDHN ▒░',
  '▒░ RM░HN ░▒',
  '░▓ RMD#N ▓░',
  '▓░ R░DHN ░▓',
  '░▒ RMDHN ▒░',
  '▒▓ RM_HN ▓▒',
];

const PDF_PHOTO_CAPTION: Record<Locale, string> = {
  en: 'PDF export uses official ID portrait',
  id: 'Ekspor PDF tetap memakai foto asli',
  jp: 'PDF出力時は本人の証明写真を使用',
};

let cachedEdgeGrainUrl: string | null = null;

/**
 * Generates a crisp 1:1 repeating 128×128 monochrome editorial micro-grain tile
 * (never stretched) for the outer vignette border only, matching AmbientBackdrop.
 */
function getPortraitEdgeGrainUrl(): string {
  if (cachedEdgeGrainUrl) return cachedEdgeGrainUrl;
  if (typeof document === 'undefined') return '';

  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const img = ctx.createImageData(size, size);
  const data = img.data;

  // Deterministic LCG PRNG for ultra-fine film/halftone stipple specks
  let seed = 19981221;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const r = rand();
      // Fine halftone-inspired micro-modulation + stochastic silver-halide grain
      const microDot = ((x + y) % 2 === 0 ? 0.08 : -0.05);
      if (r + microDot < 0.48) {
        data[idx + 3] = 0;
        continue;
      }

      const isLightSpeck = rand() > 0.44;
      const shade = isLightSpeck ? 242 : 12;
      data[idx] = shade;
      data[idx + 1] = shade;
      data[idx + 2] = shade;
      data[idx + 3] = Math.round((isLightSpeck ? 58 : 88) + rand() * 96);
    }
  }

  ctx.putImageData(img, 0, 0);
  cachedEdgeGrainUrl = canvas.toDataURL('image/png');
  return cachedEdgeGrainUrl;
}

type SectionKey =
  | 'identity'
  | 'history'
  | 'licenses'
  | 'motivation'
  | 'preferences'
  | 'summary'
  | 'capabilities'
  | 'projects'
  | 'languages'
  | 'remarks';

const ALL_SECTIONS: SectionKey[] = [
  'identity',
  'history',
  'licenses',
  'motivation',
  'preferences',
  'summary',
  'capabilities',
  'projects',
  'languages',
  'remarks',
];

export function AboutMePage({ locale, soundEnabled, onExportPdf, onOpenInquiry }: AboutMePageProps) {
  const t = TRANSLATIONS[locale].about;
  const [glitchFrame, setGlitchFrame] = useState(0);
  const edgeGrainUrl = useMemo(() => getPortraitEdgeGrainUrl(), []);
  const resumeDates = getDynamicResumeDates();

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;
    const timer = window.setInterval(() => {
      setGlitchFrame((prev) => (prev + 1) % EYE_GLITCH_FRAMES.length);
    }, 950);
    return () => window.clearInterval(timer);
  }, []);
  const [openMap, setOpenMap] = useState<Record<SectionKey, boolean>>({
    identity: true,
    history: true,
    licenses: true,
    motivation: true,
    preferences: true,
    summary: true,
    capabilities: true,
    projects: true,
    languages: true,
    remarks: true,
  });

  const toggleSection = (key: SectionKey) => {
    playHoverTick(soundEnabled);
    setOpenMap((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const setAllSections = (open: boolean) => {
    playKeyClick(soundEnabled);
    const next = {} as Record<SectionKey, boolean>;
    for (const k of ALL_SECTIONS) next[k] = open;
    setOpenMap(next);
  };

  const scrollToAnchor = (id: string) => {
    playHoverTick(soundEnabled);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="space-y-16 lg:space-y-20">
      {/* V2 Bold-Square Hero + Official PDF Export Command Bar */}
      <section className="relative border border-[#141413]/22 bg-[#FAF8F3] p-7 sm:p-11 lg:p-14 dark:border-white/18 dark:bg-[#0D1014]">
        <span aria-hidden="true" className="absolute left-0 top-0 h-3 w-3 bg-[#008A60] dark:bg-[#34F5B5]" />
        <span aria-hidden="true" className="absolute bottom-0 right-0 h-3 w-3 bg-[#C9561E] dark:bg-[#F47C3C]" />

        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-[#008A60] dark:text-[#34F5B5]">
              {t.eyebrow}
            </p>
            <h1
              data-cursor="large"
              className="mt-4 font-display text-[clamp(2.15rem,4.1vw,3.65rem)] font-extrabold uppercase leading-[1.02] tracking-[-0.03em] text-[#141413] [text-wrap:balance] dark:text-[#F4F1EA]"
            >
              {t.title}
            </h1>
            <p className="mt-5 max-w-[60ch] text-[15px] leading-relaxed text-[#52504A] [text-wrap:pretty] dark:text-[#B9B5AA]">
              {t.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => scrollToAnchor('doc-rirekisho')}
              className="press-scale subtle-neon-ring border border-[#141413]/25 bg-transparent px-3.5 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[#141413] transition-[background-color,color,border-color] duration-150 hover:border-[#008A60] hover:bg-[#008A60] hover:text-[#F4F1EA] dark:border-white/22 dark:text-[#F4F1EA] dark:hover:border-[#34F5B5] dark:hover:bg-[#34F5B5] dark:hover:text-[#08090B] cursor-pointer"
            >
              {t.jumpRirekisho}
            </button>
            <button
              type="button"
              onClick={() => scrollToAnchor('doc-shokumu')}
              className="press-scale subtle-neon-ring border border-[#141413]/25 bg-transparent px-3.5 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[#141413] transition-[background-color,color,border-color] duration-150 hover:border-[#C9561E] hover:bg-[#C9561E] hover:text-[#F4F1EA] dark:border-white/22 dark:text-[#F4F1EA] dark:hover:border-[#F47C3C] dark:hover:bg-[#F47C3C] dark:hover:text-[#08090B] cursor-pointer"
            >
              {t.jumpShokumu}
            </button>
          </div>
        </div>

        {/* Dedicated PDF Export Toolbar */}
        <div className="mt-8 flex flex-col justify-between gap-4 border-t border-[#141413]/15 pt-6 dark:border-white/12 lg:flex-row lg:items-center">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                playKeyClick(soundEnabled);
                onExportPdf('rirekisho');
              }}
              className="press-scale subtle-neon-ring inline-flex items-center gap-2 border border-[#141413] bg-[#141413] px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.08em] text-[#F4F1EA] transition-[background-color,color,border-color] duration-150 hover:border-[#008A60] hover:bg-[#008A60] dark:border-[#34F5B5] dark:bg-[#34F5B5] dark:text-[#08090B] dark:hover:border-[#F4F1EA] dark:hover:bg-[#F4F1EA] whitespace-nowrap cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" strokeWidth={2} />
              <AsciiHoverText text={t.exportRirekisho} />
            </button>

            <button
              type="button"
              onClick={() => {
                playKeyClick(soundEnabled);
                onExportPdf('shokumukeirekisho');
              }}
              className="press-scale subtle-neon-ring inline-flex items-center gap-2 border border-[#C9561E] bg-[#C9561E] px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.08em] text-[#F4F1EA] transition-[background-color,color,border-color] duration-150 hover:border-[#141413] hover:bg-[#141413] dark:border-[#F47C3C] dark:bg-[#F47C3C] dark:text-[#08090B] dark:hover:border-[#F4F1EA] dark:hover:bg-[#F4F1EA] whitespace-nowrap cursor-pointer"
            >
              <FileText className="h-3.5 w-3.5" strokeWidth={2} />
              <AsciiHoverText text={t.exportShokumu} />
            </button>

            <button
              type="button"
              onClick={() => {
                playKeyClick(soundEnabled);
                onExportPdf('both');
              }}
              className="press-scale subtle-neon-ring inline-flex items-center gap-2 border border-[#141413]/25 bg-transparent px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.08em] text-[#141413] transition-[background-color,color,border-color] duration-150 hover:border-[#141413] hover:bg-[#141413] hover:text-[#F4F1EA] dark:border-white/22 dark:text-[#F4F1EA] dark:hover:border-[#F4F1EA] dark:hover:bg-[#F4F1EA] dark:hover:text-[#08090B] whitespace-nowrap cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>{t.exportCombined}</span>
            </button>
          </div>

          <div className="inline-flex gap-px border border-[#141413]/20 bg-[#141413]/20 dark:border-white/18 dark:bg-white/18">
            <button
              type="button"
              onClick={() => setAllSections(true)}
              className="press-scale bg-[#FAF8F3] px-3 py-1.5 font-mono text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#52504A] hover:bg-[#141413] hover:text-[#F4F1EA] dark:bg-[#0D1014] dark:text-[#9A9891] dark:hover:bg-[#F4F1EA] dark:hover:text-[#08090B] cursor-pointer"
            >
              {t.expandAll}
            </button>
            <button
              type="button"
              onClick={() => setAllSections(false)}
              className="press-scale bg-[#FAF8F3] px-3 py-1.5 font-mono text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#52504A] hover:bg-[#141413] hover:text-[#F4F1EA] dark:bg-[#0D1014] dark:text-[#9A9891] dark:hover:bg-[#F4F1EA] dark:hover:text-[#08090B] cursor-pointer"
            >
              {t.collapseAll}
            </button>
          </div>
        </div>

        <p className="mt-4 font-mono text-[11px] text-[#76736B] dark:text-[#848179]">
          {t.printHint}
        </p>
      </section>

      {/* =================================================================== */}
      {/* PART 01: 履歴書 (RIREKISHO)                                         */}
      {/* =================================================================== */}
      <section id="doc-rirekisho" className="scroll-mt-24 space-y-5">
        <ScrollReveal className="flex flex-wrap items-end justify-between gap-4 border-b border-[#141413]/12 pb-4 dark:border-white/12">
          <div>
            <p className="font-mono text-xs font-semibold text-[#008A60] dark:text-[#34F5B5]">
              01 // {t.rirekishoHeader}
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#141413] sm:text-3xl dark:text-[#F4F1EA]">
              {t.rirekishoSub}
            </h2>
          </div>
          <span className="font-mono text-xs text-[#76736B] tabular-nums dark:text-[#848179]">
            {locale === 'jp'
              ? resumeDates.rirekishoCompactJp
              : `${resumeDates.localizedAsOf[locale]} (${resumeDates.rirekishoCompactJp})`}
          </span>
        </ScrollReveal>

        {/* 1.1 Identity & Contact Accordion */}
        <AccordionPanel
          title={t.sections.identity}
          badge="JIS-01"
          isOpen={openMap.identity}
          onToggle={() => toggleSection('identity')}
          icon={<User className="h-4 w-4 text-[#008A60] dark:text-[#34F5B5]" strokeWidth={1.75} />}
        >
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* JIS Metadata Grid */}
            <div className="space-y-4 lg:col-span-9">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <InfoField label={t.fields.furigana} value={RIREKISHO_DATA.furigana} mono />
                <InfoField label={t.fields.fullName} value={RIREKISHO_DATA.fullName} strong />
                <InfoField label={t.fields.dob} value={RIREKISHO_DATA.dobLocalized[locale]} />
                <InfoField label={t.fields.gender} value={RIREKISHO_DATA.genderLocalized[locale]} />
              </div>

              <div className="border border-[#141413]/16 bg-[#F4F1EA] p-4 dark:border-white/14 dark:bg-[#08090B]">
                <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#76736B] dark:text-[#848179]">
                  <MapPin className="h-3 w-3" strokeWidth={1.75} />
                  <span>{t.fields.address}</span>
                </div>
                <p className="mt-1 text-xs text-[#76736B] dark:text-[#9A9891]">
                  {RIREKISHO_DATA.addressFurigana}
                </p>
                <p className="mt-1 text-sm font-semibold text-[#141413] dark:text-[#F4F1EA]">
                  {RIREKISHO_DATA.address}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex items-center gap-3 border border-[#141413]/16 bg-[#F4F1EA] p-3.5 dark:border-white/14 dark:bg-[#08090B]">
                  <Phone className="h-4 w-4 shrink-0 text-[#008A60] dark:text-[#34F5B5]" strokeWidth={1.75} />
                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#76736B] dark:text-[#848179]">
                      {t.fields.phone}
                    </div>
                    <div className="font-mono text-sm font-bold tabular-nums text-[#141413] dark:text-[#F4F1EA]">
                      {RIREKISHO_DATA.phone}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    playKeyClick(soundEnabled);
                    onOpenInquiry();
                  }}
                  className="press-scale subtle-neon-ring flex items-center gap-3 border border-[#141413]/20 bg-[#F4F1EA] p-3.5 text-left transition-[border-color] duration-150 hover:border-[#008A60] dark:border-white/16 dark:bg-[#08090B] dark:hover:border-[#34F5B5] cursor-pointer"
                >
                  <Mail className="h-4 w-4 shrink-0 text-[#C9561E] dark:text-[#F47C3C]" strokeWidth={1.75} />
                  <div className="min-w-0">
                    <div className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#76736B] dark:text-[#848179]">
                      {t.fields.email}
                    </div>
                    <div className="truncate font-mono text-sm font-bold text-[#141413] dark:text-[#F4F1EA]">
                      {RIREKISHO_DATA.email}
                    </div>
                  </div>
                </button>
              </div>
            </div>

            {/* Editorial High-Key B&W Portrait Placeholder with Outer-Vignette Micro-Grain & Soft Eye-Glitch */}
            <div className="flex flex-col items-center justify-between border border-[#141413]/20 bg-[#ECE7DC]/75 p-4 dark:border-white/16 dark:bg-[#080A0D] lg:col-span-3">
              <div className="relative w-full overflow-hidden border border-[#141413]/22 bg-[#0C0D10] dark:border-white/18">
                {/* Luminous Black & White Base Portrait (1.5x Brightness, High-Key Editorial Center) */}
                <img
                  src={RIREKISHO_DATA.placeholderPhotoUrl}
                  alt="Rio Ramadhan stylized profile placeholder"
                  className="aspect-[3/4] w-full object-cover object-center grayscale brightness-150 contrast-[1.12]"
                />

                {/* Smooth Editorial Vignette Framing (Bright Clean Center -> Deep Charcoal Edges) */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      'radial-gradient(ellipse 68% 64% at 50% 44%, rgba(8, 9, 11, 0) 34%, rgba(8, 9, 11, 0.34) 64%, rgba(8, 9, 11, 0.86) 100%)',
                  }}
                />

                {/* Ultra-Fine 1:1 Repeating Micro-Grain Masked Strictly to Outer Vignette Edges */}
                {edgeGrainUrl && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-85"
                    style={{
                      backgroundImage: `url(${edgeGrainUrl})`,
                      backgroundRepeat: 'repeat',
                      backgroundSize: '96px 96px',
                      maskImage:
                        'radial-gradient(ellipse 64% 60% at 50% 44%, transparent 36%, rgba(0, 0, 0, 0.45) 60%, rgba(0, 0, 0, 1) 86%)',
                      WebkitMaskImage:
                        'radial-gradient(ellipse 64% 60% at 50% 44%, transparent 36%, rgba(0, 0, 0, 0.45) 60%, rgba(0, 0, 0, 1) 86%)',
                    }}
                  />
                )}

                {/* Foreground Soft Glitch Layer Positioned Over Eye Area */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-10"
                >
                  {/* Deep emerald chromatic ghost slice */}
                  <div className="eye-glitch-slice-a absolute left-[9%] right-[11%] top-[37.5%] z-10 h-[12.5%] rounded-[3px] bg-[#043929]/85 blur-[0.8px]" />

                  {/* Deep warm amber chromatic ghost slice */}
                  <div className="eye-glitch-slice-b absolute left-[11%] right-[9%] top-[39%] z-10 h-[12%] rounded-[3px] bg-[#4A1C08]/80 blur-[0.8px]" />

                  {/* Solid Pitch-Black Eye Glitch Visor Bar for Maximum White Text Contrast */}
                  <div className="eye-glitch-bar crt-scanlines absolute left-[10%] right-[10%] top-[38%] z-20 flex h-[12.5%] items-center justify-center overflow-hidden rounded-[3px] border border-white/20 bg-[#040507] px-2 shadow-[0_8px_24px_-4px_rgba(0,0,0,0.9)]">
                    <span className="truncate font-mono text-[11px] font-bold tracking-[0.18em] text-[#FFFFFF]">
                      {EYE_GLITCH_FRAMES[glitchFrame]}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-3 w-full text-center font-mono text-[10px] leading-snug text-[#76736B] dark:text-[#848179]">
                {PDF_PHOTO_CAPTION[locale]}
              </div>
            </div>
          </div>
        </AccordionPanel>

        {/* 1.2 Education & Work History */}
        <AccordionPanel
          title={t.sections.history}
          badge="JIS-02"
          isOpen={openMap.history}
          onToggle={() => toggleSection('history')}
          icon={<GraduationCap className="h-4 w-4 text-[#008A60] dark:text-[#34F5B5]" strokeWidth={1.75} />}
        >
          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#141413]/12 font-mono text-[11px] uppercase text-[#76736B] dark:border-white/12 dark:text-[#848179]">
                  <th className="w-28 py-2.5 pr-4 font-medium">{t.fields.yearMonth}</th>
                  <th className="py-2.5 font-medium">{t.fields.record}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#141413]/8 dark:divide-white/8">
                <tr className="bg-[#141413]/[0.03] dark:bg-white/[0.03]">
                  <td colSpan={2} className="px-2 py-2 font-mono text-xs font-semibold text-[#008A60] dark:text-[#34F5B5]">
                    {t.fields.educationTag} (学歴)
                  </td>
                </tr>
                {RIREKISHO_DATA.education.map((row) => (
                  <tr key={`${row.year}-${row.month}-${row.jp}`}>
                    <td className="py-3 pr-4 font-mono text-xs font-semibold tabular-nums text-[#52504A] dark:text-[#B9B5AA]">
                      {row.year} / {row.month}
                    </td>
                    <td className="py-3 text-sm text-[#141413] dark:text-[#F4F1EA]">
                      <div>{row[locale]}</div>
                      {locale !== 'jp' && (
                        <div className="mt-0.5 text-xs text-[#76736B] dark:text-[#848179]">{row.jp}</div>
                      )}
                    </td>
                  </tr>
                ))}

                <tr className="bg-[#141413]/[0.03] dark:bg-white/[0.03]">
                  <td colSpan={2} className="px-2 py-2 font-mono text-xs font-semibold text-[#C9561E] dark:text-[#F47C3C]">
                    {t.fields.careerTag} (職歴)
                  </td>
                </tr>
                {RIREKISHO_DATA.career.map((row) => (
                  <tr key={`${row.year}-${row.month}-${row.jp}`}>
                    <td className="py-3 pr-4 font-mono text-xs font-semibold tabular-nums text-[#52504A] dark:text-[#B9B5AA]">
                      {row.year} / {row.month}
                    </td>
                    <td className="py-3 text-sm text-[#141413] dark:text-[#F4F1EA]">
                      <div>{row[locale]}</div>
                      {locale !== 'jp' && (
                        <div className="mt-0.5 text-xs text-[#76736B] dark:text-[#848179]">{row.jp}</div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </AccordionPanel>

        {/* 1.3 Licenses & Personal Details */}
        <AccordionPanel
          title={t.sections.licenses}
          badge="JIS-03"
          isOpen={openMap.licenses}
          onToggle={() => toggleSection('licenses')}
          icon={<Award className="h-4 w-4 text-[#C9561E] dark:text-[#F47C3C]" strokeWidth={1.75} />}
        >
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-px border border-[#141413]/18 bg-[#141413]/18 md:grid-cols-3 dark:border-white/14 dark:bg-white/14">
              {RIREKISHO_DATA.licenses.map((lic) => (
                <div
                  key={`${lic.year}-${lic.month}-${lic.jp}`}
                  className="bg-[#F4F1EA] p-4 dark:bg-[#08090B]"
                >
                  <div className="font-mono text-xs font-bold tabular-nums text-[#008A60] dark:text-[#34F5B5]">
                    {lic.year} / {lic.month}
                  </div>
                  <div className="mt-1.5 font-display text-sm font-extrabold text-[#141413] dark:text-[#F4F1EA]">
                    {lic[locale]}
                  </div>
                  {locale !== 'jp' && (
                    <div className="mt-1 text-xs text-[#76736B] dark:text-[#848179]">{lic.jp}</div>
                  )}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              <InfoField
                label={t.fields.dependents}
                value={RIREKISHO_DATA.personal.dependentsLocalized[locale]}
              />
              <InfoField label={t.fields.spouse} value={RIREKISHO_DATA.personal.spouseLocalized[locale]} />
              <InfoField
                label={t.fields.spouseSupport}
                value={RIREKISHO_DATA.personal.spouseSupportLocalized[locale]}
              />
              <InfoField
                label={t.fields.bloodType}
                value={RIREKISHO_DATA.personal.bloodTypeLocalized[locale]}
              />
              <InfoField label={t.fields.heightWeight} value={RIREKISHO_DATA.personal.heightWeightJp} mono />
            </div>
          </div>
        </AccordionPanel>

        {/* 1.4 Motivation & Preferences */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <AccordionPanel
            title={t.sections.motivation}
            badge="JIS-04"
            isOpen={openMap.motivation}
            onToggle={() => toggleSection('motivation')}
          >
            <p className="text-sm leading-relaxed text-[#141413] dark:text-[#E5E1D8]">
              {RIREKISHO_DATA.motivation[locale]}
            </p>
            {locale !== 'jp' && (
              <p className="mt-4 border-t border-[#141413]/10 pt-3 text-xs leading-relaxed text-[#76736B] dark:border-white/10 dark:text-[#848179]">
                {RIREKISHO_DATA.motivation.jp}
              </p>
            )}
          </AccordionPanel>

          <AccordionPanel
            title={t.sections.preferences}
            badge="JIS-05"
            isOpen={openMap.preferences}
            onToggle={() => toggleSection('preferences')}
          >
            <p className="text-sm leading-relaxed text-[#141413] dark:text-[#E5E1D8]">
              {RIREKISHO_DATA.preferences[locale]}
            </p>
            {locale !== 'jp' && (
              <p className="mt-4 border-t border-[#141413]/10 pt-3 text-xs leading-relaxed text-[#76736B] dark:border-white/10 dark:text-[#848179]">
                {RIREKISHO_DATA.preferences.jp}
              </p>
            )}
          </AccordionPanel>
        </div>
      </section>

      {/* =================================================================== */}
      {/* PART 02: 職務経歴書 (SHOKUMUKEIREKISHO)                              */}
      {/* =================================================================== */}
      <section id="doc-shokumu" className="scroll-mt-24 space-y-5 border-t border-[#141413]/12 pt-12 dark:border-white/12">
        <ScrollReveal className="flex flex-wrap items-end justify-between gap-4 border-b border-[#141413]/12 pb-4 dark:border-white/12">
          <div>
            <p className="font-mono text-xs font-semibold text-[#C9561E] dark:text-[#F47C3C]">
              02 // {t.shokumuHeader}
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#141413] sm:text-3xl dark:text-[#F4F1EA]">
              {t.shokumuSub}
            </h2>
          </div>

          <div className="text-right font-mono text-xs text-[#76736B] tabular-nums dark:text-[#848179]">
            <div>
              {SHOKUMU_DATA.companyName} · {SHOKUMU_DATA.periodLocalized[locale]}
            </div>
            <div className="mt-0.5 text-[11px]">
              {locale === 'jp' ? resumeDates.shokumuHeaderJp : resumeDates.localizedAsOf[locale]}
            </div>
          </div>
        </ScrollReveal>

        {/* 2.1 Professional Summary */}
        <AccordionPanel
          title={t.sections.summary}
          badge="CV-01"
          isOpen={openMap.summary}
          onToggle={() => toggleSection('summary')}
          icon={<Briefcase className="h-4 w-4 text-[#C9561E] dark:text-[#F47C3C]" strokeWidth={1.75} />}
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <InfoField label={t.fields.company} value={SHOKUMU_DATA.companyName} strong />
            <InfoField label={t.fields.period} value={SHOKUMU_DATA.periodLocalized[locale]} mono />
            <InfoField label={t.fields.employees} value={SHOKUMU_DATA.employeesLocalized[locale]} />
            <InfoField label={t.fields.employmentType} value={SHOKUMU_DATA.employmentTypeLocalized[locale]} />
          </div>
          <p className="mt-5 text-sm leading-relaxed text-[#141413] dark:text-[#E5E1D8]">
            {SHOKUMU_DATA.summary[locale]}
          </p>
        </AccordionPanel>

        {/* 2.2 Core Engineering Capabilities */}
        <AccordionPanel
          title={t.sections.capabilities}
          badge="CV-02"
          isOpen={openMap.capabilities}
          onToggle={() => toggleSection('capabilities')}
          icon={<Layers className="h-4 w-4 text-[#008A60] dark:text-[#34F5B5]" strokeWidth={1.75} />}
        >
          <ul className="space-y-2.5">
            {SHOKUMU_DATA.capabilities[locale].map((cap, idx) => (
              <li key={cap} className="flex items-start gap-3 text-sm leading-relaxed text-[#141413] dark:text-[#E5E1D8]">
                <span className="mt-0.5 font-mono text-xs font-semibold tabular-nums text-[#008A60] dark:text-[#34F5B5]">
                  0{idx + 1}.
                </span>
                <span>{cap}</span>
              </li>
            ))}
          </ul>
        </AccordionPanel>

        {/* 2.3 Detailed Project History (All 7 Real Projects) */}
        <AccordionPanel
          title={t.sections.projects}
          badge="CV-03 · 7 PROJECTS"
          isOpen={openMap.projects}
          onToggle={() => toggleSection('projects')}
        >
          <div className="space-y-4">
            {SHOKUMU_DATA.projects.map((proj) => (
              <article
                key={proj.id}
                className="border border-[#141413]/18 bg-[#F4F1EA] p-5 dark:border-white/14 dark:bg-[#08090B]"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#141413]/14 pb-3.5 dark:border-white/12">
                  <div>
                    <div className="font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[#C9561E] dark:text-[#F47C3C]">
                      PROJECT {proj.number} · {proj.periodLocalized[locale]}
                    </div>
                    <h3 className="mt-1 font-display text-lg font-extrabold text-[#141413] dark:text-[#F4F1EA]">
                      {proj.titleLocalized[locale]}
                    </h3>
                  </div>

                  <div className="text-right font-mono text-[11px] text-[#52504A] dark:text-[#9A9891]">
                    <div className="font-semibold">{proj.roleLocalized[locale]}</div>
                    <div className="text-[#76736B] dark:text-[#848179]">{proj.teamLocalized[locale]}</div>
                  </div>
                </div>

                <div className="mt-3 border border-[#141413]/14 bg-[#ECE7DC]/75 px-3.5 py-2 font-mono text-[11px] text-[#52504A] dark:border-white/10 dark:bg-[#11151B] dark:text-[#B9B5AA]">
                  <span className="font-bold uppercase text-[#008A60] dark:text-[#34F5B5]">
                    {t.fields.environment}:{' '}
                  </span>
                  {proj.environment}
                </div>

                <ul className="mt-3.5 space-y-2">
                  {proj.detailsLocalized[locale].map((detail) => (
                    <li
                      key={detail}
                      className="flex items-start gap-2.5 text-sm leading-relaxed text-[#52504A] dark:text-[#B9B5AA]"
                    >
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 bg-[#008A60] dark:bg-[#34F5B5]" />
                      <span>{detail}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </AccordionPanel>

        {/* 2.4 Language Experience Matrix */}
        <AccordionPanel
          title={t.sections.languages}
          badge="CV-04"
          isOpen={openMap.languages}
          onToggle={() => toggleSection('languages')}
        >
          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#141413]/12 font-mono text-[11px] uppercase text-[#76736B] dark:border-white/12 dark:text-[#848179]">
                  <th className="py-2.5 pr-4 font-medium">{t.fields.language}</th>
                  <th className="w-28 py-2.5 px-3 font-medium">{t.fields.experience}</th>
                  <th className="py-2.5 pl-3 font-medium">{t.fields.proficiency}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#141413]/8 dark:divide-white/8">
                {SHOKUMU_DATA.languageExperience.map((lang) => (
                  <tr key={lang.name}>
                    <td className="py-3 pr-4 font-mono text-xs font-semibold text-[#141413] dark:text-[#F4F1EA]">
                      {lang.name}
                    </td>
                    <td className="py-3 px-3 font-mono text-xs font-semibold tabular-nums text-[#008A60] dark:text-[#34F5B5]">
                      {locale === 'jp' ? lang.yearsJp : locale === 'id' ? lang.yearsId : lang.yearsEn}
                    </td>
                    <td className="py-3 pl-3 text-sm text-[#52504A] dark:text-[#B9B5AA]">
                      {lang.scope[locale]}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </AccordionPanel>

        {/* 2.5 Qualifications & Remarks */}
        <AccordionPanel
          title={t.sections.remarks}
          badge="CV-05"
          isOpen={openMap.remarks}
          onToggle={() => toggleSection('remarks')}
        >
          <ul className="space-y-2">
            {SHOKUMU_DATA.remarks[locale].map((remark) => (
              <li key={remark} className="flex items-start gap-2.5 text-sm leading-relaxed text-[#141413] dark:text-[#E5E1D8]">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C9561E] dark:bg-[#F47C3C]" />
                <span>{remark}</span>
              </li>
            ))}
          </ul>
        </AccordionPanel>
      </section>
    </div>
  );
}

interface AccordionPanelProps {
  title: string;
  badge: string;
  isOpen: boolean;
  onToggle: () => void;
  icon?: React.ReactNode;
  children: React.ReactNode;
}

function AccordionPanel({ title, badge, isOpen, onToggle, icon, children }: AccordionPanelProps) {
  return (
    <div className="border border-[#141413]/20 bg-[#FAF8F3] dark:border-white/16 dark:bg-[#0D1014]">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        className="subtle-neon-ring flex w-full items-center justify-between gap-4 px-6 py-5 text-left transition-colors hover:bg-[#141413]/[0.03] dark:hover:bg-white/[0.03] cursor-pointer"
      >
        <div className="flex items-center gap-3">
          {icon}
          <span className="font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[#76736B] dark:text-[#848179]">
            {badge}
          </span>
          <h3 className="font-display text-base font-extrabold uppercase tracking-[-0.015em] text-[#141413] sm:text-lg dark:text-[#F4F1EA]">
            {title}
          </h3>
        </div>

        <ChevronDown
          className={`h-4 w-4 shrink-0 text-[#52504A] transition-transform duration-200 dark:text-[#9A9891] ${
            isOpen ? 'rotate-180' : 'rotate-0'
          }`}
          strokeWidth={1.75}
        />
      </button>

      {isOpen && (
        <div className="border-t border-[#141413]/15 px-6 pb-6 pt-5 dark:border-white/12">
          {children}
        </div>
      )}
    </div>
  );
}

function InfoField({
  label,
  value,
  mono,
  strong,
}: {
  label: string;
  value: string;
  mono?: boolean;
  strong?: boolean;
}) {
  return (
    <div className="border border-[#141413]/16 bg-[#F4F1EA] p-3.5 dark:border-white/14 dark:bg-[#08090B]">
      <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#76736B] dark:text-[#848179]">
        {label}
      </div>
      <div
        className={`mt-1 text-sm text-[#141413] dark:text-[#F4F1EA] ${
          mono ? 'font-mono tabular-nums' : ''
        } ${strong ? 'font-display text-base font-extrabold' : 'font-medium'}`}
      >
        {value}
      </div>
    </div>
  );
}
