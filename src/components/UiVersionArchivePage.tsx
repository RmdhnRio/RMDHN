import { useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Code2,
  FileDown,
  FolderGit2,
  History,
  Layers,
  Mail,
  MapPin,
} from 'lucide-react';
import { Locale, PageId, TRANSLATIONS } from '../i18n/translations';
import {
  DESIGN_SHOWCASE,
  GITHUB_PROJECTS,
  RIREKISHO_DATA,
  SOCIAL_CHANNELS,
  SOCIAL_LINKS,
  STUDY_TRACKERS,
} from '../data/portfolioData';
import { HardwareShowcase } from './HardwareShowcase';
import { AsciiHoverText } from './AsciiHoverText';
import { playHoverTick, playKeyClick } from '../utils/sound';

interface UiVersionArchivePageProps {
  locale: Locale;
  soundEnabled: boolean;
  onNavigate: (page: PageId) => void;
  onExportCv: () => void;
}

type V1Tab = 'overview' | 'projects' | 'social' | 'notes';

const ARCHIVE_COPY: Record<
  Locale,
  {
    eyebrow: string;
    title: string;
    subtitle: string;
    backToV2: string;
    changelogTitle: string;
    v1Title: string;
    v1Meta: string;
    v1Bullets: string[];
    v2Title: string;
    v2Meta: string;
    v2Bullets: string[];
    previewEyebrow: string;
    previewTitle: string;
    previewNote: string;
    tabs: Record<V1Tab, string>;
  }
> = {
  en: {
    eyebrow: 'UI VERSION ARCHIVE · DESIGN HISTORY',
    title: 'Preserved V1 Frosted Spatial Console.',
    subtitle:
      'Every visual era of RMDHN is intentionally archived here so you can revisit the original V1 frosted glass cards, rounded 24–28px geometry, and procedural ASCII hardware blueprints at any time.',
    backToV2: 'Return to Active V2',
    changelogTitle: 'Design System Evolution (V1 → V2)',
    v1Title: 'Version 1.0 — Frosted Spatial Console',
    v1Meta: 'Archived · Rounded 24–28px · Frosted Glass · CRT ASCII Plates',
    v1Bullets: [
      'Translucent frosted glass cards with layered shadows and rounded-2xl / 28px radii.',
      'Hero split pairing narrative specs directly alongside the 3D Spatial Console.',
      'Procedural ASCII Hardware Blueprint Gallery (Four orthographic CRT diagrams).',
      'Standard crisp mechanical hover/click Web Audio & classic system cursor.',
    ],
    v2Title: 'Version 2.0 — Bold Square & Negative Space (Current)',
    v2Meta: 'Active · 0px Sharp Geometry · Analog Grainy Gradients · Inverted Dot Cursor',
    v2Bullets: [
      'Sharp 0px bold-square architecture, 1px hairline grids, and expansive whitespace.',
      'Analog SVG grainy & halftone-dithered gradients with Cycle Metric pixel displays.',
      'Negative-space background voids, off-canvas wireframes, and difference-blend dot cursor.',
      'Deep distorted sub-bass click synthesis and calm sunglasses pixel duck.',
    ],
    previewEyebrow: 'INTERACTIVE V1 TIME CAPSULE',
    previewTitle: 'Revisit Original V1 Surfaces Live',
    previewNote: 'All cards below render the authentic preserved V1 `.frosted-panel` rounded aesthetic.',
    tabs: {
      overview: 'V1 Overview & ASCII Blueprints',
      projects: 'V1 Projects (CRT Plates)',
      social: 'V1 Social & Meishi',
      notes: 'V1 Study Trackers',
    },
  },
  id: {
    eyebrow: 'ARSIP VERSI UI · RIWAYAT DESAIN',
    title: 'Arsip V1 Frosted Spatial Console.',
    subtitle:
      'Setiap era desain RMDHN disimpan permanen di sini agar tampilan V1 sebelumnya (kartu frosted glass membulat, tata letak awal, dan kartu Procedural ASCII Blueprint) tetap dapat dikunjungi kapan saja.',
    backToV2: 'Kembali ke V2 Aktif',
    changelogTitle: 'Evolusi Sistem Desain (V1 → V2)',
    v1Title: 'Versi 1.0 — Frosted Spatial Console',
    v1Meta: 'Diarsipkan · Radius 24–28px · Frosted Glass · Pelat CRT ASCII',
    v1Bullets: [
      'Kartu kaca frosted transparan dengan sudut membulat 24px–28px dan bayangan berlapis.',
      'Hero split yang memadukan narasi langsung di samping 3D Spatial Console.',
      'Galeri kartu Procedural ASCII Hardware Blueprint (4 skema ortografis CRT).',
      'Audio klik mekanikal standar dan kursor sistem klasik.',
    ],
    v2Title: 'Versi 2.0 — Bold Square & Negative Space (Aktif)',
    v2Meta: 'Aktif · Geometri Kotak 0px · Gradien Grainy Analog · Kursor Titik Inversi',
    v2Bullets: [
      'Arsitektur kotak tegas 0px, garis hairline 1px, dan whitespace luas.',
      'Gradien grainy analog & halftone-dither dengan kartu Cycle Metric dot-matrix.',
      'Bentuk latar negative space, dekorasi wireframe off-canvas, dan kursor titik invert warna.',
      'Suara klik sub-bass lebih dalam & terdistorsi serta bebek berkacamata yang lebih tenang.',
    ],
    previewEyebrow: 'KAPSUL WAKTU V1 INTERAKTIF',
    previewTitle: 'Jelajahi Kembali Tampilan Asli V1',
    previewNote: 'Seluruh komponen di bawah menampilkan gaya asli V1 `.frosted-panel` yang dipertahankan utuh.',
    tabs: {
      overview: 'V1 Beranda & ASCII Blueprint',
      projects: 'V1 Proyek (Pelat CRT)',
      social: 'V1 Sosial & Meishi',
      notes: 'V1 Pelacak Belajar',
    },
  },
  jp: {
    eyebrow: 'UIバージョンアーカイブ · デザイン履歴',
    title: '保存版 V1 Frosted Spatial Console。',
    subtitle:
      'RMDHNの初代V1デザイン（フロストガラス・丸角カード・プロシージャルASCII設計図ギャラリー）をそのまま保存し、いつでも再訪・比較できるアーカイブページです。',
    backToV2: '現在のV2へ戻る',
    changelogTitle: 'デザインシステムの進化 (V1 → V2)',
    v1Title: 'Version 1.0 — Frosted Spatial Console',
    v1Meta: 'アーカイブ保存 · 角丸24–28px · フロストガラス · CRT ASCII',
    v1Bullets: [
      '半透明フロストガラスと24–28px角丸による柔らかな空間コンソールUI。',
      'ヒーロー直横に3Dコンソールを配置したクラシック分割レイアウト。',
      'プロシージャルASCII設計図カード群（HardwareShowcase）を完全保存。',
      '軽快なメカニカルクリック音と標準ポインター操作。',
    ],
    v2Title: 'Version 2.0 — Bold Square & Negative Space（現行）',
    v2Meta: '現行 · 0pxスクエア造形 · グレイングラデーション · 反転ドットカーソル',
    v2Bullets: [
      '鋭角0pxスクエア構造、1pxヘアライングリッド、広い余白設計。',
      'アナログ粒子グラデーション＋Cycle Metricピクセル表示カード。',
      'ネガティブスペース背景造形、オフキャンバス幾何学ライン、差分反転カーソル。',
      '重低音ディストーションクリック音とサングラス姿の落ち着いたアヒル。',
    ],
    previewEyebrow: 'V1 インタラクティブ・タイムカプセル',
    previewTitle: '初代V1インターフェースを再体験',
    previewNote: '以下は当時の`.frosted-panel`角丸スタイルをそのまま再現した保存ビューです。',
    tabs: {
      overview: 'V1 概要＆ASCII設計図',
      projects: 'V1 プロジェクト一覧',
      social: 'V1 ソーシャル＆名刺',
      notes: 'V1 学習トラッカー',
    },
  },
};

export function UiVersionArchivePage({
  locale,
  soundEnabled,
  onNavigate,
  onExportCv,
}: UiVersionArchivePageProps) {
  const c = ARCHIVE_COPY[locale];
  const t = TRANSLATIONS[locale];
  const [activeTab, setActiveTab] = useState<V1Tab>('overview');

  return (
    <div className="space-y-16 py-6 lg:space-y-20">
      {/* V2 Archive Header */}
      <section className="border border-[#141413]/18 bg-[#FAF8F3] p-7 sm:p-10 lg:p-12 dark:border-white/16 dark:bg-[#0B0D11]">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2.5 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#008A60] dark:text-[#34F5B5]">
              <History className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>{c.eyebrow}</span>
            </div>
            <h1 className="mt-3 font-display text-[clamp(2rem,4vw,3.4rem)] font-extrabold leading-[1.04] tracking-tight text-[#141413] [text-wrap:balance] dark:text-[#F4F1EA]">
              {c.title}
            </h1>
            <p className="mt-4 max-w-[60ch] text-sm leading-relaxed text-[#52504A] sm:text-[15px] dark:text-[#A8A6A0]">
              {c.subtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              playKeyClick(soundEnabled);
              onNavigate('overview');
            }}
            className="press-scale inline-flex items-center gap-2 border border-[#141413] bg-[#141413] px-5 py-3 font-mono text-xs font-bold uppercase tracking-[0.1em] text-[#F4F1EA] transition-[background-color,color] duration-150 hover:bg-transparent hover:text-[#141413] dark:border-[#34F5B5] dark:bg-[#34F5B5] dark:text-[#08090B] dark:hover:bg-transparent dark:hover:text-[#34F5B5] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
            <span>{c.backToV2}</span>
          </button>
        </div>

        {/* Version Comparison Ledger (V1 vs V2) */}
        <div className="mt-10 grid grid-cols-1 gap-px border border-[#141413]/18 bg-[#141413]/18 lg:grid-cols-2 dark:border-white/16 dark:bg-white/16">
          <div className="bg-[#F4F1EA] p-6 sm:p-7 dark:bg-[#0D1015]">
            <div className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#C9561E] dark:text-[#F47C3C]">
              {c.v1Meta}
            </div>
            <h2 className="mt-2 font-display text-xl font-bold text-[#141413] dark:text-[#F4F1EA]">
              {c.v1Title}
            </h2>
            <ul className="mt-4 space-y-2 text-xs leading-relaxed text-[#52504A] dark:text-[#A9A69E]">
              {c.v1Bullets.map((b) => (
                <li key={b} className="flex items-start gap-2.5">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C9561E] dark:bg-[#F47C3C]" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-[#FAF8F3] p-6 sm:p-7 dark:bg-[#08090B]">
            <div className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#008A60] dark:text-[#34F5B5]">
              {c.v2Meta}
            </div>
            <h2 className="mt-2 font-display text-xl font-bold text-[#141413] dark:text-[#F4F1EA]">
              {c.v2Title}
            </h2>
            <ul className="mt-4 space-y-2 text-xs leading-relaxed text-[#52504A] dark:text-[#A9A69E]">
              {c.v2Bullets.map((b) => (
                <li key={b} className="flex items-start gap-2.5">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[#008A60] dark:bg-[#34F5B5]" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Interactive Preserved V1 Showcase Frame */}
      <section className="space-y-8">
        <div className="flex flex-col justify-between gap-5 border-b border-[#141413]/14 pb-5 lg:flex-row lg:items-end dark:border-white/14">
          <div>
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#C9561E] dark:text-[#F47C3C]">
              {c.previewEyebrow}
            </p>
            <h2 className="mt-1.5 font-display text-2xl font-extrabold tracking-tight text-[#141413] sm:text-3xl dark:text-[#F4F1EA]">
              {c.previewTitle}
            </h2>
            <p className="mt-1.5 text-xs text-[#52504A] dark:text-[#9A9891]">{c.previewNote}</p>
          </div>

          {/* V1 Tab Selector (Preserved V1 Rounded Pill-Segmented Look!) */}
          <div
            role="tablist"
            aria-label="Archived V1 views"
            className="inline-flex flex-wrap gap-1.5 rounded-xl bg-[#E5E0D5]/90 p-1.5 dark:bg-[#101318]"
          >
            {(['overview', 'projects', 'social', 'notes'] as V1Tab[]).map((tab) => {
              const active = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    playHoverTick(soundEnabled);
                    setActiveTab(tab);
                  }}
                  className={`press-scale rounded-lg px-3.5 py-2 text-xs font-semibold whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#141413] text-[#F4F1EA] dark:bg-[#34F5B5] dark:text-[#08090B]'
                      : 'text-[#52504A] hover:text-[#141413] dark:text-[#9A9891] dark:hover:text-[#F4F1EA]'
                  }`}
                >
                  {c.tabs[tab]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Authentic Preserved V1 Frosted Rounded Canvas */}
        <div className="rounded-[32px] border border-[#141413]/12 bg-[#ECE8DE]/55 p-5 sm:p-8 lg:p-10 dark:border-white/10 dark:bg-[#0B0D12]/80">
          {activeTab === 'overview' && (
            <div className="space-y-12">
              {/* Preserved V1 Hero Narrative Card */}
              <div className="frosted-panel frosted-panel-interactive rounded-[26px] p-7 sm:p-10">
                <p className="text-xs font-medium text-[#008A60] dark:text-[#34F5B5]">
                  V1.0 · {t.overview.eyebrow}
                </p>
                <h3 className="mt-4 font-display text-[clamp(1.9rem,3.4vw,3rem)] font-extrabold leading-[1.08] tracking-tight text-[#141413] dark:text-[#F4F1EA]">
                  {t.overview.headline}
                </h3>
                <p className="mt-4 max-w-[58ch] text-sm leading-relaxed text-[#52504A] dark:text-[#B9B5AA]">
                  {t.overview.descriptionPrefix} ^ {t.overview.descriptionSuffix}
                </p>

                <div className="mt-8 grid grid-cols-2 gap-4 border-t border-[#141413]/10 pt-5 sm:grid-cols-4 dark:border-white/10">
                  <div>
                    <div className="font-mono text-base font-semibold tabular-nums text-[#141413] dark:text-[#F4F1EA]">
                      5+ Yrs
                    </div>
                    <div className="text-[11px] text-[#76736B] dark:text-[#848179]">
                      {t.overview.specs.meshParts}
                    </div>
                  </div>
                  <div>
                    <div className="font-mono text-base font-semibold text-[#008A60] dark:text-[#34F5B5]">
                      JLPT N3
                    </div>
                    <div className="text-[11px] text-[#76736B] dark:text-[#848179]">
                      {t.overview.specs.inertia}
                    </div>
                  </div>
                  <div>
                    <div className="font-mono text-base font-semibold text-[#008A60] dark:text-[#34F5B5]">
                      TOEIC 840
                    </div>
                    <div className="text-[11px] text-[#76736B] dark:text-[#848179]">
                      {t.overview.specs.toeic}
                    </div>
                  </div>
                  <div>
                    <div className="font-mono text-base font-semibold text-[#C9561E] dark:text-[#F47C3C]">
                      V1.0
                    </div>
                    <div className="text-[11px] text-[#76736B] dark:text-[#848179]">
                      Frosted Spatial Archive
                    </div>
                  </div>
                </div>
              </div>

              {/* Preserved Original V1 Procedural ASCII Blueprint Cards (HardwareShowcase) */}
              <div className="space-y-6">
                <div>
                  <p className="font-mono text-xs font-medium text-[#008A60] dark:text-[#34F5B5]">
                    PRESERVED V1 MODULE · PROCEDURAL ASCII BLUEPRINTS
                  </p>
                  <h3 className="mt-1.5 font-display text-2xl font-bold text-[#141413] dark:text-[#F4F1EA]">
                    {t.overview.hardwareTitle}
                  </h3>
                </div>
                <HardwareShowcase soundEnabled={soundEnabled} />
              </div>
            </div>
          )}

          {activeTab === 'projects' && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {GITHUB_PROJECTS.slice(0, 6).map((project) => (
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
                      <h3 className="mt-1 font-display text-lg font-bold text-[#141413] dark:text-[#F4F1EA]">
                        {project.title[locale]}
                      </h3>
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
                        className="inline-flex items-center gap-1 rounded-lg border border-[#141413]/14 px-2.5 py-1 font-mono text-[11px] font-semibold text-[#141413] dark:border-white/14 dark:text-[#F4F1EA]"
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
                    <h3 className="font-display text-lg font-bold text-[#141413] dark:text-[#F4F1EA]">
                      {item.title[locale]}
                    </h3>
                  </a>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'social' && (
            <div className="space-y-8">
              {/* Preserved V1 Frosted Rounded Digital Meishi Card */}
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
                        V1 Digital Meishi · 名刺
                      </div>
                      <h3 className="mt-1 font-display text-2xl font-extrabold text-[#141413] dark:text-[#F4F1EA]">
                        Rio Ramadhan
                      </h3>
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-[#52504A] dark:text-[#A9A69E]">
                        <MapPin className="h-3.5 w-3.5 text-[#C9561E] dark:text-[#F47C3C]" />
                        <span>Bogor / Jakarta, Indonesia · Open to Japan</span>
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

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {SOCIAL_CHANNELS.map((ch) => (
                  <a
                    key={ch.id}
                    href={ch.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="frosted-panel frosted-panel-interactive flex items-start justify-between gap-3 rounded-[20px] p-5"
                  >
                    <div>
                      <div className="font-display text-base font-bold text-[#141413] dark:text-[#F4F1EA]">
                        <AsciiHoverText text={ch.name} />
                      </div>
                      <div className="font-mono text-[11px] text-[#76736B] dark:text-[#848179]">
                        {ch.handle}
                      </div>
                      <p className="mt-2 text-xs text-[#52504A] dark:text-[#B9B5AA]">
                        {ch.description[locale]}
                      </p>
                    </div>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-[#008A60] dark:text-[#34F5B5]" />
                  </a>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'notes' && (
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
                      <h3 className="mt-3 font-display text-base font-bold text-[#141413] dark:text-[#F4F1EA]">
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
                );
              })}

              <div className="sm:col-span-2 lg:col-span-4">
                <div className="frosted-panel flex flex-wrap items-center justify-between gap-4 rounded-[22px] p-5">
                  <div className="flex items-center gap-3">
                    <Layers className="h-5 w-5 text-[#008A60] dark:text-[#34F5B5]" />
                    <span className="text-sm font-medium text-[#141413] dark:text-[#F4F1EA]">
                      {SOCIAL_LINKS.email}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      playKeyClick(soundEnabled);
                      onNavigate('notes');
                    }}
                    className="press-scale inline-flex items-center gap-2 rounded-xl bg-[#141413] px-4 py-2 text-xs font-semibold text-[#F4F1EA] dark:bg-[#34F5B5] dark:text-[#08090B] cursor-pointer"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    <span>Open Live V2 Notes &amp; Neural Graph</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
