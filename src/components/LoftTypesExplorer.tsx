import React, { useEffect, useRef } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import {
  formatGBP,
  LOFT_TYPE_ORDER,
  LOFT_TYPES,
  LoftTypeId,
} from '../data/loftData';
import { AnimatedNumber, Reveal, usePrefersReducedMotion } from './MotionPrimitives';

interface LoftTypesExplorerProps {
  selectedLoft: LoftTypeId;
  onSelectLoft: (id: LoftTypeId) => void;
  onConfigureInStudio: (id: LoftTypeId) => void;
}

interface RoofShapeCoords {
  p1x: number;
  p1y: number;
  p2x: number;
  p2y: number;
  p3x: number;
  p3y: number;
  p4x: number;
  p4y: number;
  ridgeBarY: number;
}

const ROOF_SHAPES: Record<LoftTypeId, RoofShapeCoords> = {
  dormer: {
    p1x: 74,
    p1y: 132,
    p2x: 145,
    p2y: 62,
    p3x: 248,
    p3y: 62,
    p4x: 308,
    p4y: 132,
    ridgeBarY: 56,
  },
  hip: {
    p1x: 74,
    p1y: 132,
    p2x: 146,
    p2y: 62,
    p3x: 296,
    p3y: 62,
    p4x: 296,
    p4y: 132,
    ridgeBarY: 62,
  },
  mansard: {
    p1x: 82,
    p1y: 132,
    p2x: 104,
    p2y: 54,
    p3x: 278,
    p3y: 54,
    p4x: 300,
    p4y: 132,
    ridgeBarY: 54,
  },
  rooflight: {
    p1x: 74,
    p1y: 132,
    p2x: 118,
    p2y: 62,
    p3x: 264,
    p3y: 62,
    p4x: 308,
    p4y: 132,
    ridgeBarY: 62,
  },
};

const MorphingElevationSvg: React.FC<{ loftType: LoftTypeId }> = ({ loftType }) => {
  const reducedMotion = usePrefersReducedMotion();
  const polyRef = useRef<SVGPolygonElement | null>(null);
  const ridgeLineRef = useRef<SVGLineElement | null>(null);
  const ridgeCapRef = useRef<SVGLineElement | null>(null);
  const currentCoordsRef = useRef<RoofShapeCoords>(ROOF_SHAPES[loftType]);

  useEffect(() => {
    const target = ROOF_SHAPES[loftType];
    const applyToDom = (c: RoofShapeCoords) => {
      polyRef.current?.setAttribute(
        'points',
        `${c.p1x.toFixed(1)},${c.p1y.toFixed(1)} ${c.p2x.toFixed(1)},${c.p2y.toFixed(
          1
        )} ${c.p3x.toFixed(1)},${c.p3y.toFixed(1)} ${c.p4x.toFixed(1)},${c.p4y.toFixed(1)}`
      );
      const ry = c.ridgeBarY.toFixed(1);
      ridgeLineRef.current?.setAttribute('y1', ry);
      ridgeCapRef.current?.setAttribute('y1', ry);
      ridgeCapRef.current?.setAttribute('y2', ry);
    };

    if (reducedMotion) {
      currentCoordsRef.current = target;
      applyToDom(target);
      return;
    }

    const startCoords = { ...currentCoordsRef.current };
    const startTime = performance.now();
    const duration = 380;
    let rafId = 0;

    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

    const frame = (now: number) => {
      const raw = Math.min(1, (now - startTime) / duration);
      const t = 1 - Math.pow(1 - raw, 3);
      const next: RoofShapeCoords = {
        p1x: lerp(startCoords.p1x, target.p1x, t),
        p1y: lerp(startCoords.p1y, target.p1y, t),
        p2x: lerp(startCoords.p2x, target.p2x, t),
        p2y: lerp(startCoords.p2y, target.p2y, t),
        p3x: lerp(startCoords.p3x, target.p3x, t),
        p3y: lerp(startCoords.p3y, target.p3y, t),
        p4x: lerp(startCoords.p4x, target.p4x, t),
        p4y: lerp(startCoords.p4y, target.p4y, t),
        ridgeBarY: lerp(startCoords.ridgeBarY, target.ridgeBarY, t),
      };
      currentCoordsRef.current = next;
      applyToDom(next);

      if (raw < 1) {
        rafId = requestAnimationFrame(frame);
      }
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [loftType, reducedMotion]);

  const initial = currentCoordsRef.current;
  const polygonPoints = `${initial.p1x.toFixed(1)},${initial.p1y.toFixed(1)} ${initial.p2x.toFixed(
    1
  )},${initial.p2y.toFixed(1)} ${initial.p3x.toFixed(1)},${initial.p3y.toFixed(
    1
  )} ${initial.p4x.toFixed(1)},${initial.p4y.toFixed(1)}`;

  return (
    <svg
      viewBox="0 0 420 270"
      className="w-full h-auto max-h-[240px] lg:max-h-[260px] select-none"
      role="img"
      aria-label={`${LOFT_TYPES[loftType].name} architectural elevation drawing`}
    >
      <defs>
        <pattern id="archGrid" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#CBD5E1" strokeWidth="0.6" />
        </pattern>
      </defs>

      {/* Architectural Grid Sheet */}
      <rect width="420" height="270" rx="10" fill="#F1F5F9" />
      <rect width="420" height="270" rx="10" fill="url(#archGrid)" opacity="0.7" />

      {/* Ground Line */}
      <line x1="48" y1="226" x2="348" y2="226" stroke="#1E3A8A" strokeWidth="1.6" />

      {/* Lower Two-Storey House Masonry Body */}
      <rect
        x="86"
        y="132"
        width="210"
        height="94"
        fill="#FFFFFF"
        fillOpacity="0.74"
        stroke="#1D4ED8"
        strokeWidth="1.8"
      />
      <line
        x1="86"
        y1="178"
        x2="296"
        y2="178"
        stroke="#1D4ED8"
        strokeWidth="1.1"
        strokeDasharray="4 4"
      />

      {/* Existing Windows & Front Door */}
      <rect x="110" y="144" width="34" height="22" fill="#EFF6FF" stroke="#1D4ED8" strokeWidth="1.3" />
      <rect x="238" y="144" width="34" height="22" fill="#EFF6FF" stroke="#1D4ED8" strokeWidth="1.3" />
      <rect x="110" y="190" width="34" height="22" fill="#EFF6FF" stroke="#1D4ED8" strokeWidth="1.3" />
      <rect x="238" y="190" width="34" height="22" fill="#EFF6FF" stroke="#1D4ED8" strokeWidth="1.3" />
      <rect x="176" y="186" width="28" height="40" fill="#EFF6FF" stroke="#1D4ED8" strokeWidth="1.4" />

      {/* Smoothly Morphing Primary Roof Silhouette */}
      <polygon
        ref={polyRef}
        points={polygonPoints}
        fill="#DBEAFE"
        fillOpacity="0.68"
        stroke="#1D4ED8"
        strokeWidth="1.9"
      />

      {/* Dormer Feature Layer (morphs in place via opacity + transform) */}
      <g
        style={{
          opacity: loftType === 'dormer' ? 1 : 0,
          transform: loftType === 'dormer' ? 'translateY(0px) scale(1)' : 'translateY(6px) scale(0.96)',
          transformOrigin: '196px 90px',
          transition: 'opacity 420ms cubic-bezier(0.16, 1, 0.3, 1), transform 460ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        <rect
          x="138"
          y="56"
          width="116"
          height="62"
          fill="#BFDBFE"
          fillOpacity="0.72"
          stroke="#1D4ED8"
          strokeWidth="2"
        />
        <rect x="154" y="69" width="38" height="36" fill="#FFFFFF" stroke="#1D4ED8" strokeWidth="1.4" />
        <line x1="173" y1="69" x2="173" y2="105" stroke="#1D4ED8" strokeWidth="1" />
        <rect x="202" y="69" width="38" height="36" fill="#FFFFFF" stroke="#1D4ED8" strokeWidth="1.4" />
        <line x1="221" y1="69" x2="221" y2="105" stroke="#1D4ED8" strokeWidth="1" />
      </g>

      {/* Hip-to-Gable Feature Layer */}
      <g
        style={{
          opacity: loftType === 'hip' ? 1 : 0,
          transform: loftType === 'hip' ? 'translateX(0px) scale(1)' : 'translateX(-8px) scale(0.96)',
          transformOrigin: '204px 93px',
          transition: 'opacity 420ms cubic-bezier(0.16, 1, 0.3, 1), transform 460ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        <line
          x1="242"
          y1="62"
          x2="306"
          y2="132"
          stroke="#64748B"
          strokeWidth="1.2"
          strokeDasharray="4 4"
        />
        <rect x="182" y="74" width="44" height="38" fill="#FFFFFF" stroke="#1D4ED8" strokeWidth="1.5" />
        <line x1="204" y1="74" x2="204" y2="112" stroke="#1D4ED8" strokeWidth="1.1" />
        <line x1="182" y1="93" x2="226" y2="93" stroke="#1D4ED8" strokeWidth="1.1" />
      </g>

      {/* Mansard Triple Sash Feature Layer */}
      <g
        style={{
          opacity: loftType === 'mansard' ? 1 : 0,
          transform: loftType === 'mansard' ? 'translateY(0px) scale(1)' : 'translateY(6px) scale(0.96)',
          transformOrigin: '191px 92px',
          transition: 'opacity 420ms cubic-bezier(0.16, 1, 0.3, 1), transform 460ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        <rect x="116" y="70" width="36" height="44" fill="#FFFFFF" stroke="#1D4ED8" strokeWidth="1.4" />
        <line x1="116" y1="92" x2="152" y2="92" stroke="#1D4ED8" strokeWidth="1" />
        <rect x="173" y="70" width="36" height="44" fill="#FFFFFF" stroke="#1D4ED8" strokeWidth="1.4" />
        <line x1="173" y1="92" x2="209" y2="92" stroke="#1D4ED8" strokeWidth="1" />
        <rect x="230" y="70" width="36" height="44" fill="#FFFFFF" stroke="#1D4ED8" strokeWidth="1.4" />
        <line x1="230" y1="92" x2="266" y2="92" stroke="#1D4ED8" strokeWidth="1" />
      </g>

      {/* Rooflight Flush Skylights Feature Layer */}
      <g
        style={{
          opacity: loftType === 'rooflight' ? 1 : 0,
          transform: loftType === 'rooflight' ? 'translateY(0px) scale(1)' : 'translateY(-6px) scale(0.96)',
          transformOrigin: '191px 98px',
          transition: 'opacity 420ms cubic-bezier(0.16, 1, 0.3, 1), transform 460ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        <rect x="122" y="82" width="36" height="32" fill="#FFFFFF" stroke="#1D4ED8" strokeWidth="1.5" />
        <line x1="126" y1="88" x2="152" y2="108" stroke="#93C5FD" strokeWidth="1.2" />
        <rect x="173" y="82" width="36" height="32" fill="#FFFFFF" stroke="#1D4ED8" strokeWidth="1.5" />
        <line x1="177" y1="88" x2="203" y2="108" stroke="#93C5FD" strokeWidth="1.2" />
        <rect x="224" y="82" width="36" height="32" fill="#FFFFFF" stroke="#1D4ED8" strokeWidth="1.5" />
        <line x1="228" y1="88" x2="254" y2="108" stroke="#93C5FD" strokeWidth="1.2" />
      </g>

      {/* Smoothly Adjusting Ridge Height Dimension Marker */}
      <line
        ref={ridgeLineRef}
        x1="334"
        y1={initial.ridgeBarY.toFixed(1)}
        x2="334"
        y2="132"
        stroke="#1E40AF"
        strokeWidth="1.2"
      />
      <line
        ref={ridgeCapRef}
        x1="329"
        y1={initial.ridgeBarY.toFixed(1)}
        x2="339"
        y2={initial.ridgeBarY.toFixed(1)}
        stroke="#1E40AF"
        strokeWidth="1.2"
      />
      <line x1="329" y1="132" x2="339" y2="132" stroke="#1E40AF" strokeWidth="1.2" />
      <text
        x="345"
        y="99"
        fill="#1E3A8A"
        fontSize="11"
        fontWeight="600"
        fontFamily="JetBrains Mono, monospace"
      >
        {LOFT_TYPES[loftType].ridgeHeightM.toFixed(1)} m
      </text>
    </svg>
  );
};

export const LoftTypesExplorer: React.FC<LoftTypesExplorerProps> = ({
  selectedLoft,
  onSelectLoft,
  onConfigureInStudio,
}) => {
  const spec = LOFT_TYPES[selectedLoft];
  const activeIndex = LOFT_TYPE_ORDER.indexOf(selectedLoft);

  const handleScrollToTimeline = () => {
    const el = document.getElementById('build-timeline');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="loft-types"
      className="scroll-mt-16 py-10 lg:py-12 lg:min-h-[calc(100vh-4rem)] lg:flex lg:items-center bg-[#F6F7F9]"
    >
      <div className="mx-auto max-w-6xl px-6 w-full">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
          <Reveal className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1D4ED8]">
              Architectural Options
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A]">
              Four ways to go up.
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[#475569] leading-relaxed">
              Tap through each roof profile to see the elevation morph in place—comparing headroom, build duration, and planning status before launching into 3D.
            </p>
          </Reveal>

          {/* Interactive Loft Type Tab Bar with Smooth Gliding Pill Indicator */}
          <div
            role="tablist"
            aria-label="Loft conversion structures"
            className="relative grid grid-cols-2 sm:grid-cols-4 rounded-xl bg-[#E2E6EE]/80 p-1.5 w-full lg:w-auto"
          >
            <span
              aria-hidden="true"
              className="hidden sm:block absolute top-1.5 bottom-1.5 left-1.5 w-[calc((100%-12px)/4)] rounded-lg bg-white shadow-xs transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
              style={{ transform: `translate3d(${activeIndex * 100}%, 0, 0)` }}
            />
            {LOFT_TYPE_ORDER.map((id) => {
              const item = LOFT_TYPES[id];
              const active = selectedLoft === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onSelectLoft(id)}
                  className={`relative z-10 rounded-lg px-4 py-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white sm:bg-transparent text-[#0F172A] shadow-xs sm:shadow-none'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  {item.shortLabel}
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Blueprint & Specification Card */}
        <Reveal delayMs={80}>
          <div className="grid grid-cols-1 lg:grid-cols-12 rounded-2xl border border-[#E2E6EE] bg-white overflow-hidden">
            {/* Left: Morphing Blueprint Elevation Drawing */}
            <div className="lg:col-span-6 p-5 sm:p-6 bg-[#F8FAFC] border-b lg:border-b-0 lg:border-r border-[#E2E6EE] flex flex-col justify-between">
              <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1D4ED8] mb-3">
                <span key={`code-${selectedLoft}`} className="animate-panel-enter">
                  {spec.blueprintCode}
                </span>
                <span className="font-mono-num text-[#475569]">Scale 1:100</span>
              </div>

              <MorphingElevationSvg loftType={selectedLoft} />

              <div className="mt-3 flex items-center justify-between text-xs text-[#475569]">
                <span key={`suit-${selectedLoft}`} className="font-medium text-[#0F172A] animate-panel-enter">
                  Suitable for: {spec.suitability}
                </span>
                <span className="font-mono-num font-semibold text-[#1D4ED8]">
                  +<AnimatedNumber value={spec.areaSqm} suffix=" m²" durationMs={520} /> floor space
                </span>
              </div>
            </div>

            {/* Right: Smooth In-Place Engineering Summary & Scope */}
            <div className="lg:col-span-6 p-5 sm:p-7 flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3
                    key={`title-${selectedLoft}`}
                    className="font-display text-2xl font-bold text-[#0F172A] animate-panel-enter"
                  >
                    {spec.title}
                  </h3>
                  <span className="font-mono-num text-lg font-semibold text-[#1D4ED8]">
                    from{' '}
                    <AnimatedNumber
                      value={spec.priceFrom}
                      format={formatGBP}
                      durationMs={580}
                    />
                  </span>
                </div>

                <p
                  key={`desc-${selectedLoft}`}
                  className="mt-3 text-sm text-[#475569] leading-relaxed animate-panel-enter"
                >
                  {spec.description}
                </p>

                {/* 3 Architectural Metrics Row with Animated Numbers */}
                <div className="mt-5 grid grid-cols-3 gap-2.5">
                  <div className="rounded-xl bg-[#F6F7F9] border border-[#E2E6EE] p-3">
                    <span className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#64748B]">
                      Adds
                    </span>
                    <span className="mt-0.5 block font-mono-num text-base sm:text-lg font-bold text-[#0F172A]">
                      <AnimatedNumber value={spec.areaSqm} suffix=" m²" durationMs={540} />
                    </span>
                  </div>

                  <div className="rounded-xl bg-[#F6F7F9] border border-[#E2E6EE] p-3">
                    <span className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#64748B]">
                      On site
                    </span>
                    <span className="mt-0.5 block font-mono-num text-base sm:text-lg font-bold text-[#0F172A]">
                      <AnimatedNumber value={spec.weeks} suffix=" wks" durationMs={540} />
                    </span>
                  </div>

                  <div className="rounded-xl bg-[#F6F7F9] border border-[#E2E6EE] p-3">
                    <span className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#64748B]">
                      Planning
                    </span>
                    <span
                      key={`plan-${selectedLoft}`}
                      className="mt-0.5 block font-display text-sm font-bold text-[#0F172A] leading-tight pt-0.5 animate-panel-enter"
                    >
                      {spec.planning}
                    </span>
                  </div>
                </div>

                {/* Included Scope List */}
                <div className="mt-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#64748B] mb-2">
                    Included as standard
                  </p>
                  <ul
                    key={`inc-${selectedLoft}`}
                    className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 animate-panel-enter"
                  >
                    {spec.included.map((item) => (
                      <li key={item} className="flex items-start gap-2 text-xs sm:text-sm text-[#0F172A]">
                        <Check className="h-4 w-4 text-[#1D4ED8] mt-0.5 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-[#E2E6EE] flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onConfigureInStudio(selectedLoft)}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#1D4ED8] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1E40AF] active:scale-[0.98] transition-all"
                >
                  Configure {spec.shortLabel} in 3D
                  <ArrowRight className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={handleScrollToTimeline}
                  className="inline-flex items-center rounded-lg border border-[#CBD5E1] bg-white px-4 py-2.5 text-sm font-semibold text-[#0F172A] hover:border-[#0F172A] transition-colors"
                >
                  See 7-Week Build
                </button>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};
