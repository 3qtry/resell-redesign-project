import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { PARTNER_PROJECTS, PRODUCTS } from '../../data/storeData';
import type { PartnerProject } from '../../types/catalog';

interface Point2D {
  x: number;
  y: number;
}

interface MeasuredWeb {
  width: number;
  height: number;
  core: Point2D;
  anchors: Record<string, Point2D>;
}

const LEFT_SLUGS = ['melatonin', 'neverlose-cs2', 'yukicfg'] as const;
const RIGHT_SLUGS = ['starline', 'elysiumcheats', 'general'] as const;
const RING_ORDER = [
  'melatonin',
  'starline',
  'elysiumcheats',
  'general',
  'yukicfg',
  'neverlose-cs2',
] as const;

export const BrutalistPartnerWeb: React.FC<{ mode?: 'home' | 'page' }> = ({ mode = 'home' }) => {
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const coreRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const [web, setWeb] = useState<MeasuredWeb | null>(null);

  const measure = useCallback(() => {
    const stageEl = stageRef.current;
    const coreEl = coreRef.current;
    if (!stageEl || !coreEl) return;

    const width = stageEl.clientWidth;
    const height = stageEl.clientHeight;
    if (width === 0 || height === 0) return;

    const sr = stageEl.getBoundingClientRect();
    const cr = coreEl.getBoundingClientRect();
    if (cr.width === 0 || cr.height === 0) return;

    const core: Point2D = {
      x: cr.left - sr.left + cr.width / 2,
      y: cr.top - sr.top + cr.height / 2,
    };

    const anchors: Record<string, Point2D> = {};
    for (const slug of RING_ORDER) {
      const el = cardRefs.current[slug];
      if (!el) continue;
      const r = el.getBoundingClientRect();
      const isLeft = (LEFT_SLUGS as readonly string[]).includes(slug);
      anchors[slug] = {
        x: isLeft ? r.right - sr.left : r.left - sr.left,
        y: r.top - sr.top + r.height / 2,
      };
    }

    setWeb({ width, height, core, anchors });
  }, []);

  useLayoutEffect(() => {
    measure();
  }, [measure]);

  useEffect(() => {
    const stageEl = stageRef.current;
    if (!stageEl) return;
    let rafId = 0;
    const scheduleMeasure = () => {
      window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(() => measure());
    };
    const ro = new ResizeObserver(scheduleMeasure);
    ro.observe(stageEl);
    window.addEventListener('resize', scheduleMeasure);
    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('resize', scheduleMeasure);
    };
  }, [measure]);

  const hoveredProject: PartnerProject | null =
    PARTNER_PROJECTS.find((p) => p.slug === hoveredSlug) ?? null;

  const buildPolygonPoints = (scale: number): string => {
    if (!web) return '';
    return RING_ORDER.map((slug) => {
      const pt = web.anchors[slug];
      if (!pt) return `${web.core.x},${web.core.y}`;
      return `${(web.core.x + (pt.x - web.core.x) * scale).toFixed(1)},${(
        web.core.y +
        (pt.y - web.core.y) * scale
      ).toFixed(1)}`;
    }).join(' ');
  };

  const renderNode = (slug: string, side: 'left' | 'right', idx: number) => {
    const project = PARTNER_PROJECTS.find((p) => p.slug === slug);
    if (!project) return null;
    const count = PRODUCTS.filter((p) => p.projectSlug === slug).length;
    const active = hoveredSlug === slug;

    const shiftClass =
      idx === 1
        ? ''
        : side === 'left'
          ? 'lg:translate-x-4 xl:translate-x-6'
          : 'lg:-translate-x-4 xl:-translate-x-6';

    return (
      <Link
        key={slug}
        ref={(el) => {
          cardRefs.current[slug] = el;
        }}
        to={`/project/${slug}`}
        onMouseEnter={() => setHoveredSlug(slug)}
        onMouseLeave={() => setHoveredSlug(null)}
        className={`group relative block border bg-[#0D0F14] p-4 transition-all ${shiftClass} ${
          active ? 'border-[#D44B1E] bg-[#141822]' : 'border-[#222733] hover:border-gray-500'
        }`}
      >
        {/* Side Connector Pin */}
        <span
          aria-hidden="true"
          className={`hidden lg:block absolute top-1/2 -translate-y-1/2 h-2.5 w-2.5 border border-[#090A0D] ${
            side === 'left' ? '-right-1.5' : '-left-1.5'
          }`}
          style={{ backgroundColor: active ? project.accentHex : '#D44B1E' }}
        />

        <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-[#1A1F2B]">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className="flex h-7 w-7 sm:h-8 sm:w-8 shrink-0 items-center justify-center font-brutal text-xs sm:text-sm font-black text-black"
              style={{ backgroundColor: project.accentHex }}
            >
              {project.code}
            </span>
            <div className="min-w-0">
              <h3 className="heading-card font-extrabold uppercase text-white truncate">
                {project.name}
              </h3>
              <span className="font-tech-mono text-[10px] text-gray-500 block truncate">
                {project.deliverySummary}
              </span>
            </div>
          </div>

          <span className="font-tech-mono text-[10px] text-gray-400 shrink-0">
            {count} тов.
          </span>
        </div>

        <p className="text-xs text-gray-400 line-clamp-2 mb-2.5 leading-relaxed">
          {project.tagline}
        </p>

        <div className="flex items-center justify-end font-tech-mono text-[10px] uppercase">
          <span className="text-[#D44B1E] font-bold inline-flex items-center gap-1">
            Открыть <ArrowUpRight className="h-3 w-3" />
          </span>
        </div>
      </Link>
    );
  };

  return (
    <section className="relative border-b border-[#202530] bg-[#090A0D]">
      {/* Section Header Strip */}
      <div
        className={`flex flex-wrap items-center justify-between gap-3 px-4 sm:px-8 py-4 ${
          mode === 'page' ? 'lg:border-b' : 'border-b'
        } border-[#202530] bg-[#0D0F14]`}
      >
        <div>
          {mode === 'page' ? (
            <h1 className="heading-page font-extrabold uppercase text-white">
              Партнёрские проекты
            </h1>
          ) : (
            <h2 className="heading-section font-extrabold uppercase text-white">
              Партнёрские проекты
            </h2>
          )}
        </div>

        {mode === 'home' && (
          <Link
            to="/projects"
            className="chamfer-dark px-3.5 py-1.5 font-tech-mono text-[11px] sm:text-xs uppercase tracking-wider whitespace-nowrap shrink-0"
          >
            <span>Все проекты</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>

      {/* Full-Bleed Blueprint Spiderweb Canvas:
          On `/projects` (`mode === 'page'`), hide the mobile fallback node list (< lg) so the 6
          compact spiderweb nodes never duplicate the 6 full-size project cards directly below! */}
      <div
        ref={stageRef}
        style={{ contain: 'layout paint', isolation: 'isolate' }}
        className={`${
          mode === 'page' ? 'hidden lg:block' : 'block'
        } relative w-full max-w-full px-5 sm:px-8 lg:px-12 py-6 lg:py-10 overflow-hidden`}
      >
        {/* Continuous Central Spine Shaft Background (`ChainGPT Labs` continuity!) */}
        <div
          aria-hidden="true"
          className="hidden lg:block pointer-events-none absolute left-1/2 top-0 bottom-0 -translate-x-1/2 w-16 spine-shaft-bg z-0"
        />

        {web && (
          <svg
            viewBox={`0 0 ${web.width} ${web.height}`}
            preserveAspectRatio="none"
            aria-hidden="true"
            className="hidden lg:block pointer-events-none absolute inset-0 h-full w-full z-10 overflow-hidden"
          >
            {/* Concentric Angular Spiderweb Rings */}
            {[0.3, 0.55, 0.78, 1.0].map((sc, idx) => (
              <polygon
                key={sc}
                points={buildPolygonPoints(sc)}
                fill="none"
                stroke={
                  hoveredProject && idx >= 2
                    ? `${hoveredProject.accentHex}66`
                    : 'rgba(255, 255, 255, 0.09)'
                }
                strokeWidth={idx === 3 ? 1.5 : 1}
                strokeDasharray={idx % 2 === 0 ? '4 4' : undefined}
              />
            ))}

            {/* 6 Spiderweb Spokes + Intersection Cross-Pins + Signal Packets */}
            {RING_ORDER.map((slug, idx) => {
              const target = web.anchors[slug];
              const proj = PARTNER_PROJECTS.find((p) => p.slug === slug);
              if (!target || !proj) return null;

              const active = hoveredSlug === slug;
              const { core } = web;
              const midX = (core.x + target.x) * 0.5;
              const dy = target.y - core.y;
              const ctrlY = (core.y + target.y) * 0.5 + (Math.abs(dy) < 20 ? -12 : dy > 0 ? -16 : 16);
              const d = `M ${core.x.toFixed(1)} ${core.y.toFixed(1)} Q ${midX.toFixed(
                1
              )} ${ctrlY.toFixed(1)} ${target.x.toFixed(1)} ${target.y.toFixed(1)}`;

              return (
                <g key={slug}>
                  {active && (
                    <path d={d} fill="none" stroke={proj.accentHex} strokeWidth="6" strokeOpacity="0.24" />
                  )}
                  <path
                    d={d}
                    fill="none"
                    stroke={active ? proj.accentHex : 'rgba(255,255,255,0.24)'}
                    strokeWidth={active ? 2.4 : 1.2}
                  />
                  {[0.3, 0.55, 0.78].map((sc) => (
                    <rect
                      key={sc}
                      x={core.x + (target.x - core.x) * sc - 2.5}
                      y={core.y + (target.y - core.y) * sc - 2.5}
                      width="5"
                      height="5"
                      fill={active ? proj.accentHex : '#333B4D'}
                    />
                  ))}
                  <circle r={active ? 4.5 : 3} fill={proj.accentHex}>
                    <animateMotion dur={`${2.2 + idx * 0.32}s`} repeatCount="indefinite" path={d} />
                  </circle>
                </g>
              );
            })}
          </svg>
        )}

        {/* 12-Column Collision-Proof Spiderweb Nodes + Central Spine Core */}
        <div className="relative z-20 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-4 lg:gap-8 items-center">
          <div className="lg:col-span-4 space-y-4">
            {LEFT_SLUGS.map((s, idx) => renderNode(s, 'left', idx))}
          </div>

          <div className="hidden lg:flex lg:col-span-4 items-center justify-center py-14">
            <div
              ref={coreRef}
              className="w-full max-w-[230px] border-2 bg-[#090A0D] p-5 text-center space-y-3 shadow-[0_0_60px_rgba(0,0,0,0.95)]"
              style={{
                borderColor: hoveredProject ? hoveredProject.accentHex : '#D44B1E',
              }}
            >
              <div className="mx-auto flex h-11 w-11 items-center justify-center bg-[#D44B1E] font-brutal text-xl font-black text-black">
                FZ
              </div>
              <div>
                <span className="font-tech-mono text-[10px] uppercase tracking-widest text-[#26A669] block">
                  ● SPINE_ROUTER
                </span>
                <div className="font-brutal text-lg font-extrabold uppercase text-white">
                  FAYZER CORE
                </div>
              </div>

              <div className="border border-[#222733] bg-[#0D0F14] px-2.5 py-2 font-tech-mono text-[10px]">
                {hoveredProject ? (
                  <>
                    <span
                      className="block font-bold uppercase truncate"
                      style={{ color: hoveredProject.accentHex }}
                    >
                      &gt; {hoveredProject.name}
                    </span>
                    <span className="text-gray-400 block truncate mt-0.5">
                      {hoveredProject.deliverySummary}
                    </span>
                  </>
                ) : (
                  <>
                    <span className="text-white font-bold">{PRODUCTS.length} MODULES</span>
                    <span className="text-gray-500 block mt-0.5">6 VERIFIED NODES</span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 space-y-4">
            {RIGHT_SLUGS.map((s, idx) => renderNode(s, 'right', idx))}
          </div>
        </div>
      </div>
    </section>
  );
};
