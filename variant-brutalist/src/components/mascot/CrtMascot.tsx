import React, { useEffect, useRef, useState } from 'react';
import type { MascotMood } from '../../types/catalog';
import { useDeck } from '../../context/DeckContext';

interface CrtMascotProps {
  moodOverride?: MascotMood;
  size?: 'poster' | 'compact';
  statusLine?: string;
  screenMode?: 'eyes' | 'telegram';
  glitching?: boolean;
}

const MOOD_CAPTIONS: Record<MascotMood, string> = {
  idle: 'KEY_POOL :: <60S',
  happy: 'ACCESS_OK :: READY',
  search: 'SCANNING_DB...',
  sleep: 'POOL_EMPTY [X_X]',
  money: 'DISPATCH :: 0% FEE',
  love: 'PROMO_ACCEPTED',
  api: 'XENFORO_API :: OK',
  alert: 'INPUT_REQUIRED',
};

/**
 * 3D Retro-CRT Mascot with unified SVG HUD inside the perspective CRT glass aperture:
 * Rendering `CRT-01`, `24/7`, pixel eyes, and bottom telemetry inside one proportional
 * SVG `viewBox` prevents line-wrapping or vertical displacement at compact sizes.
 */
export const CrtMascot: React.FC<CrtMascotProps> = ({
  moodOverride,
  size = 'poster',
  statusLine,
  screenMode = 'eyes',
  glitching = false,
}) => {
  const { mascotMood, setMascotMood } = useDeck();
  const activeMood = moodOverride ?? mascotMood;

  const containerRef = useRef<HTMLDivElement | null>(null);
  const [eyeOffset, setEyeOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isBlinking, setIsBlinking] = useState<boolean>(false);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const centerX = rect.left + rect.width * 0.45;
      const centerY = rect.top + rect.height * 0.41;

      const dx = (e.clientX - centerX) / (window.innerWidth * 0.45);
      const dy = (e.clientY - centerY) / (window.innerHeight * 0.45);

      const clamp = (v: number, m: number) => Math.max(-m, Math.min(m, v));
      setEyeOffset({ x: clamp(dx * 7, 7), y: clamp(dy * 5, 5) });
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  useEffect(() => {
    let timeoutId: number | undefined;
    const interval = window.setInterval(() => {
      setIsBlinking(true);
      timeoutId = window.setTimeout(() => setIsBlinking(false), 140);
    }, 3800);
    return () => {
      window.clearInterval(interval);
      if (timeoutId) window.clearTimeout(timeoutId);
    };
  }, []);

  const handleClick = () => {
    setMascotMood('happy');
    window.setTimeout(() => setMascotMood('idle'), 1600);
  };

  const isErrorOrSleep = activeMood === 'sleep' || activeMood === 'alert';
  const phosphorColor = isErrorOrSleep ? '#D44B1E' : '#26A669';
  const caption = (statusLine ?? MOOD_CAPTIONS[activeMood]).slice(0, 22);

  return (
    <div
      ref={containerRef}
      className={`relative select-none ${
        size === 'poster'
          ? 'w-[250px] sm:w-[335px] lg:w-[385px] xl:w-[420px] mx-auto'
          : 'w-[190px] sm:w-[215px] mx-auto'
      }`}
    >

      <button
        type="button"
        onClick={handleClick}
        title="Нажми на терминал оператора"
        className="group relative block w-full cursor-pointer focus:outline-none"
      >
        <img
          src={`${import.meta.env.BASE_URL}assets/3d/mascot-crt.png`}
          alt="Fayzer 3D CRT Operator"
          className="relative z-10 w-full h-auto drop-shadow-[0_28px_38px_rgba(0,0,0,0.92)] transition-transform duration-300 group-hover:scale-[1.02]"
          draggable={false}
        />

        {/* Perspective-Locked Live CRT Phosphor Screen with Strict Paint Containment */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute z-20 overflow-hidden"
          style={{
            left: '22.4%',
            top: '24.2%',
            width: '43.8%',
            height: '32.0%',
            borderRadius: '10% / 12%',
            contain: 'strict',
            willChange: 'transform',
            backfaceVisibility: 'hidden',
            transform: 'perspective(520px) rotateY(-6deg) rotateX(2deg) rotateZ(1.2deg)',
            background: isErrorOrSleep
              ? 'radial-gradient(circle at 50% 45%, rgba(212, 75, 30, 0.14) 0%, rgba(5, 10, 8, 0.4) 85%)'
              : 'radial-gradient(circle at 50% 45%, rgba(38, 166, 105, 0.12) 0%, rgba(4, 12, 8, 0.35) 85%)',
          }}
        >
          <svg
            viewBox="0 0 120 88"
            className={`h-full w-full block ${glitching ? 'crt-screen-glitch' : ''}`}
            preserveAspectRatio="xMidYMid meet"
          >
            {/* Top Telemetry Row — fixed inside 120x88 coordinate space, never wraps */}
            <g opacity="0.82" fill={phosphorColor} className="font-tech-mono">
              <circle cx="11" cy="11.5" r="2" />
              <text x="16" y="14" fontSize="7.2" fontWeight="600" letterSpacing="0.6">
                {screenMode === 'telegram' ? 'TG-BOT' : 'CRT-01'}
              </text>
              <text
                x="110"
                y="14"
                fontSize="7.2"
                fontWeight="600"
                letterSpacing="0.6"
                textAnchor="end"
              >
                24/7
              </text>
            </g>

            {screenMode === 'telegram' ? (
              /* Retro CRT Phosphor-Green Telegram Paper Plane */
              <g
                className="phosphor-glow"
                style={{
                  willChange: 'transform',
                  transform: `translate3d(${37.5 + eyeOffset.x * 0.75}px, ${21.5 + eyeOffset.y * 0.65}px, 0) scale(1.88)`,
                  transition: 'transform 90ms ease-out',
                }}
              >
                <rect x="0" y="0" width="24" height="24" fill="rgba(0,0,0,0.001)" />
                {/* Main glowing phosphor-green paper airplane wings */}
                <path
                  d="M21.8 3.2L2.1 10.9c-.8.3-.8 1.5.1 1.7l4.8 1.5 1.8 5.6c.2.7 1.1.9 1.6.4l2.7-2.6 5.1 3.7c.7.5 1.7.1 1.9-.7L23.4 4.6c.2-1-.7-1.8-1.6-1.4z"
                  fill={phosphorColor}
                />
                {/* Deep CRT inner fold crease for unmistakable Telegram silhouette */}
                <path d="M8.8 13.7L19.8 6.5L11.4 15.2L10.6 19.3Z" fill="#07281A" />
                {/* Secondary shadow fold facet */}
                <path d="M11.4 15.2L13.8 16.9L10.6 19.3Z" fill="#135A39" />
              </g>
            ) : (
              /* Center Cursor-Tracking Pixel Eyes (fixed 36x20 filter bounds so blinking never shifts drop-shadow region) */
              <g
                className="phosphor-glow"
                shapeRendering="crispEdges"
                style={{
                  willChange: 'transform',
                  transform: `translate3d(${20.4 + eyeOffset.x * 1.35}px, ${22 + eyeOffset.y * 1.25}px, 0) scale(2.2)`,
                  transition: 'transform 90ms ease-out',
                }}
              >
                <rect x="0" y="0" width="36" height="20" fill="rgba(0,0,0,0.001)" />
                {isBlinking && activeMood !== 'sleep' ? (
                  <g fill={phosphorColor}>
                    <rect x="7" y="9" width="7" height="2" />
                    <rect x="22" y="9" width="7" height="2" />
                  </g>
                ) : activeMood === 'sleep' ? (
                  <g fill={phosphorColor}>
                    <rect x="7" y="6" width="2" height="2" />
                    <rect x="11" y="6" width="2" height="2" />
                    <rect x="9" y="8" width="2" height="2" />
                    <rect x="7" y="10" width="2" height="2" />
                    <rect x="11" y="10" width="2" height="2" />

                    <rect x="22" y="6" width="2" height="2" />
                    <rect x="26" y="6" width="2" height="2" />
                    <rect x="24" y="8" width="2" height="2" />
                    <rect x="22" y="10" width="2" height="2" />
                    <rect x="26" y="10" width="2" height="2" />

                    <rect x="14" y="14" width="8" height="2" />
                  </g>
                ) : activeMood === 'happy' || activeMood === 'love' ? (
                  <g fill={phosphorColor}>
                    <rect x="7" y="8" width="2" height="2" />
                    <rect x="9" y="6" width="3" height="2" />
                    <rect x="12" y="8" width="2" height="2" />

                    <rect x="22" y="8" width="2" height="2" />
                    <rect x="24" y="6" width="3" height="2" />
                    <rect x="27" y="8" width="2" height="2" />

                    <rect x="14" y="13" width="2" height="2" />
                    <rect x="16" y="15" width="4" height="2" />
                    <rect x="20" y="13" width="2" height="2" />
                  </g>
                ) : activeMood === 'search' ? (
                  <g fill={phosphorColor}>
                    <rect x="7" y="5" width="7" height="2" />
                    <rect x="7" y="12" width="7" height="2" />
                    <rect x="7" y="7" width="2" height="5" />
                    <rect x="12" y="7" width="2" height="5" />
                    <rect x="9" y="8" width="3" height="3" />

                    <rect x="22" y="5" width="7" height="2" />
                    <rect x="22" y="12" width="7" height="2" />
                    <rect x="22" y="7" width="2" height="5" />
                    <rect x="27" y="7" width="2" height="5" />
                    <rect x="24" y="8" width="3" height="3" />
                  </g>
                ) : (
                  <g fill={phosphorColor}>
                    <rect x="9" y="4" width="4" height="11" />
                    <rect x="23" y="4" width="4" height="11" />
                  </g>
                )}
              </g>
            )}

            {/* Bottom Telemetry Caption — centered, single-line, proportionally scaled */}
            <text
              x="60"
              y="79"
              fill={phosphorColor}
              opacity="0.82"
              fontSize="6.4"
              fontWeight="600"
              letterSpacing="0.5"
              textAnchor="middle"
              className="font-tech-mono uppercase"
            >
              {caption}
            </text>
          </svg>

          {glitching && (
            <div className="pointer-events-none absolute inset-0 crt-glitch-bars" />
          )}

          <div className="pointer-events-none absolute inset-0 crt-scanlines opacity-55" />
        </div>
      </button>
    </div>
  );
};
