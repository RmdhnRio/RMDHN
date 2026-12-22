import { useEffect, useRef, useState } from 'react';
import { Locale } from '../i18n/translations';
import { playDuckFlee, playDuckQuack, playHoverTick } from '../utils/sound';

interface PixelDuckEasterEggProps {
  locale: Locale;
  soundEnabled: boolean;
}

type DuckStatus = 'normal' | 'startled' | 'fleeing' | 'gone' | 'returning';

const DUCK_RETURN_DELAY_MS = 120_000;
const CLICKS_TO_FLEE = 4;

const ABOUT_ME_FACTS: Record<Locale, string[]> = {
  en: [
    'Quack. Rio has ~5 years of full-stack experience at PT. Indomobil Sukses Internasional (since Feb 2022).',
    'Fact: Rio earned JLPT N3 (Jan 2026) and TOEIC Listening & Reading 840 (Apr 2026) while working full-time.',
    'Fact: Shipped Indomobil MCA (.NET 8 Clean Architecture + Dapper + 2-container Docker) on Oct 21, 2026.',
    'Fact: Currently migrating a legacy .NET 3.5 B2B Customer PO monolith into Go + GORM Hexagonal/DDD microservices.',
    'Fact: Graduated from State University of Jakarta (UNJ, 2021) after SMKN 1 Sumedang Software Engineering (2017).',
    'Fact: Built POSv2 Android Voucher Redemption & real-time Node.js/PM2 + Firebase FCM store alerts.',
    'Fact: Automated Indostation CI/CD with GitHub Enterprise & Jenkins across 3 Windows Servers + Play Console.',
    'Fact: Preparing for a long-term engineering career in Japan (Tokyo, Osaka, or Fukuoka).',
  ],
  id: [
    'Kwek. Rio berpengalaman ~5 tahun sebagai full-stack engineer di PT. Indomobil Sukses Internasional (sejak Feb 2022).',
    'Fakta: Rio meraih JLPT N3 (Jan 2026) dan skor TOEIC L&R 840 (Apr 2026) sembari bekerja penuh waktu.',
    'Fakta: Merilis Indomobil MCA (.NET 8 Clean Architecture + Dapper + Docker 2-kontainer) pada 21 Okt 2026.',
    'Fakta: Sedang memimpin migrasi modul legacy .NET 3.5 B2B Customer PO ke microservice Go + GORM Hexagonal/DDD.',
    'Fakta: Lulusan Universitas Negeri Jakarta (UNJ, 2021) dan SMKN 1 Sumedang Rekayasa Perangkat Lunak (2017).',
    'Fakta: Membangun fitur Voucher Redemption Android POSv2 & notifikasi real-time Node.js/PM2 + Firebase FCM.',
    'Fakta: Mengotomasi CI/CD Indostation via GitHub Enterprise & Jenkins ke 3 Windows Server + Google Play Console.',
    'Fakta: Berencana membangun karier rekayasa perangkat lunak jangka panjang di Jepang (Tokyo, Osaka, atau Fukuoka).',
  ],
  jp: [
    'ガー。リオは2022年2月よりPT. Indomobil Sukses Internasionalで約5年間フルスタック開発に従事しています。',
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
  en: 'QUACK!!',
  id: 'KWEK!!',
  jp: 'グワッ!!',
};

const FLEE_MESSAGE: Record<Locale, string> = {
  en: "QUACK!! Too many pokes — shades stay on, I'm out! Back in a couple minutes!",
  id: 'KWEK!! Kebanyakan diklik — kacamata tetap on, aku kabur dulu! Balik beberapa menit lagi!',
  jp: 'グワッ!! つつきすぎ！サングラスのまま退散ガー！また数分後に戻るよ！',
};

const RETURN_MESSAGE: Record<Locale, string> = {
  en: 'Cool. Coast looks clear. Back watching the footer.',
  id: 'Aman. Kembali santai mengawasi dari footer.',
  jp: 'よし、安全そう。また静かに見守るガー。',
};

export function PixelDuckEasterEgg({ locale, soundEnabled }: PixelDuckEasterEggProps) {
  // Calmly perched near the right-center footer ledge, moving sparingly and watching the user
  const [posPct, setPosPct] = useState(74);
  const [facingRight, setFacingRight] = useState(false);
  const [lookingAtUser, setLookingAtUser] = useState(true);
  const [walkStep, setWalkStep] = useState<0 | 1 | 2>(0);
  const [propFrame, setPropFrame] = useState<0 | 1 | 2 | 3>(0);
  const [isHovered, setIsHovered] = useState(false);
  const [status, setStatus] = useState<DuckStatus>('normal');
  const [factIdx, setFactIdx] = useState(0);
  const [pokeStreak, setPokeStreak] = useState(0);

  const duckWrapRef = useRef<HTMLDivElement | null>(null);
  const dirRef = useRef(-1);
  const pauseTicksRef = useRef(12); // Starts relaxed & still, looking at the user
  const hoveredRef = useRef(false);
  const statusRef = useRef<DuckStatus>('normal');
  const pokeStreakRef = useRef(0);
  const escapeSideRef = useRef<-1 | 1>(1);
  const stepsRemainingRef = useRef(0);

  const startleTimerRef = useRef<number>(0);
  const streakResetTimerRef = useRef<number>(0);
  const returnTimerRef = useRef<number>(0);
  const returnBannerTimerRef = useRef<number>(0);

  hoveredRef.current = isHovered;
  statusRef.current = status;

  // Watch the user's pointer smoothly so the sunglasses duck turns toward them
  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      if (statusRef.current !== 'normal' || !duckWrapRef.current) return;
      const rect = duckWrapRef.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const dx = e.clientX - centerX;
      // When pointer is roughly in front/above the duck, look straight at the user
      if (Math.abs(dx) < 120) {
        setLookingAtUser(true);
      } else {
        setLookingAtUser(false);
        setFacingRight(dx > 0);
      }
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onPointerMove);
  }, []);

  // Gentle propeller rotor animation (slow chill spin normally, turbo if startled/fleeing)
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion || status === 'gone') return;

    const intervalMs = status === 'fleeing' ? 45 : status === 'startled' ? 70 : 210;
    const rotorTimer = window.setInterval(() => {
      setPropFrame((prev) => ((prev + 1) % 4) as 0 | 1 | 2 | 3);
    }, intervalMs);

    return () => window.clearInterval(rotorTimer);
  }, [status]);

  // Very calm, minimal strolling loop — mostly stands coolly watching the user, takes short occasional steps
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    const timer = window.setInterval(() => {
      if (hoveredRef.current || statusRef.current !== 'normal') {
        if (statusRef.current === 'normal') {
          setWalkStep(0);
          setLookingAtUser(true);
        }
        return;
      }

      if (pauseTicksRef.current > 0) {
        pauseTicksRef.current -= 1;
        setWalkStep(0);
        return;
      }

      // Start a brief 3-5 step stroll, then chill & stare back at the user for a long stretch
      if (stepsRemainingRef.current <= 0) {
        stepsRemainingRef.current = 3 + Math.floor(Math.random() * 3);
        dirRef.current = Math.random() > 0.5 ? 1 : -1;
        setFacingRight(dirRef.current > 0);
        setLookingAtUser(false);
      }

      stepsRemainingRef.current -= 1;
      setWalkStep((prev) => (prev === 1 ? 2 : 1));
      setPosPct((prev) => {
        let next = prev + dirRef.current * 0.55;
        if (next >= 88) {
          next = 88;
          dirRef.current = -1;
          setFacingRight(false);
        } else if (next <= 12) {
          next = 12;
          dirRef.current = 1;
          setFacingRight(true);
        }
        return Number(next.toFixed(2));
      });

      if (stepsRemainingRef.current <= 0) {
        // Long calm chill pause (14–22 ticks -> ~7–11 seconds) staring directly at the user
        pauseTicksRef.current = 14 + Math.floor(Math.random() * 9);
        setWalkStep(0);
        setLookingAtUser(true);
      }
    }, 480);

    return () => window.clearInterval(timer);
  }, []);

  // High-speed sprint offscreen when fleeing after repeated pokes
  useEffect(() => {
    if (status !== 'fleeing') return;

    const escapeDir = escapeSideRef.current;
    dirRef.current = escapeDir;
    setFacingRight(escapeDir > 0);
    setLookingAtUser(false);

    const sprintTimer = window.setInterval(() => {
      setWalkStep((prev) => (prev === 1 ? 2 : 1));
      setPosPct((prev) => {
        const next = prev + escapeDir * 3.2;
        if ((escapeDir > 0 && next >= 112) || (escapeDir < 0 && next <= -12)) {
          window.clearInterval(sprintTimer);
          setStatus('gone');
          setIsHovered(false);
          window.clearTimeout(returnTimerRef.current);
          returnTimerRef.current = window.setTimeout(() => {
            const enterDir = escapeSideRef.current === 1 ? -1 : 1;
            dirRef.current = enterDir;
            setFacingRight(enterDir > 0);
            setPosPct(escapeSideRef.current === 1 ? 108 : -8);
            pokeStreakRef.current = 0;
            setPokeStreak(0);
            setStatus('returning');
          }, DUCK_RETURN_DELAY_MS);
          return escapeDir > 0 ? 112 : -12;
        }
        return Number(next.toFixed(2));
      });
    }, 55);

    return () => window.clearInterval(sprintTimer);
  }, [status]);

  // Smooth walk back onto the footer ledge
  useEffect(() => {
    if (status !== 'returning') return;

    const enterDir = escapeSideRef.current === 1 ? -1 : 1;
    const targetPct = escapeSideRef.current === 1 ? 80 : 18;

    const walkInTimer = window.setInterval(() => {
      setWalkStep((prev) => (prev === 1 ? 2 : 1));
      setPosPct((prev) => {
        const next = prev + enterDir * 1.3;
        const arrived = enterDir < 0 ? next <= targetPct : next >= targetPct;
        if (arrived) {
          window.clearInterval(walkInTimer);
          setWalkStep(0);
          setLookingAtUser(true);
          window.clearTimeout(returnBannerTimerRef.current);
          returnBannerTimerRef.current = window.setTimeout(() => {
            setStatus('normal');
          }, 2200);
          return targetPct;
        }
        return Number(next.toFixed(2));
      });
    }, 125);

    return () => window.clearInterval(walkInTimer);
  }, [status]);

  useEffect(() => {
    return () => {
      window.clearTimeout(startleTimerRef.current);
      window.clearTimeout(streakResetTimerRef.current);
      window.clearTimeout(returnTimerRef.current);
      window.clearTimeout(returnBannerTimerRef.current);
    };
  }, []);

  if (status === 'gone') return null;

  const facts = ABOUT_ME_FACTS[locale];
  const currentFact = facts[factIdx % facts.length];
  const isStartled = status === 'startled';
  const isFleeing = status === 'fleeing';
  const isReturning = status === 'returning';
  const frontView = lookingAtUser && !isFleeing && walkStep === 0;

  const handleMouseEnter = () => {
    if (isFleeing) return;
    playHoverTick(soundEnabled);
    setIsHovered(true);
    setLookingAtUser(true);
    setFactIdx((prev) => (prev + 1) % facts.length);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
  };

  const handleClick = () => {
    if (isFleeing) return;

    window.clearTimeout(startleTimerRef.current);
    window.clearTimeout(streakResetTimerRef.current);

    const nextStreak = pokeStreakRef.current + 1;
    pokeStreakRef.current = nextStreak;
    setPokeStreak(nextStreak);

    streakResetTimerRef.current = window.setTimeout(() => {
      pokeStreakRef.current = 0;
      setPokeStreak(0);
    }, 5000);

    if (nextStreak >= CLICKS_TO_FLEE) {
      playDuckFlee(soundEnabled);
      escapeSideRef.current = posPct >= 50 ? 1 : -1;
      setStatus('fleeing');
      return;
    }

    playDuckQuack(soundEnabled, nextStreak - 1);
    setStatus('startled');
    setLookingAtUser(true);
    setFactIdx((prev) => (prev + 1) % facts.length);

    // Smaller, cooler sideways hop
    setPosPct((prev) => {
      const jumpDir = prev > 52 ? -1 : 1;
      dirRef.current = jumpDir;
      const shifted = prev + jumpDir * 5;
      return Math.max(10, Math.min(88, shifted));
    });

    startleTimerRef.current = window.setTimeout(() => {
      setStatus((curr) => (curr === 'startled' ? 'normal' : curr));
    }, 950);
  };

  const bubbleAlignClass =
    posPct < 22
      ? 'left-0 translate-x-0'
      : posPct > 76
      ? 'right-0 translate-x-0'
      : 'left-1/2 -translate-x-1/2';

  const showBubble = isHovered || isStartled || isFleeing || isReturning;

  const bubbleHeader = isFleeing
    ? `${STARTLED_PREFIX[locale]} · ESCAPING`
    : isReturning
    ? 'DUCK · BACK ONLINE'
    : isStartled
    ? pokeStreak >= CLICKS_TO_FLEE - 1
      ? `${STARTLED_PREFIX[locale]} (!)`
      : STARTLED_PREFIX[locale]
    : 'DUCK · ABOUT RIO';

  const bubbleBody = isFleeing
    ? FLEE_MESSAGE[locale]
    : isReturning
    ? RETURN_MESSAGE[locale]
    : currentFact;

  return (
    <div
      aria-label="Interactive cool sunglasses pixel duck easter egg"
      className="pointer-events-none absolute inset-x-0 bottom-full z-30 h-44 overflow-x-clip"
    >
      <div
        ref={duckWrapRef}
        className="pointer-events-auto absolute bottom-0 select-none transition-[left] ease-out"
        style={{
          left: `${posPct}%`,
          transitionDuration: isFleeing ? '55ms' : isStartled ? '260ms' : isReturning ? '125ms' : '420ms',
          transform: 'translateX(-50%)',
        }}
      >
        {/* V2 Bold-Square Speech Bubble */}
        <div
          role="status"
          aria-live="polite"
          className={`pointer-events-none absolute bottom-full mb-2.5 w-64 sm:w-72 border border-[#141413]/25 bg-[#FAF8F3] px-3.5 py-2.5 text-[11px] leading-relaxed text-[#141413] shadow-[0_14px_30px_-10px_rgba(20,20,19,0.28)] transition-[opacity,transform] duration-200 dark:border-white/22 dark:bg-[#0B0D11] dark:text-[#F4F1EA] dark:shadow-[0_16px_34px_-10px_rgba(0,0,0,0.85)] ${bubbleAlignClass} ${
            showBubble ? 'translate-y-0 opacity-100' : 'translate-y-1.5 opacity-0'
          }`}
        >
          <div className="font-mono text-[9.5px] font-bold uppercase tracking-[0.12em] text-[#008A60] dark:text-[#34F5B5]">
            {bubbleHeader}
          </div>
          <p className="mt-0.5 text-[11px] leading-snug text-[#141413] dark:text-[#E5E1D8]">
            {bubbleBody}
          </p>
        </div>

        {/* Crisp 18x20 Pixel-Art Duck Wearing Dark Sunglasses & Looking Toward User */}
        <button
          type="button"
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          onFocus={handleMouseEnter}
          onBlur={handleMouseLeave}
          onClick={handleClick}
          aria-label="Cool sunglasses pixel duck — hover for facts about Rio, click to startle"
          className="subtle-neon-ring group relative block cursor-pointer p-0.5 focus-visible:outline-none"
          style={{
            transform: isFleeing
              ? walkStep === 1
                ? 'translateY(-7px) rotate(-6deg) scale(1.06)'
                : 'translateY(-2px) rotate(5deg) scale(1.06)'
              : isStartled
              ? 'translateY(-11px) scale(1.06)'
              : walkStep === 1
              ? 'translateY(-1px)'
              : 'translateY(0)',
            transition: 'transform 130ms cubic-bezier(0.2, 0.9, 0.3, 1.2)',
          }}
        >
          {(isStartled || isFleeing) && (
            <span
              aria-hidden="true"
              className="absolute -top-4 left-1/2 -translate-x-1/2 font-mono text-xs font-extrabold text-[#C9561E] dark:text-[#F47C3C]"
            >
              {isFleeing ? '!!' : '!'}
            </span>
          )}

          <svg
            width="36"
            height="40"
            viewBox="0 0 18 20"
            shapeRendering="crispEdges"
            className="block drop-shadow-[0_2px_4px_rgba(0,0,0,0.22)]"
            style={{
              transform: frontView ? 'scaleX(1)' : facingRight ? 'scaleX(1)' : 'scaleX(-1)',
            }}
          >
            {/* === SPINNING PROPELLER ROTOR === */}
            {propFrame === 0 && (
              <>
                <rect x="6" y="1" width="3" height="1" fill="#4B5563" />
                <rect x="10" y="0" width="3" height="1" fill="#374151" />
                <rect x="9" y="1" width="1" height="2" fill="#374151" />
              </>
            )}
            {propFrame === 1 && (
              <>
                <rect x="8" y="0" width="3" height="1" fill="#4B5563" />
                <rect x="9" y="1" width="1" height="2" fill="#374151" />
              </>
            )}
            {propFrame === 2 && (
              <>
                <rect x="6" y="0" width="3" height="1" fill="#374151" />
                <rect x="10" y="1" width="3" height="1" fill="#4B5563" />
                <rect x="9" y="1" width="1" height="2" fill="#374151" />
              </>
            )}
            {propFrame === 3 && (
              <>
                <rect x="7" y="1" width="5" height="1" fill="#6B7280" />
                <rect x="9" y="1" width="1" height="2" fill="#374151" />
              </>
            )}

            {/* === PROPELLER BEANIE === */}
            <rect x="7" y="2" width="5" height="1" fill="#141413" />
            <rect x="6" y="3" width="1" height="1" fill="#141413" />
            <rect x="12" y="3" width="1" height="1" fill="#141413" />
            <rect x="5" y="4" width="1" height="2" fill="#141413" />
            <rect x="13" y="4" width="1" height="2" fill="#141413" />
            <rect x="7" y="3" width="2" height="1" fill="#FDE047" />
            <rect x="9" y="3" width="1" height="1" fill="#3B82F6" />
            <rect x="10" y="3" width="2" height="1" fill="#EF4444" />
            <rect x="6" y="4" width="2" height="2" fill="#FDE047" />
            <rect x="8" y="4" width="3" height="2" fill="#3B82F6" />
            <rect x="11" y="4" width="2" height="2" fill="#EF4444" />
            <rect x="5" y="6" width="9" height="1" fill="#141413" />

            {frontView ? (
              <>
                {/* === FRONT-FACING HEAD (LOOKING STRAIGHT AT THE USER!) === */}
                <rect x="5" y="7" width="1" height="4" fill="#141413" />
                <rect x="13" y="7" width="1" height="4" fill="#141413" />
                <rect x="6" y="7" width="7" height="4" fill="#FACC15" />

                {/* === COOL PIXEL SUNGLASSES (FRONT VIEW — TWO SHADED LENSES + EMERALD GLINT) === */}
                <rect x="5" y="8" width="9" height="1" fill="#0A0A0C" />
                {/* Left lens */}
                <rect x="6" y="8" width="3" height="2" fill="#09090B" />
                <rect x="6" y="8" width="1" height="1" fill="#34F5B5" />
                {/* Bridge */}
                <rect x="9" y="8" width="1" height="1" fill="#1F2937" />
                {/* Right lens */}
                <rect x="10" y="8" width="3" height="2" fill="#09090B" />
                <rect x="10" y="8" width="1" height="1" fill="#FFFFFF" />

                {/* Front-facing centered orange beak */}
                <rect x="7" y="10" width="5" height="2" fill="#F59E0B" />
                <rect x="8" y="11" width="3" height="1" fill="#D97706" />
                <rect x="7" y="12" width="5" height="1" fill="#141413" />

                {/* === FRONT-FACING BODY === */}
                <rect x="4" y="12" width="1" height="4" fill="#141413" />
                <rect x="14" y="12" width="1" height="4" fill="#141413" />
                <rect x="5" y="12" width="9" height="4" fill="#FACC15" />
                {/* Side wings resting coolly */}
                <rect x="5" y="13" width="2" height="2" fill="#F59E0B" />
                <rect x="12" y="13" width="2" height="2" fill="#F59E0B" />
                <rect x="5" y="16" width="9" height="1" fill="#141413" />
              </>
            ) : (
              <>
                {/* === SIDE-PROFILE HEAD WITH COOL PIXEL SUNGLASSES === */}
                <rect x="6" y="7" width="1" height="4" fill="#141413" />
                <rect x="12" y="7" width="1" height="2" fill="#141413" />
                <rect x="7" y="7" width="5" height="4" fill="#FACC15" />

                {/* Side-view dark shades with temple arm + specular highlight */}
                <rect x="6" y="8" width="7" height="1" fill="#09090B" />
                <rect x="8" y="8" width="4" height="2" fill="#09090B" />
                <rect x="9" y="8" width="1" height="1" fill={isStartled ? '#F47C3C' : '#34F5B5'} />
                <rect x="11" y="8" width="1" height="1" fill="#FFFFFF" />

                {/* Rounded Orange Beak */}
                <rect x="13" y="8" width="3" height="1" fill="#141413" />
                <rect x="12" y="9" width="4" height="2" fill="#F59E0B" />
                <rect x="16" y="9" width="1" height="2" fill="#141413" />
                <rect x="12" y="11" width="4" height="1" fill="#141413" />
                <rect x="13" y="10" width="3" height="1" fill="#D97706" />

                {/* === SIDE-PROFILE BODY === */}
                <rect x="2" y="10" width="1" height="1" fill="#141413" />
                <rect x="3" y="11" width="4" height="1" fill="#141413" />
                <rect x="2" y="11" width="1" height="4" fill="#141413" />
                <rect x="3" y="12" width="10" height="4" fill="#FACC15" />
                <rect x="13" y="12" width="1" height="3" fill="#141413" />
                <rect x="3" y="15" width="1" height="1" fill="#141413" />
                <rect x="12" y="15" width="1" height="1" fill="#141413" />
                <rect x="4" y="16" width="8" height="1" fill="#141413" />

                {isStartled || isFleeing ? (
                  <>
                    <rect x="3" y="8" width="3" height="1" fill="#141413" />
                    <rect x="3" y="9" width="3" height="2" fill="#F59E0B" />
                    <rect x="4" y="10" width="2" height="1" fill="#FDE047" />
                  </>
                ) : (
                  <>
                    <rect x="5" y="13" width="5" height="2" fill="#D97706" />
                    <rect x="6" y="13" width="4" height="1" fill="#F59E0B" />
                  </>
                )}
              </>
            )}

            {/* === WEBBED FEET === */}
            {isStartled ? (
              <>
                <rect x="6" y="17" width="1" height="2" fill="#EA580C" />
                <rect x="11" y="17" width="1" height="2" fill="#EA580C" />
              </>
            ) : walkStep === 1 ? (
              <>
                <rect x="5" y="17" width="1" height="2" fill="#EA580C" />
                <rect x="5" y="19" width="2" height="1" fill="#C2410C" />
                <rect x="10" y="17" width="1" height="1" fill="#EA580C" />
                <rect x="11" y="18" width="2" height="1" fill="#C2410C" />
              </>
            ) : walkStep === 2 ? (
              <>
                <rect x="6" y="17" width="1" height="1" fill="#EA580C" />
                <rect x="5" y="18" width="2" height="1" fill="#C2410C" />
                <rect x="10" y="17" width="1" height="2" fill="#EA580C" />
                <rect x="10" y="19" width="2" height="1" fill="#C2410C" />
              </>
            ) : (
              <>
                <rect x="6" y="17" width="1" height="2" fill="#EA580C" />
                <rect x="6" y="19" width="2" height="1" fill="#C2410C" />
                <rect x="11" y="17" width="1" height="2" fill="#EA580C" />
                <rect x="11" y="19" width="2" height="1" fill="#C2410C" />
              </>
            )}
          </svg>
        </button>
      </div>
    </div>
  );
}
