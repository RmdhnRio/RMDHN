import { useState } from 'react';
import { AlertTriangle, CheckCircle2, RefreshCw, ShieldAlert, SlidersHorizontal } from 'lucide-react';
import { Locale } from '../i18n/translations';
import { ErrorSimState, FEATURED_TRADEOFFS } from '../data/optimizationData';
import { playHoverTick, playKeyClick } from '../utils/sound';

interface TradeoffErrorViewerProps {
  locale: Locale;
  soundEnabled: boolean;
}

const COPY: Record<
  Locale,
  {
    sectionLabel: string;
    sectionTitle: string;
    contextLabel: string;
    ownerLabel: string;
    prosLabel: string;
    constraintsLabel: string;
    approachA: string;
    approachB: string;
    errorTitle: string;
    errorHint: string;
    btnHealthy: string;
    btnWebgl: string;
    btnApi: string;
    recoverBtn: string;
    states: Record<
      ErrorSimState,
      {
        statusText: string;
        headline: string;
        detail: string;
        fallbackLine: string;
      }
    >;
  }
> = {
  en: {
    sectionLabel: 'Architecture & UI Tradeoff · Featured Repo Deep-Dive',
    sectionTitle: 'Decision Matrix & Error-State Simulator',
    contextLabel: 'Problem & Context',
    ownerLabel: 'Personal Responsibility',
    prosLabel: 'Why It Works',
    constraintsLabel: 'Tradeoffs & Constraints',
    approachA: 'Approach A (Chosen)',
    approachB: 'Approach B (Alternative)',
    errorTitle: 'Interactive Error-State Resilience',
    errorHint: 'Simulate runtime failures to inspect how RMDHN degrades gracefully without blank screens.',
    btnHealthy: 'Healthy State',
    btnWebgl: 'Simulate WebGL Lost',
    btnApi: 'Simulate API Timeout',
    recoverBtn: 'Recover & Retry',
    states: {
      healthy: {
        statusText: 'NOMINAL · ALL SYSTEMS READY',
        headline: 'Primary viewport and prerendered routes operating normally.',
        detail: 'Desktop WebGL context active with lazy chunking; Brief Mode & static HTML fallbacks standing by.',
        fallbackLine: 'State: 200 OK · Zero unhandled exceptions',
      },
      'webgl-lost': {
        statusText: 'SIMULATED FAULT · WEBGL CONTEXT LOST',
        headline: 'GPU context interrupted — switched cleanly to static ASCII + Brief layout.',
        detail: 'webglcontextlost event intercepted; canvas pauses rendering while preserving 100% access to Meishi, projects, and Resume PDF.',
        fallbackLine: 'Recovery: Auto-bind webglcontextrestored or continue seamlessly in Brief Mode',
      },
      'api-timeout': {
        statusText: 'SIMULATED FAULT · UPSTREAM 504 TIMEOUT',
        headline: 'External data source timed out — serving verified local archive automatically.',
        detail: 'AbortController cancels stalled fetch after 4.5s and hydrates UI from static curated notes without blocking interaction.',
        fallbackLine: 'Recovery: Non-destructive banner shown with manual Retry trigger',
      },
    },
  },
  id: {
    sectionLabel: 'Tradeoff Arsitektur & UI · Bedah Repo Utama',
    sectionTitle: 'Matriks Keputusan & Simulator Error-State',
    contextLabel: 'Masalah & Konteks',
    ownerLabel: 'Tanggung Jawab Pribadi',
    prosLabel: 'Alasan & Kelebihan',
    constraintsLabel: 'Tradeoff & Batasan',
    approachA: 'Pendekatan A (Dipilih)',
    approachB: 'Pendekatan B (Alternatif)',
    errorTitle: 'Simulasi Ketahanan Error-State',
    errorHint: 'Uji skenario kegagalan runtime untuk melihat bagaimana UI RMDHN tetap fungsional tanpa layar kosong.',
    btnHealthy: 'Kondisi Normal',
    btnWebgl: 'Simulasi WebGL Lost',
    btnApi: 'Simulasi API Timeout',
    recoverBtn: 'Pulihkan & Coba Lagi',
    states: {
      healthy: {
        statusText: 'NORMAL · SEMUA MODUL SIAP',
        headline: 'Viewport utama dan rute prerender berjalan lancar.',
        detail: 'Konteks WebGL desktop aktif via lazy loading; Brief Mode dan HTML statis siap sebagai cadangan.',
        fallbackLine: 'Status: 200 OK · Tidak ada exception tak tertangani',
      },
      'webgl-lost': {
        statusText: 'SIMULASI GANGGUAN · WEBGL CONTEXT LOST',
        headline: 'Konteks GPU terputus — beralih otomatis ke tata letak statis & Brief Mode.',
        detail: 'Event webglcontextlost ditangkap; kanvas berhenti tanpa crash sambil menjaga akses penuh ke Meishi, proyek, dan ekspor PDF.',
        fallbackLine: 'Pemulihan: Pasang ulang webglcontextrestored atau lanjut nyaman di Brief Mode',
      },
      'api-timeout': {
        statusText: 'SIMULASI GANGGUAN · UPSTREAM 504 TIMEOUT',
        headline: 'Sumber data eksternal timeout — menyajikan arsip lokal terkurasi secara otomatis.',
        detail: 'AbortController membatalkan request macet setelah 4,5 detik lalu menampilkan data lokal tanpa menghalangi interaksi pengguna.',
        fallbackLine: 'Pemulihan: Pemberitahuan non-destruktif disertai tombol Coba Lagi',
      },
    },
  },
  jp: {
    sectionLabel: '設計トレードオフ & UI · 代表リポジトリ詳細',
    sectionTitle: '意思決定比較 & エラー状態シミュレーター',
    contextLabel: '課題と背景',
    ownerLabel: '個人の担当範囲',
    prosLabel: '採用メリット',
    constraintsLabel: 'トレードオフ・制約',
    approachA: 'アプローチ A（採用）',
    approachB: 'アプローチ B（代替案）',
    errorTitle: 'インタラクティブ異常系・フォールバック検証',
    errorHint: '実行時障害を擬似発生させ、白画面にせず安全に縮退動作するUI設計を確認できます。',
    btnHealthy: '正常状態',
    btnWebgl: 'WebGL喪失を模擬',
    btnApi: 'APIタイムアウト模擬',
    recoverBtn: '復旧・再試行',
    states: {
      healthy: {
        statusText: '正常稼働 · 全モジュール準備完了',
        headline: 'メイン表示およびプリレンダールートは正常に動作しています。',
        detail: 'デスクトップWebGLは遅延読み込みで動作し、Briefモードと静的HTMLフォールバックを常時保持。',
        fallbackLine: 'ステータス: 200 OK · 未処理例外ゼロ',
      },
      'webgl-lost': {
        statusText: '擬似障害 · WEBGL コンテキスト喪失',
        headline: 'GPUコンテキスト中断を検知 — 静的ASCII＋Briefレイアウトへ安全切替。',
        detail: 'webglcontextlostを捕捉して描画を停止しつつ、名刺・プロジェクト・履歴書PDF操作を100%維持します。',
        fallbackLine: '復旧処理: webglcontextrestored待機 または Briefモードで継続閲覧',
      },
      'api-timeout': {
        statusText: '擬似障害 · 外部API 504タイムアウト',
        headline: '外部データ取得がタイムアウト — 検証済みローカルアーカイブへ自動切替。',
        detail: 'AbortControllerで4.5秒後に中断し、操作を妨げずにローカル検証データを安全に描画します。',
        fallbackLine: '復旧処理: 非破壊ステータス表示＋手動リトライボタンを提供',
      },
    },
  },
};

export function TradeoffErrorViewer({ locale, soundEnabled }: TradeoffErrorViewerProps) {
  const c = COPY[locale];
  const [decisionIdx, setDecisionIdx] = useState(0);
  const [selectedApproach, setSelectedApproach] = useState<'A' | 'B'>('A');
  const [simState, setSimState] = useState<ErrorSimState>('healthy');

  const decision = FEATURED_TRADEOFFS[decisionIdx] ?? FEATURED_TRADEOFFS[0];
  const activeOption = selectedApproach === 'A' ? decision.optionA : decision.optionB;
  const activeSim = c.states[simState];
  const isErrorSim = simState !== 'healthy';

  return (
    <div className="mt-8 space-y-6 border-t border-[#141413]/18 pt-7 dark:border-white/14">
      {/* Header + Decision Tabs */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#008A60] dark:text-[#34F5B5]">
            {c.sectionLabel}
          </p>
          <h4 className="mt-1.5 flex items-center gap-2 font-display text-lg font-extrabold uppercase tracking-[-0.02em] text-[#141413] dark:text-[#F4F1EA]">
            <SlidersHorizontal className="h-4 w-4 text-[#C9561E] dark:text-[#F47C3C]" strokeWidth={1.75} />
            <span>{c.sectionTitle}</span>
          </h4>
        </div>

        <div className="inline-flex flex-wrap gap-px border border-[#141413]/20 bg-[#141413]/20 dark:border-white/18 dark:bg-white/18">
          {FEATURED_TRADEOFFS.map((item, idx) => {
            const active = idx === decisionIdx;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  playHoverTick(soundEnabled);
                  setDecisionIdx(idx);
                  setSelectedApproach('A');
                }}
                className={`press-scale px-3.5 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.08em] whitespace-nowrap transition-[background-color,color] duration-150 cursor-pointer ${
                  active
                    ? 'bg-[#141413] text-[#F4F1EA] dark:bg-[#34F5B5] dark:text-[#08090B]'
                    : 'bg-[#FAF8F3] text-[#52504A] hover:bg-[#141413] hover:text-[#F4F1EA] dark:bg-[#0D1014] dark:text-[#9A9891] dark:hover:bg-[#F4F1EA] dark:hover:text-[#08090B]'
                }`}
              >
                0{idx + 1}. {item.id === 'seo-prerender-vs-ssr' ? 'SEO Prerender' : 'Dual-Mode 3D'}
              </button>
            );
          })}
        </div>
      </div>

      {/* Context & Honest Ownership Strip */}
      <div className="grid grid-cols-1 gap-px border border-[#141413]/15 bg-[#141413]/15 text-xs sm:grid-cols-2 dark:border-white/14 dark:bg-white/14">
        <div className="bg-[#FAF8F3] p-4 dark:bg-[#0D1014]">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#76736B] dark:text-[#848179]">
            {c.contextLabel}
          </span>
          <p className="mt-1.5 leading-relaxed text-[#52504A] dark:text-[#B9B5AA]">
            {decision.context[locale]}
          </p>
        </div>
        <div className="bg-[#FAF8F3] p-4 dark:bg-[#0D1014]">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#76736B] dark:text-[#848179]">
            {c.ownerLabel}
          </span>
          <p className="mt-1.5 leading-relaxed text-[#52504A] dark:text-[#B9B5AA]">
            {decision.responsibility[locale]}
          </p>
        </div>
      </div>

      {/* Approach A vs. Approach B Interactive Toggle */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <div className="inline-flex flex-wrap gap-px border border-[#141413]/20 bg-[#141413]/20 dark:border-white/18 dark:bg-white/18">
            <button
              type="button"
              onClick={() => {
                playHoverTick(soundEnabled);
                setSelectedApproach('A');
              }}
              className={`press-scale px-3.5 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.08em] whitespace-nowrap transition-[background-color,color] duration-150 cursor-pointer ${
                selectedApproach === 'A'
                  ? 'bg-[#008A60] text-[#F4F1EA] dark:bg-[#34F5B5] dark:text-[#08090B]'
                  : 'bg-[#FAF8F3] text-[#52504A] hover:text-[#141413] dark:bg-[#0D1014] dark:text-[#9A9891] dark:hover:text-[#F4F1EA]'
              }`}
            >
              {c.approachA}
            </button>
            <button
              type="button"
              onClick={() => {
                playHoverTick(soundEnabled);
                setSelectedApproach('B');
              }}
              className={`press-scale px-3.5 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.08em] whitespace-nowrap transition-[background-color,color] duration-150 cursor-pointer ${
                selectedApproach === 'B'
                  ? 'bg-[#C9561E] text-[#F4F1EA] dark:bg-[#F47C3C] dark:text-[#08090B]'
                  : 'bg-[#FAF8F3] text-[#52504A] hover:text-[#141413] dark:bg-[#0D1014] dark:text-[#9A9891] dark:hover:text-[#F4F1EA]'
              }`}
            >
              {c.approachB}
            </button>
          </div>

          <div>
            <div className="font-display text-base font-extrabold text-[#141413] dark:text-[#F4F1EA]">
              {activeOption.label[locale]}
            </div>
            <p className="mt-1 font-mono text-[11px] font-semibold text-[#008A60] dark:text-[#34F5B5]">
              {activeOption.verdict[locale]}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-[#52504A] dark:text-[#B9B5AA]">
              {activeOption.summary[locale]}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <div className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#008A60] dark:text-[#34F5B5]">
                {c.prosLabel}
              </div>
              <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#52504A] dark:text-[#B9B5AA]">
                {activeOption.pros[locale].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#008A60] dark:text-[#34F5B5]" strokeWidth={1.75} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <div className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#C9561E] dark:text-[#F47C3C]">
                {c.constraintsLabel}
              </div>
              <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#52504A] dark:text-[#B9B5AA]">
                {activeOption.constraints[locale].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C9561E] dark:text-[#F47C3C]" strokeWidth={1.75} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Static Readable Architecture Diagram Plate */}
        <div className="lcd-grid-bg flex flex-col justify-between border border-[#141413]/20 bg-[#ECE7DC]/80 p-4 dark:border-white/15 dark:bg-[#080A0D] lg:col-span-5">
          <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#76736B] dark:text-[#848179]">
            {decision.title[locale]}
          </div>
          <pre className="my-3 overflow-x-auto font-mono text-[10.5px] leading-[1.42] text-[#141413] dark:text-[#D9D5CA]">
            {activeOption.diagram}
          </pre>
          <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#76736B] dark:text-[#848179]">
            STATIC DIAGRAM // ZERO VIDEO REQUIRED
          </div>
        </div>
      </div>

      {/* Interactive Error-State Simulator */}
      <div className="border border-[#141413]/20 bg-[#ECE7DC]/45 p-4 sm:p-5 dark:border-white/15 dark:bg-[#0B0E12]">
        <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
          <div>
            <div className="flex items-center gap-2 font-display text-sm font-extrabold uppercase tracking-[-0.01em] text-[#141413] dark:text-[#F4F1EA]">
              <ShieldAlert className="h-4 w-4 text-[#C9561E] dark:text-[#F47C3C]" strokeWidth={1.75} />
              <span>{c.errorTitle}</span>
            </div>
            <p className="mt-0.5 text-xs text-[#52504A] dark:text-[#9A9891]">{c.errorHint}</p>
          </div>

          <div className="inline-flex flex-wrap gap-px border border-[#141413]/20 bg-[#141413]/20 dark:border-white/18 dark:bg-white/18">
            {(
              [
                { id: 'healthy', label: c.btnHealthy },
                { id: 'webgl-lost', label: c.btnWebgl },
                { id: 'api-timeout', label: c.btnApi },
              ] as const
            ).map((btn) => {
              const active = simState === btn.id;
              return (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => {
                    playKeyClick(soundEnabled);
                    setSimState(btn.id);
                  }}
                  className={`press-scale px-3 py-1.5 font-mono text-[10.5px] font-bold uppercase tracking-[0.08em] whitespace-nowrap transition-[background-color,color] duration-150 cursor-pointer ${
                    active
                      ? btn.id === 'healthy'
                        ? 'bg-[#008A60] text-[#F4F1EA] dark:bg-[#34F5B5] dark:text-[#08090B]'
                        : 'bg-[#C9561E] text-[#F4F1EA] dark:bg-[#F47C3C] dark:text-[#08090B]'
                      : 'bg-[#FAF8F3] text-[#52504A] hover:text-[#141413] dark:bg-[#0D1014] dark:text-[#9A9891] dark:hover:text-[#F4F1EA]'
                  }`}
                >
                  {btn.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Simulated Fault Response Box */}
        <div
          role="status"
          aria-live="polite"
          className={`mt-4 flex flex-col justify-between gap-4 border p-4 sm:flex-row sm:items-center ${
            isErrorSim
              ? 'border-[#C9561E]/45 bg-[#C9561E]/[0.07] dark:border-[#F47C3C]/45 dark:bg-[#F47C3C]/[0.09]'
              : 'border-[#008A60]/35 bg-[#008A60]/[0.06] dark:border-[#34F5B5]/35 dark:bg-[#34F5B5]/[0.07]'
          }`}
        >
          <div className="space-y-1">
            <div
              className={`font-mono text-[10.5px] font-bold uppercase tracking-[0.12em] ${
                isErrorSim
                  ? 'text-[#C9561E] dark:text-[#F47C3C]'
                  : 'text-[#008A60] dark:text-[#34F5B5]'
              }`}
            >
              {activeSim.statusText}
            </div>
            <div className="font-display text-sm font-bold text-[#141413] dark:text-[#F4F1EA]">
              {activeSim.headline}
            </div>
            <p className="text-xs leading-relaxed text-[#52504A] dark:text-[#B9B5AA]">
              {activeSim.detail}
            </p>
            <div className="font-mono text-[11px] text-[#76736B] dark:text-[#9A9891]">
              {activeSim.fallbackLine}
            </div>
          </div>

          {isErrorSim && (
            <button
              type="button"
              onClick={() => {
                playKeyClick(soundEnabled);
                setSimState('healthy');
              }}
              className="press-scale subtle-neon-ring inline-flex shrink-0 items-center gap-1.5 self-start border border-[#141413] bg-[#141413] px-3.5 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[#F4F1EA] hover:bg-[#008A60] hover:border-[#008A60] sm:self-center dark:border-[#F4F1EA] dark:bg-[#F4F1EA] dark:text-[#08090B] dark:hover:bg-[#34F5B5] dark:hover:border-[#34F5B5] whitespace-nowrap cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>{c.recoverBtn}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
