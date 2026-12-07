import { useEffect, useRef, useState } from 'react';
import { Locale } from '../i18n/translations';
import { playHoverTick, playKeyClick } from '../utils/sound';

interface PixelDuckEasterEggProps {
  locale: Locale;
  soundEnabled: boolean;
}

/**
 * 100% factual snippets pulled strictly from Rio Ramadhan's real About Me
 * (履歴書 & 職務経歴書) — zero fictional trivia.
 */
const ABOUT_ME_FACTS: Record<Locale, string[]> = {
  en: [
    'Quack! Rio has ~5 years of full-stack experience at PT. Indomobil Sukses Internasional (since Feb 2022).',
    'Fact: Rio earned JLPT N3 (Jan 2026) and TOEIC Listening & Reading 840 (Apr 2026) while working full-time.',
    'Fact: Shipped Indomobil MCA (.NET 8 Clean Architecture + Dapper + 2-container Docker) on Oct 21, 2026.',
    'Fact: Currently migrating a legacy .NET 3.5 B2B Customer PO monolith into Go + GORM Hexagonal/DDD microservices.',
    'Fact: Graduated from State University of Jakarta (UNJ, 2021) after SMKN 1 Sumedang Software Engineering (2017).',
    'Fact: Built POSv2 Android Voucher Redemption & real-time Node.js/PM2 + Firebase FCM store alerts.',
    'Fact: Automated Indostation CI/CD with GitHub Enterprise & Jenkins across 3 Windows Servers + Play Console.',
    'Fact: Preparing for a long-term engineering career in Japan (Tokyo, Osaka, or Fukuoka).',
  ],
  id: [
    'Kwek! Rio berpengalaman ~5 tahun sebagai full-stack engineer di PT. Indomobil Sukses Internasional (sejak Feb 2022).',
    'Fakta: Rio meraih JLPT N3 (Jan 2026) dan skor TOEIC L&R 840 (Apr 2026) sembari bekerja penuh waktu.',
    'Fakta: Merilis Indomobil MCA (.NET 8 Clean Architecture + Dapper + Docker 2-kontainer) pada 21 Okt 2026.',
    'Fakta: Sedang memimpin migrasi modul legacy .NET 3.5 B2B Customer PO ke microservice Go + GORM Hexagonal/DDD.',
    'Fakta: Lulusan Universitas Negeri Jakarta (UNJ, 2021) dan SMKN 1 Sumedang Rekayasa Perangkat Lunak (2017).',
    'Fakta: Membangun fitur Voucher Redemption Android POSv2 & notifikasi real-time Node.js/PM2 + Firebase FCM.',
    'Fakta: Mengotomasi CI/CD Indostation via GitHub Enterprise & Jenkins ke 3 Windows Server + Google Play Console.',
    'Fakta: Berencana membangun karier rekayasa perangkat lunak jangka panjang di Jepang (Tokyo, Osaka, atau Fukuoka).',
  ],
  jp: [
    'ガー！リオは2022年2月よりPT. Indomobil Sukses Internasionalで約5年間フルスタック開発に従事しています。',
    '経歴メモ：フルタイム勤務と並行し、JLPT N3（2026年1月）とTOEIC L&R 840点（2026年4月）を取得しました。',
    '実績メモ：2026年10月21日に.NET 8 Clean Architecture・Dapper・Docker構成のIndomobil MCAを本番リリース。',
    '実績メモ：現在、旧.NET 3.5のB2B Customer POからGo + GORM（ヘキサゴナル／DDD）への移行を主導中。',
    '学歴メモ：SMKN 1 Sumedang（ソフトウェア工学）を経て、2021年にジャカルタ国立大学を卒業しました。',
    '実績メモ：Android POSv2のバウチャー償還機能やNode.js/PM2＋Firebase FCM即時通知基盤を開発しました。',
    '実績メモ：GitHub EnterpriseとJenkinsでWindows Server 3台およびGoogle Play ConsoleのCI/CDを自動化。',
    '希望メモ：東京・大阪・福岡エリアでの長期的なエンジニアキャリア構築を目指しています。',
  ],
};

const STARTLED_PREFIX: Record<Locale, string> = {
  en: 'QUACK!! ',
  id: 'KWEK!! ',
  jp: 'グワッ!! ',
};

export function PixelDuckEasterEgg({ locale, soundEnabled }: PixelDuckEasterEggProps) {
  // Horizontal position as percentage (8% .. 88%) along the top ledge of the footer
  const [posPct, setPosPct] = useState(14);
  const [facingRight, setFacingRight] = useState(true);
  const [walkStep, setWalkStep] = useState<0 | 1 | 2>(0); // 0 = idle, 1 = left foot, 2 = right foot
  const [isHovered, setIsHovered] = useState(false);
  const [isStartled, setIsStartled] = useState(false);
  const [factIdx, setFactIdx] = useState(0);

  const dirRef = useRef(1);
  const pauseTicksRef = useRef(0);
  const hoveredRef = useRef(false);
  const startledRef = useRef(false);
  const startleTimerRef = useRef<number>(0);

  hoveredRef.current = isHovered;
  startledRef.current = isStartled;

  // Lightweight gentle waddle loop perched right on top of the footer border
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    const timer = window.setInterval(() => {
      if (hoveredRef.current || startledRef.current) {
        setWalkStep(0);
        return;
      }

      if (pauseTicksRef.current > 0) {
        pauseTicksRef.current -= 1;
        setWalkStep(0);
        return;
      }

      // Occasional cute idle pause (~8% chance per step)
      if (Math.random() < 0.08) {
        pauseTicksRef.current = 4 + Math.floor(Math.random() * 5);
        setWalkStep(0);
        return;
      }

      setWalkStep((prev) => (prev === 1 ? 2 : 1));
      setPosPct((prev) => {
        let next = prev + dirRef.current * 0.9;
        if (next >= 88) {
          next = 88;
          dirRef.current = -1;
          setFacingRight(false);
        } else if (next <= 8) {
          next = 8;
          dirRef.current = 1;
          setFacingRight(true);
        }
        return Number(next.toFixed(2));
      });
    }, 260);

    return () => {
      window.clearInterval(timer);
      window.clearTimeout(startleTimerRef.current);
    };
  }, []);

  const facts = ABOUT_ME_FACTS[locale];
  const currentFact = facts[factIdx % facts.length];

  const handleMouseEnter = () => {
    playHoverTick(soundEnabled);
    setIsHovered(true);
    setFactIdx((prev) => (prev + 1) % facts.length);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
  };

  const handleClick = () => {
    playKeyClick(soundEnabled);
    window.clearTimeout(startleTimerRef.current);
    setIsStartled(true);
    setFactIdx((prev) => (prev + 1) % facts.length);

    // Startled hop + dodge shift horizontally away from current spot
    setPosPct((prev) => {
      const jumpDir = prev > 52 ? -1 : 1;
      dirRef.current = jumpDir;
      setFacingRight(jumpDir > 0);
      const shifted = prev + jumpDir * (12 + Math.round(Math.random() * 6));
      return Math.max(8, Math.min(88, shifted));
    });

    startleTimerRef.current = window.setTimeout(() => {
      setIsStartled(false);
    }, 1100);
  };

  // Keep speech bubble safely inside viewport near left/right edges
  const bubbleAlignClass =
    posPct < 24
      ? 'left-0 translate-x-0'
      : posPct > 74
      ? 'right-0 translate-x-0'
      : 'left-1/2 -translate-x-1/2';

  const showBubble = isHovered || isStartled;

  return (
    <div
      aria-label="Interactive pixel duck easter egg"
      className="pointer-events-none absolute inset-x-0 bottom-full z-30 mx-auto h-0 max-w-[1280px]"
    >
      <div
        className="pointer-events-auto absolute bottom-0 select-none transition-[left] ease-out"
        style={{
          left: `${posPct}%`,
          transitionDuration: isStartled ? '340ms' : '250ms',
          transform: 'translateX(-50%)',
        }}
      >
        {/* Frosted Mono Speech Bubble with Real About Me Facts */}
        <div
          role="status"
          aria-live="polite"
          className={`pointer-events-none absolute bottom-full mb-2.5 w-64 sm:w-72 rounded-xl border border-[#141413]/14 bg-[#FAF8F3]/95 px-3.5 py-2.5 text-[11px] leading-relaxed text-[#141413] shadow-[0_14px_30px_-10px_rgba(20,20,19,0.28)] backdrop-blur-md transition-[opacity,transform] duration-200 dark:border-[#34F5B5]/25 dark:bg-[#0D1015]/95 dark:text-[#F4F1EA] dark:shadow-[0_16px_34px_-10px_rgba(0,0,0,0.8)] ${bubbleAlignClass} ${
            showBubble ? 'translate-y-0 opacity-100' : 'translate-y-1.5 opacity-0'
          }`}
        >
          <div className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-[#008A60] dark:text-[#34F5B5]">
            {isStartled ? STARTLED_PREFIX[locale] : 'DUCK // ABOUT RIO'}
          </div>
          <p className="mt-0.5 text-[11px] leading-snug text-[#141413] dark:text-[#E5E1D8]">
            {currentFact}
          </p>
        </div>

        {/* Crisp 16x16 Pixel-Art Duck Sprite Button Standing Directly on Top of the Footer */}
        <button
          type="button"
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          onFocus={handleMouseEnter}
          onBlur={handleMouseLeave}
          onClick={handleClick}
          aria-label="Pixelated duck companion — hover for real facts about Rio, click to startle"
          className="subtle-neon-ring group relative block cursor-pointer rounded-md p-0.5 focus-visible:outline-none"
          style={{
            transform: isStartled
              ? 'translateY(-13px) scale(1.08)'
              : walkStep === 1
              ? 'translateY(-1px)'
              : 'translateY(0)',
            transition: 'transform 180ms cubic-bezier(0.2, 0.9, 0.3, 1.2)',
          }}
        >
          {/* Startled Pixel '!' Alert Mark */}
          {isStartled && (
            <span
              aria-hidden="true"
              className="absolute -top-4 left-1/2 -translate-x-1/2 font-mono text-xs font-extrabold text-[#C9561E] dark:text-[#F47C3C]"
            >
              !
            </span>
          )}

          <svg
            width="32"
            height="32"
            viewBox="0 0 16 16"
            shapeRendering="crispEdges"
            className="block drop-shadow-[0_2px_4px_rgba(0,0,0,0.22)]"
            style={{
              transform: facingRight ? 'scaleX(1)' : 'scaleX(-1)',
            }}
          >
            {/* Dark Pixel Outline & Head Silhouette */}
            <rect x="6" y="2" width="4" height="1" fill="#141413" />
            <rect x="5" y="3" width="1" height="1" fill="#141413" />
            <rect x="10" y="3" width="1" height="2" fill="#141413" />
            <rect x="5" y="4" width="1" height="3" fill="#141413" />
            <rect x="6" y="3" width="4" height="4" fill="#F8D24C" />
            <rect x="7" y="2" width="2" height="1" fill="#FFE680" />

            {/* Eye (Wide startled white-ring eye vs calm black pixel eye) */}
            {isStartled ? (
              <>
                <rect x="8" y="3" width="2" height="2" fill="#FFFFFF" />
                <rect x="9" y="4" width="1" height="1" fill="#141413" />
              </>
            ) : (
              <rect x="9" y="4" width="1" height="1" fill="#141413" />
            )}

            {/* Orange-Amber Beak */}
            <rect x="11" y="4" width="3" height="1" fill="#E86A2C" />
            <rect x="11" y="5" width="2" height="1" fill="#C9561E" />

            {/* Subtle Emerald Scarf Accent (RMDHN palette nod) */}
            <rect x="6" y="7" width="4" height="1" fill="#008A60" />
            <rect x="5" y="7" width="1" height="1" fill="#34F5B5" />

            {/* Duck Body */}
            <rect x="2" y="7" width="2" height="1" fill="#141413" />
            <rect x="2" y="8" width="9" height="4" fill="#F8D24C" />
            <rect x="1" y="8" width="1" height="3" fill="#141413" />
            <rect x="11" y="8" width="1" height="3" fill="#141413" />
            <rect x="3" y="12" width="7" height="1" fill="#141413" />
            {/* Belly highlight */}
            <rect x="4" y="11" width="6" height="1" fill="#E5B62C" />

            {/* Wing (Flared up when startled, neatly folded otherwise) */}
            {isStartled ? (
              <>
                <rect x="2" y="5" width="3" height="2" fill="#FFE680" />
                <rect x="2" y="4" width="2" height="1" fill="#141413" />
              </>
            ) : (
              <>
                <rect x="4" y="9" width="4" height="2" fill="#E5B62C" />
                <rect x="5" y="9" width="3" height="1" fill="#FFE680" />
              </>
            )}

            {/* Animated Webbed Feet Perched Right on Top of Footer Border (y=13..15) */}
            {isStartled ? (
              <>
                <rect x="4" y="13" width="1" height="2" fill="#E86A2C" />
                <rect x="9" y="13" width="1" height="2" fill="#E86A2C" />
              </>
            ) : walkStep === 1 ? (
              <>
                <rect x="4" y="13" width="1" height="2" fill="#E86A2C" />
                <rect x="4" y="15" width="2" height="1" fill="#C9561E" />
                <rect x="8" y="13" width="1" height="1" fill="#E86A2C" />
                <rect x="9" y="14" width="2" height="1" fill="#C9561E" />
              </>
            ) : walkStep === 2 ? (
              <>
                <rect x="5" y="13" width="1" height="1" fill="#E86A2C" />
                <rect x="4" y="14" width="2" height="1" fill="#C9561E" />
                <rect x="8" y="13" width="1" height="2" fill="#E86A2C" />
                <rect x="8" y="15" width="2" height="1" fill="#C9561E" />
              </>
            ) : (
              <>
                <rect x="5" y="13" width="1" height="2" fill="#E86A2C" />
                <rect x="5" y="15" width="2" height="1" fill="#C9561E" />
                <rect x="8" y="13" width="1" height="2" fill="#E86A2C" />
                <rect x="8" y="15" width="2" height="1" fill="#C9561E" />
              </>
            )}
          </svg>
        </button>
      </div>
    </div>
  );
}
