import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
} from 'react';
import { createPortal } from 'react-dom';
import {
  Headphones,
  ListMusic,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Crosshair,
  X,
} from 'lucide-react';
import { Locale } from '../i18n/translations';
import {
  AudioTranscriptCue,
  MENSETSU_AUDIO_PLAYLIST,
  TranscriptSpeaker,
  formatAudioTime,
} from '../data/mensetsuAudioData';
import { playHoverTick, playKeyClick } from '../utils/sound';

interface AudioNotePlayerCardProps {
  locale: Locale;
  isDark: boolean;
  soundEnabled: boolean;
}

const SPEED_OPTIONS = [0.75, 1, 1.25, 1.5, 1.75, 2] as const;

const UI_COPY: Record<
  Locale,
  {
    readAlongTitle: string;
    expandFullscreen: string;
    exitFullscreen: string;
    play: string;
    pause: string;
    rewind15: string;
    forward15: string;
    speedLabel: string;
    mute: string;
    unmute: string;
    syncToAudio: string;
    following: string;
    scrubLabel: string;
    clickLineHint: string;
    turnLabel: string;
    audioError: string;
    visualizerLabel: string;
    playlistTitle: string;
    tracksLabel: string;
    prevTrack: string;
    nextTrack: string;
    defaultBadge: string;
    nowPlaying: string;
    selectedTrack: string;
  }
> = {
  en: {
    readAlongTitle: 'Read Along · Synchronized Transcript',
    expandFullscreen: 'Open fullscreen Read Along',
    exitFullscreen: 'Close fullscreen Read Along',
    play: 'Play audio note',
    pause: 'Pause audio note',
    rewind15: 'Rewind 15 seconds',
    forward15: 'Forward 15 seconds',
    speedLabel: 'Playback speed',
    mute: 'Mute audio',
    unmute: 'Unmute audio',
    syncToAudio: 'Sync to audio',
    following: 'Synced',
    scrubLabel: 'Audio timeline',
    clickLineHint: 'Select any line to jump directly to that timestamp',
    turnLabel: 'Segment',
    audioError: 'Audio stream could not be loaded. Please refresh and try again.',
    visualizerLabel: 'Live audio spectrum visualizer',
    playlistTitle: 'Playlist · Mensetsu Drills',
    tracksLabel: 'tracks',
    prevTrack: 'Previous track',
    nextTrack: 'Next track',
    defaultBadge: 'Default',
    nowPlaying: 'Now Playing',
    selectedTrack: 'Active',
  },
  id: {
    readAlongTitle: 'Read Along · Transkrip Sinkron',
    expandFullscreen: 'Buka mode layar penuh',
    exitFullscreen: 'Tutup mode layar penuh',
    play: 'Putar catatan audio',
    pause: 'Jeda catatan audio',
    rewind15: 'Mundur 15 detik',
    forward15: 'Maju 15 detik',
    speedLabel: 'Kecepatan putar',
    mute: 'Bisukan audio',
    unmute: 'Aktifkan suara',
    syncToAudio: 'Ikuti audio',
    following: 'Sinkron',
    scrubLabel: 'Linimasa audio',
    clickLineHint: 'Klik baris mana saja untuk langsung melompat ke detik tersebut',
    turnLabel: 'Segmen',
    audioError: 'File audio gagal dimuat. Silakan muat ulang halaman dan coba lagi.',
    visualizerLabel: 'Visualizer spektrum audio langsung',
    playlistTitle: 'Playlist · Latihan Mensetsu',
    tracksLabel: 'audio',
    prevTrack: 'Audio sebelumnya',
    nextTrack: 'Audio berikutnya',
    defaultBadge: 'Default',
    nowPlaying: 'Sedang Diputar',
    selectedTrack: 'Aktif',
  },
  jp: {
    readAlongTitle: 'リード・アロング · 同期トランスクリプト',
    expandFullscreen: 'フルスクリーンで表示',
    exitFullscreen: 'フルスクリーンを閉じる',
    play: '音声を再生',
    pause: '一時停止',
    rewind15: '15秒戻る',
    forward15: '15秒進む',
    speedLabel: '再生速度',
    mute: 'ミュート',
    unmute: 'ミュート解除',
    syncToAudio: '音声に同期',
    following: '同期中',
    scrubLabel: '再生位置シークバー',
    clickLineHint: '各行をクリックするとそのタイミングから再生します',
    turnLabel: 'パート',
    audioError: '音声ファイルを読み込めませんでした。ページを再読み込みしてお試しください。',
    visualizerLabel: 'リアルタイム音声ビジュアライザー',
    playlistTitle: 'プレイリスト · 面接ドリル',
    tracksLabel: 'トラック',
    prevTrack: '前のトラック',
    nextTrack: '次のトラック',
    defaultBadge: 'デフォルト',
    nowPlaying: '再生中',
    selectedTrack: '選択中',
  },
};

function findActiveCueIndex(cues: AudioTranscriptCue[], time: number): number {
  if (cues.length === 0) return -1;
  // Exact containment first
  for (let i = 0; i < cues.length; i += 1) {
    if (time >= cues[i].start && time <= cues[i].end) {
      return i;
    }
  }
  // During tiny inter-cue silences, hold the most recently spoken cue
  for (let i = cues.length - 1; i >= 0; i -= 1) {
    if (time > cues[i].end) {
      return i;
    }
  }
  return 0;
}

interface AudioBarVisualizerProps {
  analyserRef: MutableRefObject<AnalyserNode | null>;
  audioRef: MutableRefObject<HTMLAudioElement | null>;
  isPlaying: boolean;
  isDark: boolean;
  compact?: boolean;
  label: string;
}

function AudioBarVisualizer({
  analyserRef,
  audioRef,
  isPlaying,
  isDark,
  compact = false,
  label,
}: AudioBarVisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const smoothedRef = useRef<Float32Array>(new Float32Array(48));
  const freqBufferRef = useRef<Uint8Array<ArrayBuffer> | null>(null);
  const sizeRef = useRef({ width: 0, height: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const updateSize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.floor(rect.width));
      const h = Math.max(1, Math.floor(rect.height));
      sizeRef.current = { width: w, height: h };
      if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
      }
    };

    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(canvas);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let active = true;

    const drawFrame = (now: number) => {
      if (!active) return;

      const { width, height } = sizeRef.current;
      if (width > 0 && height > 0) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, width, height);

        const barCount = compact
          ? Math.max(20, Math.min(40, Math.floor(width / 10)))
          : Math.max(24, Math.min(48, Math.floor(width / 11)));

        if (smoothedRef.current.length !== barCount) {
          smoothedRef.current = new Float32Array(barCount);
        }

        const smoothed = smoothedRef.current;
        const analyser = analyserRef.current;
        let hasLiveSignal = false;

        if (analyser && isPlaying && !reducedMotion) {
          const binCount = analyser.frequencyBinCount;
          if (!freqBufferRef.current || freqBufferRef.current.length !== binCount) {
            freqBufferRef.current = new Uint8Array(new ArrayBuffer(binCount));
          }
          analyser.getByteFrequencyData(freqBufferRef.current);

          let sum = 0;
          for (let k = 0; k < Math.min(binCount, 42); k += 1) {
            sum += freqBufferRef.current[k];
          }
          hasLiveSignal = sum > 8;
        }

        const audioTime = audioRef.current?.currentTime ?? 0;
        const t = now * 0.004 + audioTime * 3.1;

        for (let i = 0; i < barCount; i += 1) {
          const normX = barCount > 1 ? i / (barCount - 1) : 0.5;
          // Subtle arch envelope so speech energy feels balanced visually
          const arch = 0.65 + 0.35 * Math.sin(normX * Math.PI);
          let target = 0.07;

          if (isPlaying) {
            if (reducedMotion) {
              target = 0.22 + 0.34 * Math.abs(Math.sin(i * 0.65 + 0.4)) * arch;
            } else if (hasLiveSignal && freqBufferRef.current) {
              // Map bar index across vocal-rich lower-mid spectrum bins (1..44)
              const maxBin = Math.min(freqBufferRef.current.length - 1, 44);
              const binIdx = Math.max(1, Math.min(maxBin, Math.floor(1 + normX * (maxBin - 1))));
              const prevBin = freqBufferRef.current[Math.max(0, binIdx - 1)] ?? 0;
              const curBin = freqBufferRef.current[binIdx] ?? 0;
              const nextBin = freqBufferRef.current[Math.min(maxBin, binIdx + 1)] ?? 0;
              const avg = (prevBin * 0.25 + curBin * 0.5 + nextBin * 0.25) / 255;
              target = Math.max(0.1, Math.min(1, Math.pow(avg, 0.88) * 1.08 * arch));
            } else {
              // Graceful synchronized fallback when WebAudio analyser is muted/suspended
              const waveA = Math.sin(t * 1.45 + i * 0.48);
              const waveB = Math.cos(t * 2.3 - i * 0.31);
              const waveC = Math.sin(t * 0.8 + i * 0.17);
              const energy = Math.abs(waveA * 0.5 + waveB * 0.32 + waveC * 0.18);
              target = Math.max(0.12, Math.min(0.92, (0.18 + energy * 0.78) * arch));
            }
          } else {
            // Calm resting studio meter silhouette synced to subtle static cadence
            const restShape = 0.08 + 0.08 * Math.abs(Math.sin(i * 0.52 + 0.8)) * arch;
            target = restShape;
          }

          const current = smoothed[i];
          const lerpRate = target > current ? 0.36 : 0.16;
          smoothed[i] = current + (target - current) * lerpRate;
        }

        // Theme-aware color palette matching White Bone (Light) & Obsidian Emerald-to-Amber (Dark)
        const barGradient = ctx.createLinearGradient(0, 0, width, 0);
        if (isDark) {
          barGradient.addColorStop(0, '#34F5B5');
          barGradient.addColorStop(0.58, '#10B981');
          barGradient.addColorStop(1, '#F47C3C');
        } else {
          barGradient.addColorStop(0, '#008A60');
          barGradient.addColorStop(0.58, '#059669');
          barGradient.addColorStop(1, '#C9561E');
        }

        const slotColor = isDark
          ? 'rgba(244, 241, 234, 0.075)'
          : 'rgba(20, 20, 19, 0.075)';

        const gap = compact ? 3 : 4;
        const barWidth = Math.max(2.5, (width - gap * (barCount - 1)) / barCount);
        const radius = Math.min(barWidth / 2, 3);
        const padY = compact ? 3 : 4;
        const usableH = Math.max(6, height - padY * 2);

        for (let i = 0; i < barCount; i += 1) {
          const x = i * (barWidth + gap);
          const barH = Math.max(3, smoothed[i] * usableH);
          const y = height - padY - barH;

          // Subtle background calibration track
          ctx.fillStyle = slotColor;
          ctx.beginPath();
          ctx.roundRect(x, padY, barWidth, usableH, radius);
          ctx.fill();

          // Live synchronized bar
          ctx.fillStyle = barGradient;
          ctx.globalAlpha = isPlaying ? 0.94 : 0.42;
          ctx.beginPath();
          ctx.roundRect(x, y, barWidth, barH, radius);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }

      if (isPlaying && !reducedMotion) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    // Always draw at least one immediate frame (handles pause + instant Light/Dark theme swaps)
    rafId = window.requestAnimationFrame(drawFrame);

    return () => {
      active = false;
      window.cancelAnimationFrame(rafId);
    };
  }, [analyserRef, audioRef, compact, isDark, isPlaying]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={label}
      className={`block w-full ${compact ? 'h-8' : 'h-14 sm:h-16'}`}
    />
  );
}

interface SpeedPickerProps {
  playbackRate: number;
  onSelect: (rate: number) => void;
  label: string;
  soundEnabled: boolean;
}

function SpeedPicker({ playbackRate, onSelect, label, soundEnabled }: SpeedPickerProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown, true);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`${label}: ${playbackRate}x`}
        onClick={() => {
          playHoverTick(soundEnabled);
          setOpen((prev) => !prev);
        }}
        className="press-scale subtle-neon-ring inline-flex h-10 min-w-[46px] items-center justify-center border border-[#141413]/25 bg-[#FAF8F3] px-2.5 font-mono text-xs font-bold tabular-nums text-[#141413] transition-[background-color,color,border-color] duration-150 hover:border-[#141413] hover:bg-[#141413] hover:text-[#F4F1EA] dark:border-white/20 dark:bg-[#141820] dark:text-[#F4F1EA] dark:hover:border-[#34F5B5] dark:hover:bg-[#34F5B5] dark:hover:text-[#08090B] cursor-pointer"
      >
        {playbackRate}x
      </button>

      {open && (
        <div
          role="menu"
          aria-label={label}
          className="absolute bottom-full left-0 z-30 mb-2 w-24 origin-bottom-left border border-[#141413]/25 bg-[#FAF8F3] p-1 shadow-[0_14px_32px_-8px_rgba(20,20,19,0.22)] dark:border-white/20 dark:bg-[#11151B] dark:shadow-[0_18px_38px_-8px_rgba(0,0,0,0.72)]"
        >
          {SPEED_OPTIONS.map((rate) => {
            const selected = Math.abs(playbackRate - rate) < 0.01;
            return (
              <button
                key={rate}
                type="button"
                role="menuitemradio"
                aria-checked={selected}
                onClick={() => {
                  playKeyClick(soundEnabled);
                  onSelect(rate);
                  setOpen(false);
                }}
                className={`press-scale flex w-full items-center justify-between px-2.5 py-1.5 font-mono text-xs font-bold tabular-nums cursor-pointer ${
                  selected
                    ? 'bg-[#141413] text-[#F4F1EA] dark:bg-[#34F5B5] dark:text-[#08090B]'
                    : 'text-[#52504A] hover:bg-[#141413]/[0.06] hover:text-[#141413] dark:text-[#B9B5AA] dark:hover:bg-white/[0.08] dark:hover:text-[#F4F1EA]'
                }`}
              >
                <span>{rate}x</span>
                {selected && <span aria-hidden="true">■</span>}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

interface ReadAlongTranscriptProps {
  trackId: string;
  cues: AudioTranscriptCue[];
  speakerLabels: Record<TranscriptSpeaker, string>;
  activeCueIndex: number;
  fullscreen?: boolean;
  autoFollow: boolean;
  onUserManualScroll: () => void;
  onSelectCue: (cue: AudioTranscriptCue) => void;
}

function ReadAlongTranscript({
  trackId,
  cues,
  speakerLabels,
  activeCueIndex,
  fullscreen = false,
  autoFollow,
  onUserManualScroll,
  onSelectCue,
}: ReadAlongTranscriptProps) {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);

  // Reset transcript scroll cleanly whenever user switches playlist tracks
  useEffect(() => {
    itemRefs.current = [];
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [trackId]);

  // Auto-scroll ONLY inside the transcript scroll container (never hijacks page scroll)
  useEffect(() => {
    if (!autoFollow || activeCueIndex < 0) return;
    const container = scrollContainerRef.current;
    const activeEl = itemRefs.current[activeCueIndex];
    if (!container || !activeEl) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const containerRect = container.getBoundingClientRect();
    const elRect = activeEl.getBoundingClientRect();
    const currentOffset = elRect.top - containerRect.top + container.scrollTop;
    // Place active cue optically around upper-third of the viewport for comfortable reading ahead
    const targetTop = Math.max(0, currentOffset - container.clientHeight * (fullscreen ? 0.3 : 0.26));

    container.scrollTo({
      top: targetTop,
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  }, [activeCueIndex, autoFollow, fullscreen, trackId]);

  return (
    <div
      ref={scrollContainerRef}
      data-lenis-prevent
      onWheel={onUserManualScroll}
      onTouchMove={onUserManualScroll}
      className={`overflow-y-auto overscroll-contain scroll-smooth ${
        fullscreen
          ? 'flex-1 px-4 py-6 sm:px-8 sm:py-10 md:px-12'
          : 'h-[320px] px-3 py-3 sm:h-[370px] sm:px-4 sm:py-4 lg:h-[400px]'
      }`}
    >
      <div
        className={`mx-auto ${
          fullscreen ? 'w-full max-w-3xl space-y-5 pb-28 sm:space-y-7 lg:max-w-4xl' : 'space-y-2.5 pb-12'
        }`}
      >
        {cues.map((cue, index) => {
          const isActive = index === activeCueIndex;
          const isPast = index < activeCueIndex;
          const isInterviewer = cue.speaker === 'interviewer';

          return (
            <button
              key={cue.id}
              ref={(el) => {
                itemRefs.current[index] = el;
              }}
              type="button"
              onClick={() => onSelectCue(cue)}
              aria-current={isActive ? 'true' : undefined}
              className={`subtle-neon-ring group relative block w-full text-start transition-[background-color,border-color,opacity,transform] duration-200 ease-out cursor-pointer ${
                fullscreen
                  ? `border-l-2 px-4 py-3.5 sm:px-6 sm:py-4 ${
                      isActive
                        ? isInterviewer
                          ? 'border-l-[#C9561E] bg-[#C9561E]/[0.07] dark:border-l-[#F47C3C] dark:bg-[#F47C3C]/[0.09]'
                          : 'border-l-[#008A60] bg-[#008A60]/[0.07] dark:border-l-[#34F5B5] dark:bg-[#34F5B5]/[0.09]'
                        : 'border-l-transparent hover:bg-[#141413]/[0.04] dark:hover:bg-white/[0.04]'
                    }`
                  : `border-l-2 px-3.5 py-3 ${
                      isActive
                        ? isInterviewer
                          ? 'border-l-[#C9561E] bg-[#C9561E]/[0.08] dark:border-l-[#F47C3C] dark:bg-[#F47C3C]/[0.1]'
                          : 'border-l-[#008A60] bg-[#008A60]/[0.08] dark:border-l-[#34F5B5] dark:bg-[#34F5B5]/[0.1]'
                        : 'border-l-transparent hover:bg-[#141413]/[0.035] dark:hover:bg-white/[0.04]'
                    }`
              }`}
            >
              {/* Timestamp & Speaker Row (Spotify Read-Along metadata cadence) */}
              <div className="mb-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[11px] sm:text-xs">
                <span
                  className={`tabular-nums font-medium ${
                    isActive
                      ? 'text-[#141413] dark:text-[#F4F1EA]'
                      : 'text-[#76736B] dark:text-[#848179]'
                  }`}
                >
                  {formatAudioTime(cue.start)}
                </span>
                <span aria-hidden="true" className="text-[#76736B]/60 dark:text-[#848179]/60">
                  ·
                </span>
                <span
                  className={`font-semibold ${
                    isInterviewer
                      ? isActive
                        ? 'text-[#C9561E] dark:text-[#F47C3C]'
                        : 'text-[#C9561E]/70 dark:text-[#F47C3C]/70'
                      : isActive
                      ? 'text-[#008A60] dark:text-[#34F5B5]'
                      : 'text-[#008A60]/70 dark:text-[#34F5B5]/70'
                  }`}
                >
                  {speakerLabels[cue.speaker]}
                </span>
              </div>

              {/* Japanese Transcript Text (whole active cue card highlighted) */}
              <p
                lang="ja"
                className={`[font-family:var(--font-jp)] [text-wrap:pretty] transition-[color,opacity] duration-200 ${
                  fullscreen
                    ? isActive
                      ? 'text-[clamp(1.18rem,3.3vw,1.95rem)] font-bold leading-[1.68] tracking-[-0.01em]'
                      : 'text-[clamp(1.02rem,2.4vw,1.5rem)] font-semibold leading-[1.68]'
                    : isActive
                    ? 'text-[clamp(0.95rem,1.5vw,1.1rem)] font-bold leading-[1.68]'
                    : 'text-[clamp(0.875rem,1.25vw,0.975rem)] font-medium leading-[1.65]'
                } ${
                  isActive
                    ? 'text-[#141413] dark:text-[#F4F1EA]'
                    : isPast
                    ? 'text-[#141413]/56 group-hover:text-[#141413]/85 dark:text-[#F4F1EA]/52 dark:group-hover:text-[#F4F1EA]/85'
                    : 'text-[#141413]/46 group-hover:text-[#141413]/82 dark:text-[#F4F1EA]/44 dark:group-hover:text-[#F4F1EA]/82'
                }`}
              >
                {cue.text}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function AudioNotePlayerCard({
  locale,
  isDark,
  soundEnabled,
}: AudioNotePlayerCardProps) {
  const copy = UI_COPY[locale];
  const tracks = MENSETSU_AUDIO_PLAYLIST;

  // TechnoPro IT (index 0) is selected by default on initial mount
  const [activeTrackIndex, setActiveTrackIndex] = useState(0);
  const note = tracks[activeTrackIndex] ?? tracks[0];

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceConnectedRef = useRef(false);
  const expandBtnRef = useRef<HTMLButtonElement | null>(null);
  const closeFullscreenBtnRef = useRef<HTMLButtonElement | null>(null);
  const pendingAutoPlayRef = useRef(false);
  const prevTrackIdRef = useRef(note.id);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(note.durationSec);
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [isMuted, setIsMuted] = useState(false);
  const [showRemaining, setShowRemaining] = useState(false);
  const [autoFollow, setAutoFollow] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [loadError, setLoadError] = useState(false);

  const playbackRateRef = useRef(playbackRate);
  const isMutedRef = useRef(isMuted);
  playbackRateRef.current = playbackRate;
  isMutedRef.current = isMuted;

  const activeCueIndex = useMemo(
    () => findActiveCueIndex(note.cues, currentTime),
    [note.cues, currentTime]
  );

  // Lazily wire Web Audio AnalyserNode on first playback gesture
  const ensureAudioAnalyser = useCallback(() => {
    const audioEl = audioRef.current;
    if (!audioEl || sourceConnectedRef.current) {
      if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
        audioCtxRef.current.resume().catch(() => {});
      }
      return;
    }

    try {
      const AudioContextCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioContextCtor) return;

      const ctx = new AudioContextCtor();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 128;
      analyser.smoothingTimeConstant = 0.82;

      const source = ctx.createMediaElementSource(audioEl);
      source.connect(analyser);
      analyser.connect(ctx.destination);

      audioCtxRef.current = ctx;
      analyserRef.current = analyser;
      sourceConnectedRef.current = true;
    } catch {
      // Fallback visualizer runs cleanly even if Web Audio API is unavailable
    }
  }, []);

  // Cleanup AudioContext on unmount
  useEffect(() => {
    return () => {
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  // 60fps currentTime sync while playing for buttery Spotify Read-Along word progression
  useEffect(() => {
    if (!isPlaying) return;
    let rafId = 0;
    const tick = () => {
      const audioEl = audioRef.current;
      if (audioEl) {
        setCurrentTime(audioEl.currentTime);
      }
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isPlaying]);

  const togglePlayPause = useCallback(async () => {
    const audioEl = audioRef.current;
    if (!audioEl) return;

    playKeyClick(soundEnabled);
    setLoadError(false);

    if (audioEl.paused) {
      ensureAudioAnalyser();
      if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
        await audioCtxRef.current.resume().catch(() => {});
      }
      try {
        await audioEl.play();
      } catch {
        setLoadError(true);
      }
    } else {
      audioEl.pause();
    }
  }, [ensureAudioAnalyser, soundEnabled]);

  // Reload the single shared <audio> element cleanly whenever the user switches tracks
  useEffect(() => {
    if (prevTrackIdRef.current === note.id) return;
    prevTrackIdRef.current = note.id;

    const audioEl = audioRef.current;
    if (!audioEl) return;

    audioEl.pause();
    audioEl.currentTime = 0;
    audioEl.load();
    audioEl.playbackRate = playbackRateRef.current;
    audioEl.muted = isMutedRef.current;

    if (pendingAutoPlayRef.current) {
      pendingAutoPlayRef.current = false;
      ensureAudioAnalyser();
      if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
        audioCtxRef.current.resume().catch(() => {});
      }
      audioEl.play().catch(() => {
        setIsPlaying(false);
      });
    } else {
      setIsPlaying(false);
    }
  }, [ensureAudioAnalyser, note.audioSrc, note.id]);

  const handleSelectTrack = useCallback(
    (index: number) => {
      if (index < 0 || index >= tracks.length) return;
      if (index === activeTrackIndex) {
        void togglePlayPause();
        return;
      }
      playKeyClick(soundEnabled);
      pendingAutoPlayRef.current = true;
      setLoadError(false);
      setAutoFollow(true);
      setCurrentTime(0);
      setDuration(tracks[index].durationSec);
      setActiveTrackIndex(index);
    },
    [activeTrackIndex, soundEnabled, togglePlayPause, tracks]
  );

  const handleStepTrack = useCallback(
    (delta: number) => {
      if (tracks.length <= 1) return;
      const nextIndex = (activeTrackIndex + delta + tracks.length) % tracks.length;
      handleSelectTrack(nextIndex);
    },
    [activeTrackIndex, handleSelectTrack, tracks.length]
  );

  const seekTo = useCallback(
    (targetSec: number, shouldPlay = false) => {
      const audioEl = audioRef.current;
      if (!audioEl) return;
      const safeMax = Number.isFinite(audioEl.duration) && audioEl.duration > 0 ? audioEl.duration : duration;
      const clamped = Math.max(0, Math.min(safeMax, targetSec));
      audioEl.currentTime = clamped;
      setCurrentTime(clamped);

      if (shouldPlay) {
        ensureAudioAnalyser();
        if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
          audioCtxRef.current.resume().catch(() => {});
        }
        audioEl.play().catch(() => {});
      }
    },
    [duration, ensureAudioAnalyser]
  );

  const skipBy = useCallback(
    (delta: number) => {
      playHoverTick(soundEnabled);
      const current = audioRef.current?.currentTime ?? currentTime;
      seekTo(current + delta, false);
    },
    [currentTime, seekTo, soundEnabled]
  );

  const handleSpeedChange = useCallback((rate: number) => {
    setPlaybackRate(rate);
    if (audioRef.current) {
      audioRef.current.playbackRate = rate;
    }
  }, []);

  const toggleMute = useCallback(() => {
    playHoverTick(soundEnabled);
    setIsMuted((prev) => {
      const next = !prev;
      if (audioRef.current) {
        audioRef.current.muted = next;
      }
      return next;
    });
  }, [soundEnabled]);

  const handleSelectCue = useCallback(
    (cue: AudioTranscriptCue) => {
      playHoverTick(soundEnabled);
      setAutoFollow(true);
      seekTo(cue.start, true);
    },
    [seekTo, soundEnabled]
  );

  const handleUserManualScroll = useCallback(() => {
    setAutoFollow((prev) => (prev ? false : prev));
  }, []);

  const openFullscreen = useCallback(() => {
    playKeyClick(soundEnabled);
    setIsFullscreen(true);
  }, [soundEnabled]);

  const closeFullscreen = useCallback(() => {
    playHoverTick(soundEnabled);
    setIsFullscreen(false);
    window.requestAnimationFrame(() => {
      expandBtnRef.current?.focus();
    });
  }, [soundEnabled]);

  // Body scroll lock, Escape dismissal, Space/Arrow keyboard transport in Fullscreen Read Along
  useEffect(() => {
    if (!isFullscreen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.requestAnimationFrame(() => {
      closeFullscreenBtnRef.current?.focus();
    });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeFullscreen();
        return;
      }
      const target = e.target as HTMLElement | null;
      const isInteractiveTarget =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'BUTTON' ||
          target.tagName === 'SELECT');

      if (e.key === ' ' && !isInteractiveTarget) {
        e.preventDefault();
        void togglePlayPause();
      } else if (e.key === 'ArrowLeft' && target?.tagName !== 'INPUT') {
        e.preventDefault();
        skipBy(-5);
      } else if (e.key === 'ArrowRight' && target?.tagName !== 'INPUT') {
        e.preventDefault();
        skipBy(5);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [closeFullscreen, isFullscreen, skipBy, togglePlayPause]);

  const progressPercent = duration > 0 ? Math.min(100, Math.max(0, (currentTime / duration) * 100)) : 0;
  const remainingTime = Math.max(0, duration - currentTime);

  const renderTransportControls = (compactLayout: boolean) => (
    <div className="space-y-3">
      {/* Precision Scrubbable Progress Bar */}
      <div className="space-y-1.5">
        <div className="group relative flex h-6 items-center">
          <div className="h-1.5 w-full overflow-hidden bg-[#141413]/14 transition-[height] duration-150 group-hover:h-2 dark:bg-white/14">
            <div
              className="h-full bg-gradient-to-r from-[#008A60] via-[#10B981] to-[#C9561E] dark:from-[#34F5B5] dark:via-[#10B981] dark:to-[#F47C3C]"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          {/* Visual Scrubber Thumb (Sharp Square) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 border-2 border-[#F4F1EA] bg-[#141413] transition-transform duration-150 group-hover:scale-110 dark:border-[#08090B] dark:bg-[#34F5B5]"
            style={{ left: `${progressPercent}%` }}
          />
          <input
            type="range"
            min={0}
            max={duration}
            step={0.1}
            value={Math.min(currentTime, duration)}
            aria-label={copy.scrubLabel}
            aria-valuetext={`${formatAudioTime(currentTime)} / ${formatAudioTime(duration)}`}
            onChange={(e) => seekTo(Number(e.target.value), false)}
            className="subtle-neon-ring absolute inset-0 h-full w-full cursor-pointer opacity-0"
          />
        </div>

        <div className="flex items-center justify-between font-mono text-[11px] tabular-nums text-[#76736B] dark:text-[#848179]">
          <span>{formatAudioTime(currentTime)}</span>
          <button
            type="button"
            onClick={() => {
              playHoverTick(soundEnabled);
              setShowRemaining((prev) => !prev);
            }}
            className="subtle-neon-ring px-1 py-0.5 text-[#76736B] hover:text-[#141413] dark:text-[#848179] dark:hover:text-[#F4F1EA] cursor-pointer"
          >
            {showRemaining ? `-${formatAudioTime(remainingTime)}` : formatAudioTime(duration)}
          </button>
        </div>
      </div>

      {/* Transport Buttons Row */}
      <div className="flex items-center justify-between gap-2">
        {/* Left: Playback Speed Control */}
        <div className="flex items-center gap-1.5">
          <SpeedPicker
            playbackRate={playbackRate}
            onSelect={handleSpeedChange}
            label={copy.speedLabel}
            soundEnabled={soundEnabled}
          />
        </div>

        {/* Center: -15s / Play-Pause / +15s */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => skipBy(-15)}
            aria-label={copy.rewind15}
            className="press-scale subtle-neon-ring inline-flex h-11 w-11 flex-col items-center justify-center gap-0.5 border border-[#141413]/22 text-[#52504A] hover:border-[#141413] hover:bg-[#141413] hover:text-[#F4F1EA] dark:border-white/18 dark:text-[#B9B5AA] dark:hover:border-[#F4F1EA] dark:hover:bg-[#F4F1EA] dark:hover:text-[#08090B] cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" strokeWidth={1.75} />
            <span className="font-mono text-[9px] font-bold tabular-nums leading-none">
              15
            </span>
          </button>

          <button
            type="button"
            onClick={() => void togglePlayPause()}
            aria-label={isPlaying ? copy.pause : copy.play}
            className={`press-scale subtle-neon-ring inline-flex items-center justify-center border border-[#141413] bg-[#141413] text-[#F4F1EA] hover:border-[#008A60] hover:bg-[#008A60] dark:border-[#34F5B5] dark:bg-[#34F5B5] dark:text-[#08090B] dark:hover:border-[#F4F1EA] dark:hover:bg-[#F4F1EA] cursor-pointer ${
              compactLayout ? 'h-12 w-12' : 'h-13 w-13'
            }`}
          >
            {isPlaying ? (
              <Pause className="h-5 w-5 fill-current" strokeWidth={2} />
            ) : (
              <Play className="h-5 w-5 translate-x-[1px] fill-current" strokeWidth={2} />
            )}
          </button>

          <button
            type="button"
            onClick={() => skipBy(15)}
            aria-label={copy.forward15}
            className="press-scale subtle-neon-ring inline-flex h-11 w-11 flex-col items-center justify-center gap-0.5 border border-[#141413]/22 text-[#52504A] hover:border-[#141413] hover:bg-[#141413] hover:text-[#F4F1EA] dark:border-white/18 dark:text-[#B9B5AA] dark:hover:border-[#F4F1EA] dark:hover:bg-[#F4F1EA] dark:hover:text-[#08090B] cursor-pointer"
          >
            <RotateCw className="h-4 w-4" strokeWidth={1.75} />
            <span className="font-mono text-[9px] font-bold tabular-nums leading-none">
              15
            </span>
          </button>
        </div>

        {/* Right: Mute + Sync Action */}
        <div className="flex items-center gap-1.5">
          {!autoFollow && (
            <button
              type="button"
              onClick={() => {
                playHoverTick(soundEnabled);
                setAutoFollow(true);
              }}
              aria-label={copy.syncToAudio}
              className="press-scale subtle-neon-ring inline-flex h-10 items-center gap-1.5 border border-[#008A60] bg-[#008A60]/12 px-2.5 font-mono text-[11px] font-bold uppercase text-[#008A60] hover:bg-[#008A60] hover:text-[#F4F1EA] dark:border-[#34F5B5] dark:bg-[#34F5B5]/12 dark:text-[#34F5B5] dark:hover:bg-[#34F5B5] dark:hover:text-[#08090B] cursor-pointer"
            >
              <Crosshair className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span className="hidden sm:inline">{copy.syncToAudio}</span>
            </button>
          )}

          <button
            type="button"
            onClick={toggleMute}
            aria-label={isMuted ? copy.unmute : copy.mute}
            className="press-scale subtle-neon-ring inline-flex h-10 w-10 items-center justify-center border border-[#141413]/22 text-[#52504A] hover:border-[#141413] hover:bg-[#141413] hover:text-[#F4F1EA] dark:border-white/18 dark:text-[#B9B5AA] dark:hover:border-[#F4F1EA] dark:hover:bg-[#F4F1EA] dark:hover:text-[#08090B] cursor-pointer"
          >
            {isMuted ? (
              <VolumeX className="h-4 w-4 text-[#C9561E] dark:text-[#F47C3C]" strokeWidth={1.75} />
            ) : (
              <Volume2 className="h-4 w-4" strokeWidth={1.75} />
            )}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Single persistent <audio> element shared across inline card & fullscreen Read-Along */}
      <audio
        ref={audioRef}
        src={note.audioSrc}
        preload="metadata"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => {
          setIsPlaying(false);
          setCurrentTime(duration);
        }}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => {
          const d = e.currentTarget.duration;
          if (Number.isFinite(d) && d > 0) setDuration(d);
          e.currentTarget.playbackRate = playbackRate;
          e.currentTarget.muted = isMuted;
        }}
        onError={() => setLoadError(true)}
      />

      {/* Dedicated Audio Note Card on Notes Page */}
      <article className="border border-[#141413]/22 bg-[#FAF8F3] p-5 sm:p-7 dark:border-white/18 dark:bg-[#0D1014]">
        {/* Top Metadata & Fullscreen Action Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-[#141413]/15 pb-5 sm:flex-row sm:items-start dark:border-white/12">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-xs">
              <span className="inline-flex items-center gap-1.5 font-bold text-[#008A60] dark:text-[#34F5B5]">
                <Headphones className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>{note.code}</span>
              </span>
              <span aria-hidden="true" className="text-[#76736B] dark:text-[#848179]">
                //
              </span>
              <span className="font-semibold text-[#C9561E] dark:text-[#F47C3C]">
                {note.language}
              </span>
              <span aria-hidden="true" className="text-[#76736B] dark:text-[#848179]">
                //
              </span>
              <span className="tabular-nums text-[#76736B] dark:text-[#848179]">
                {formatAudioTime(duration)} · {note.cues.length} {copy.turnLabel.toLowerCase()}
              </span>
            </div>

            <h3 className="font-display text-xl font-extrabold leading-snug tracking-[-0.02em] text-[#141413] [text-wrap:balance] sm:text-2xl dark:text-[#F4F1EA]">
              {note.title[locale]}
            </h3>

            <p className="max-w-[66ch] text-xs leading-relaxed text-[#52504A] [text-wrap:pretty] sm:text-sm dark:text-[#B9B5AA]">
              {note.subtitle[locale]}
            </p>
          </div>

          <button
            ref={expandBtnRef}
            type="button"
            onClick={openFullscreen}
            aria-label={copy.expandFullscreen}
            className="press-scale subtle-neon-ring inline-flex shrink-0 items-center gap-2 self-start border border-[#141413]/25 bg-transparent px-3.5 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[#141413] transition-[background-color,color,border-color] duration-150 hover:border-[#141413] hover:bg-[#141413] hover:text-[#F4F1EA] dark:border-white/20 dark:text-[#F4F1EA] dark:hover:border-[#34F5B5] dark:hover:bg-[#34F5B5] dark:hover:text-[#08090B] cursor-pointer"
          >
            <Maximize2 className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>Fullscreen</span>
          </button>
        </div>

        {/* Two-Column Responsive Layout: Console & Visualizer (Left) + Read Along Transcript (Right) */}
        <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-stretch">
          {/* Left Console Column */}
          <div className="flex flex-col justify-between gap-5 border border-[#141413]/18 bg-[#ECE7DC]/65 p-4 sm:p-5 lg:col-span-5 dark:border-white/14 dark:bg-[#080A0D]">
            {/* Live Audio Bar Visualizer Panel */}
            <div className="space-y-3">
              <div className="flex items-center justify-between font-mono text-[11px] text-[#76736B] dark:text-[#848179]">
                <span className="truncate">
                  {activeCueIndex >= 0
                    ? `${copy.turnLabel} ${String(activeCueIndex + 1).padStart(2, '0')} / ${note.cues.length}`
                    : `${copy.turnLabel} 01 / ${note.cues.length}`}
                </span>
                <span
                  className={`font-bold ${
                    isPlaying
                      ? 'text-[#008A60] dark:text-[#34F5B5]'
                      : 'text-[#76736B] dark:text-[#848179]'
                  }`}
                >
                  {isPlaying ? 'LIVE AUDIO' : 'READY'}
                </span>
              </div>

              <div className="lcd-grid-bg overflow-hidden border border-[#141413]/18 bg-[#F4F1EA] px-3 py-3 dark:border-white/14 dark:bg-[#050608]">
                <AudioBarVisualizer
                  analyserRef={analyserRef}
                  audioRef={audioRef}
                  isPlaying={isPlaying}
                  isDark={isDark}
                  label={copy.visualizerLabel}
                />
              </div>

              {/* Active Speaker Quick Indicator */}
              {activeCueIndex >= 0 && note.cues[activeCueIndex] && (
                <div className="flex items-center justify-between gap-2 pt-0.5 font-mono text-[11px]">
                  <span
                    className={
                      note.cues[activeCueIndex].speaker === 'interviewer'
                        ? 'font-bold text-[#C9561E] dark:text-[#F47C3C]'
                        : 'font-bold text-[#008A60] dark:text-[#34F5B5]'
                    }
                  >
                    {note.speakerLabels[locale][note.cues[activeCueIndex].speaker]}
                  </span>
                  <span className="tabular-nums text-[#76736B] dark:text-[#848179]">
                    {formatAudioTime(note.cues[activeCueIndex].start)} –{' '}
                    {formatAudioTime(note.cues[activeCueIndex].end)}
                  </span>
                </div>
              )}
            </div>

            {loadError && (
              <p
                role="alert"
                className="border border-[#C9561E]/45 bg-[#C9561E]/10 px-3 py-2 text-xs text-[#C9561E] dark:border-[#F47C3C]/45 dark:bg-[#F47C3C]/12 dark:text-[#F47C3C]"
              >
                {copy.audioError}
              </p>
            )}

            {/* Controls & Speed */}
            {renderTransportControls(false)}
          </div>

          {/* Right Read-Along Synchronized Transcript Panel */}
          <div className="flex flex-col overflow-hidden border border-[#141413]/18 bg-[#F4F1EA] lg:col-span-7 dark:border-white/14 dark:bg-[#090B0E]">
            <div className="flex items-center justify-between gap-3 border-b border-[#141413]/15 px-4 py-3 dark:border-white/12">
              <div className="min-w-0">
                <p className="truncate font-mono text-xs font-bold uppercase tracking-[0.06em] text-[#141413] dark:text-[#F4F1EA]">
                  {copy.readAlongTitle}
                </p>
                <p className="truncate text-[11px] text-[#76736B] dark:text-[#848179]">
                  {copy.clickLineHint}
                </p>
              </div>

              <button
                type="button"
                onClick={openFullscreen}
                aria-label={copy.expandFullscreen}
                title={copy.expandFullscreen}
                className="press-scale subtle-neon-ring inline-flex h-8 w-8 shrink-0 items-center justify-center border border-[#141413]/20 text-[#52504A] hover:border-[#141413] hover:bg-[#141413] hover:text-[#F4F1EA] dark:border-white/18 dark:text-[#B9B5AA] dark:hover:border-[#34F5B5] dark:hover:bg-[#34F5B5] dark:hover:text-[#08090B] cursor-pointer"
              >
                <Maximize2 className="h-3.5 w-3.5" strokeWidth={1.75} />
              </button>
            </div>

            <ReadAlongTranscript
              trackId={note.id}
              cues={note.cues}
              speakerLabels={note.speakerLabels[locale]}
              activeCueIndex={activeCueIndex}
              autoFollow={autoFollow}
              onUserManualScroll={handleUserManualScroll}
              onSelectCue={handleSelectCue}
            />
          </div>
        </div>

        {/* Playlist Section Below Single Shared Player + Synchronized Read-Along */}
        <div className="mt-5 border-t border-[#141413]/15 pt-5 dark:border-white/12">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-xs">
              <span className="inline-flex items-center gap-1.5 font-bold uppercase tracking-[0.08em] text-[#141413] dark:text-[#F4F1EA]">
                <ListMusic className="h-3.5 w-3.5 text-[#008A60] dark:text-[#34F5B5]" strokeWidth={1.75} />
                <span>{copy.playlistTitle}</span>
              </span>
              <span aria-hidden="true" className="text-[#76736B] dark:text-[#848179]">
                //
              </span>
              <span className="tabular-nums text-[#76736B] dark:text-[#848179]">
                {String(tracks.length).padStart(2, '0')} {copy.tracksLabel}
              </span>
            </div>

            {tracks.length > 1 && (
              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] font-semibold tabular-nums text-[#76736B] dark:text-[#848179]">
                  {String(activeTrackIndex + 1).padStart(2, '0')} /{' '}
                  {String(tracks.length).padStart(2, '0')}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleStepTrack(-1)}
                    aria-label={copy.prevTrack}
                    className="press-scale subtle-neon-ring inline-flex h-8 w-8 items-center justify-center border border-[#141413]/22 text-[#52504A] transition-[background-color,color,border-color] duration-150 hover:border-[#141413] hover:bg-[#141413] hover:text-[#F4F1EA] dark:border-white/18 dark:text-[#B9B5AA] dark:hover:border-[#34F5B5] dark:hover:bg-[#34F5B5] dark:hover:text-[#08090B] cursor-pointer"
                  >
                    <SkipBack className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStepTrack(1)}
                    aria-label={copy.nextTrack}
                    className="press-scale subtle-neon-ring inline-flex h-8 w-8 items-center justify-center border border-[#141413]/22 text-[#52504A] transition-[background-color,color,border-color] duration-150 hover:border-[#141413] hover:bg-[#141413] hover:text-[#F4F1EA] dark:border-white/18 dark:text-[#B9B5AA] dark:hover:border-[#34F5B5] dark:hover:bg-[#34F5B5] dark:hover:text-[#08090B] cursor-pointer"
                  >
                    <SkipForward className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </button>
                </div>
              </div>
            )}
          </div>

          <ul
            aria-label={copy.playlistTitle}
            className="mt-3 divide-y divide-[#141413]/14 border border-[#141413]/18 bg-[#F4F1EA] dark:divide-white/12 dark:border-white/14 dark:bg-[#090B0E]"
          >
            {tracks.map((track, idx) => {
              const isSelected = idx === activeTrackIndex;
              const isTrackPlaying = isSelected && isPlaying;
              const trackDuration = isSelected ? duration : track.durationSec;

              return (
                <li key={track.id}>
                  <button
                    type="button"
                    onClick={() => handleSelectTrack(idx)}
                    aria-current={isSelected ? 'true' : undefined}
                    className={`group subtle-neon-ring flex w-full items-center gap-3.5 border-l-2 px-3.5 py-3 text-start transition-[background-color,border-color,color] duration-150 sm:gap-4 sm:px-4 sm:py-3.5 cursor-pointer ${
                      isSelected
                        ? 'border-l-[#008A60] bg-[#008A60]/[0.07] dark:border-l-[#34F5B5] dark:bg-[#34F5B5]/[0.09]'
                        : 'border-l-transparent hover:bg-[#141413]/[0.04] dark:hover:bg-white/[0.04]'
                    }`}
                  >
                    {/* Sharp Square Index / Play-Pause Indicator */}
                    <span
                      aria-hidden="true"
                      className={`inline-flex h-9 w-9 shrink-0 items-center justify-center border font-mono text-xs font-bold tabular-nums transition-[background-color,color,border-color] duration-150 ${
                        isTrackPlaying
                          ? 'border-[#008A60] bg-[#008A60] text-[#F4F1EA] dark:border-[#34F5B5] dark:bg-[#34F5B5] dark:text-[#08090B]'
                          : isSelected
                          ? 'border-[#141413] bg-[#141413] text-[#F4F1EA] dark:border-[#34F5B5] dark:bg-[#34F5B5]/15 dark:text-[#34F5B5]'
                          : 'border-[#141413]/20 bg-[#FAF8F3] text-[#52504A] group-hover:border-[#141413] group-hover:bg-[#141413] group-hover:text-[#F4F1EA] dark:border-white/16 dark:bg-[#11151B] dark:text-[#B9B5AA] dark:group-hover:border-[#34F5B5] dark:group-hover:bg-[#34F5B5] dark:group-hover:text-[#08090B]'
                      }`}
                    >
                      {isTrackPlaying ? (
                        <Pause className="h-3.5 w-3.5 fill-current" strokeWidth={2} />
                      ) : isSelected ? (
                        <Play className="h-3.5 w-3.5 translate-x-[1px] fill-current" strokeWidth={2} />
                      ) : (
                        <>
                          <span className="group-hover:hidden">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <Play
                            className="hidden h-3.5 w-3.5 translate-x-[1px] fill-current group-hover:block"
                            strokeWidth={2}
                          />
                        </>
                      )}
                    </span>

                    {/* Track Title, Code & Concise Summary */}
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[11px]">
                        <span
                          className={`font-bold ${
                            isSelected
                              ? 'text-[#008A60] dark:text-[#34F5B5]'
                              : 'text-[#76736B] dark:text-[#848179]'
                          }`}
                        >
                          {track.code}
                        </span>
                        <span aria-hidden="true" className="text-[#76736B]/50 dark:text-[#848179]/50">
                          ·
                        </span>
                        <span className="font-semibold text-[#C9561E] dark:text-[#F47C3C]">
                          {track.language}
                        </span>
                        {track.isDefault && (
                          <>
                            <span
                              aria-hidden="true"
                              className="text-[#76736B]/50 dark:text-[#848179]/50"
                            >
                              ·
                            </span>
                            <span className="font-semibold uppercase tracking-[0.06em] text-[#52504A] dark:text-[#B9B5AA]">
                              {copy.defaultBadge}
                            </span>
                          </>
                        )}
                        {isSelected && (
                          <>
                            <span
                              aria-hidden="true"
                              className="text-[#76736B]/50 dark:text-[#848179]/50"
                            >
                              ·
                            </span>
                            <span className="font-bold uppercase tracking-[0.06em] text-[#008A60] dark:text-[#34F5B5]">
                              {isTrackPlaying ? copy.nowPlaying : copy.selectedTrack}
                            </span>
                          </>
                        )}
                      </div>

                      <p
                        className={`truncate font-display text-sm font-extrabold tracking-[-0.015em] sm:text-base ${
                          isSelected
                            ? 'text-[#141413] dark:text-[#F4F1EA]'
                            : 'text-[#141413]/85 group-hover:text-[#141413] dark:text-[#F4F1EA]/82 dark:group-hover:text-[#F4F1EA]'
                        }`}
                      >
                        {track.title[locale]}
                      </p>

                      <p className="line-clamp-1 text-xs text-[#52504A] dark:text-[#B9B5AA]">
                        {track.subtitle[locale]}
                      </p>
                    </div>

                    {/* Right Metadata: Duration + Cue Count */}
                    <div className="shrink-0 text-right font-mono tabular-nums">
                      <div
                        className={`text-xs font-bold ${
                          isSelected
                            ? 'text-[#141413] dark:text-[#F4F1EA]'
                            : 'text-[#52504A] dark:text-[#B9B5AA]'
                        }`}
                      >
                        {formatAudioTime(trackDuration)}
                      </div>
                      <div className="mt-0.5 text-[11px] text-[#76736B] dark:text-[#848179]">
                        {track.cues.length} {copy.turnLabel.toLowerCase()}
                      </div>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </article>

      {/* Fullscreen Spotify-Style Read-Along Overlay (Portal to document.body) */}
      {isFullscreen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="audio-fullscreen-title"
            className="fixed inset-0 z-[80] flex flex-col bg-[#F4F1EA] text-[#141413] dark:bg-[#08090B] dark:text-[#F4F1EA]"
          >
            {/* Sticky Top Bar */}
            <header className="relative z-10 flex items-center justify-between gap-4 border-b border-[#141413]/18 bg-[#F4F1EA] px-4 py-3.5 sm:px-8 sm:py-4 dark:border-white/14 dark:bg-[#08090B]">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 font-mono text-[11px] font-bold text-[#008A60] dark:text-[#34F5B5]">
                  <span>{note.code}</span>
                  <span aria-hidden="true">//</span>
                  <span className="tabular-nums text-[#76736B] dark:text-[#848179]">
                    {copy.turnLabel} {String(Math.max(1, activeCueIndex + 1)).padStart(2, '0')} /{' '}
                    {note.cues.length}
                  </span>
                  <span aria-hidden="true" className="hidden sm:inline">
                    //
                  </span>
                  <span className="hidden text-[#C9561E] sm:inline dark:text-[#F47C3C]">
                    {note.language}
                  </span>
                </div>
                <h2
                  id="audio-fullscreen-title"
                  className="mt-0.5 truncate font-display text-base font-extrabold tracking-tight text-[#141413] sm:text-lg dark:text-[#F4F1EA]"
                >
                  {note.title[locale]}
                </h2>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {tracks.length > 1 && (
                  <div className="hidden items-center gap-1 sm:flex">
                    <button
                      type="button"
                      onClick={() => handleStepTrack(-1)}
                      aria-label={copy.prevTrack}
                      className="press-scale subtle-neon-ring inline-flex h-10 w-10 items-center justify-center border border-[#141413]/25 bg-transparent text-[#141413] hover:bg-[#141413] hover:text-[#F4F1EA] dark:border-white/20 dark:text-[#F4F1EA] dark:hover:bg-[#34F5B5] dark:hover:text-[#08090B] cursor-pointer"
                    >
                      <SkipBack className="h-4 w-4" strokeWidth={1.75} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStepTrack(1)}
                      aria-label={copy.nextTrack}
                      className="press-scale subtle-neon-ring inline-flex h-10 w-10 items-center justify-center border border-[#141413]/25 bg-transparent text-[#141413] hover:bg-[#141413] hover:text-[#F4F1EA] dark:border-white/20 dark:text-[#F4F1EA] dark:hover:bg-[#34F5B5] dark:hover:text-[#08090B] cursor-pointer"
                    >
                      <SkipForward className="h-4 w-4" strokeWidth={1.75} />
                    </button>
                  </div>
                )}

                <button
                  ref={closeFullscreenBtnRef}
                  type="button"
                  onClick={closeFullscreen}
                  aria-label={copy.exitFullscreen}
                  className="press-scale subtle-neon-ring inline-flex h-10 items-center gap-1.5 border border-[#141413]/25 bg-transparent px-3 font-mono text-xs font-bold uppercase text-[#141413] hover:bg-[#141413] hover:text-[#F4F1EA] dark:border-white/20 dark:text-[#F4F1EA] dark:hover:bg-[#F4F1EA] dark:hover:text-[#08090B] cursor-pointer"
                >
                  <Minimize2 className="h-4 w-4 sm:hidden" strokeWidth={1.75} />
                  <X className="hidden h-4 w-4 sm:inline" strokeWidth={1.75} />
                  <span className="hidden sm:inline">ESC</span>
                </button>
              </div>
            </header>

            {/* Full-Viewport Responsive Synchronized Transcript */}
            <div className="relative z-10 flex min-h-0 flex-1 flex-col">
              <ReadAlongTranscript
                trackId={note.id}
                cues={note.cues}
                speakerLabels={note.speakerLabels[locale]}
                activeCueIndex={activeCueIndex}
                fullscreen
                autoFollow={autoFollow}
                onUserManualScroll={handleUserManualScroll}
                onSelectCue={handleSelectCue}
              />
            </div>

            {/* Sticky Bottom Player Dock + Compact Live Visualizer */}
            <footer className="relative z-20 border-t border-[#141413]/18 bg-[#ECE7DC] px-4 pb-5 pt-3 sm:px-8 sm:pb-6 dark:border-white/14 dark:bg-[#0D1014]">
              <div className="mx-auto w-full max-w-3xl space-y-2.5 lg:max-w-4xl">
                <div className="overflow-hidden border border-[#141413]/15 bg-[#F4F1EA] px-2.5 py-1 dark:border-white/12 dark:bg-[#08090B]">
                  <AudioBarVisualizer
                    analyserRef={analyserRef}
                    audioRef={audioRef}
                    isPlaying={isPlaying}
                    isDark={isDark}
                    compact
                    label={copy.visualizerLabel}
                  />
                </div>
                {renderTransportControls(true)}
              </div>
            </footer>
          </div>,
          document.body
        )}
    </>
  );
}
