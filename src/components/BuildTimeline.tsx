import React, { useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { BUILD_TIMELINE } from '../data/loftData';
import { Reveal, subscribeScroll, usePrefersReducedMotion } from './MotionPrimitives';

const FullHouseArchitecturalSvg: React.FC<{
  activeZone: number;
  gridLayerRef: React.RefObject<SVGGElement | null>;
  houseLayerRef: React.RefObject<SVGGElement | null>;
}> = ({ activeZone, gridLayerRef, houseLayerRef }) => {
  const scaffoldActive = activeZone < 6;

  return (
      <svg
      viewBox="0 0 680 315"
      className="w-full h-auto max-h-[29vh] sm:max-h-[33vh] select-none overflow-hidden rounded-xl"
      role="img"
      aria-label={`Week ${activeZone + 1} full house architectural cross section`}
    >
      <defs>
        <pattern id="fullHouseGrid" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#1E3A8A" strokeWidth="0.65" />
        </pattern>
        <linearGradient id="skyTint" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#091328" />
          <stop offset="100%" stopColor="#0F1D3A" />
        </linearGradient>
      </defs>

      {/* Background Sheet + Direct-DOM Parallax Drafting Grid */}
      <rect width="680" height="315" rx="12" fill="url(#skyTint)" />
      <g ref={gridLayerRef}>
        <rect x="-12" y="-28" width="704" height="386" fill="url(#fullHouseGrid)" opacity="0.6" />
      </g>

      {/* Dimension Guide Rails */}
      <g opacity="0.55" fontFamily="JetBrains Mono, monospace" fontSize="9" fill="#93C5FD">
        <line x1="60" y1="298" x2="620" y2="298" stroke="#475569" strokeWidth="1.5" />
        <line x1="598" y1="56" x2="598" y2="298" stroke="#1E40AF" strokeWidth="1" strokeDasharray="3 3" />
        <text x="606" y="102">LOFT +34m²</text>
        <text x="606" y="186">1ST FLOOR</text>
        <text x="606" y="264">GROUND</text>
      </g>

      {/* Foreground Complete 3-Storey House Cross-Section */}
      <g ref={houseLayerRef}>
        {/* Concrete Strip Foundations & Plinth */}
        <rect x="166" y="294" width="348" height="8" fill="#1E293B" stroke="#475569" strokeWidth="1.2" />

        {/* Ground Floor Structure */}
        <rect
          x="176"
          y="222"
          width="328"
          height="72"
          fill="#0F172A"
          stroke="#475569"
          strokeWidth="1.6"
        />
        <rect x="200" y="238" width="68" height="38" fill="#172554" fillOpacity="0.45" stroke="#64748B" strokeWidth="1.3" />
        <line x1="222" y1="238" x2="222" y2="276" stroke="#64748B" strokeWidth="0.9" />
        <line x1="246" y1="238" x2="246" y2="276" stroke="#64748B" strokeWidth="0.9" />
        <rect x="318" y="244" width="34" height="50" fill="#1E293B" stroke="#64748B" strokeWidth="1.3" />
        <rect x="404" y="238" width="70" height="38" fill="#172554" fillOpacity="0.45" stroke="#64748B" strokeWidth="1.3" />
        <line x1="439" y1="238" x2="439" y2="276" stroke="#64748B" strokeWidth="0.9" />

        {/* First Floor Structure */}
        <rect
          x="176"
          y="148"
          width="328"
          height="74"
          fill="#0F172A"
          stroke="#475569"
          strokeWidth="1.6"
        />
        <rect x="204" y="164" width="46" height="40" fill="#172554" fillOpacity="0.45" stroke="#64748B" strokeWidth="1.3" />
        <line x1="204" y1="184" x2="250" y2="184" stroke="#64748B" strokeWidth="0.9" />
        <rect x="418" y="164" width="46" height="40" fill="#172554" fillOpacity="0.45" stroke="#64748B" strokeWidth="1.3" />
        <line x1="418" y1="184" x2="464" y2="184" stroke="#64748B" strokeWidth="0.9" />

        {/* Existing Ground-to-First Staircase */}
        <polyline
          points="286,294 286,282 298,282 298,270 310,270 310,258 322,258 322,246 334,246 334,234 346,234 346,222"
          fill="none"
          stroke="#64748B"
          strokeWidth="1.7"
        />

        {/* STAGE 0 (Week 1): Full-Height Scaffolding & Weather Cover */}
        <g
          style={{
            opacity: scaffoldActive ? (activeZone === 0 ? 1 : 0.42) : 0,
            transform: scaffoldActive ? 'translateY(0px)' : 'translateY(14px)',
            transition: 'opacity 360ms cubic-bezier(0.16, 1, 0.3, 1), transform 400ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          <line x1="138" y1="42" x2="138" y2="298" stroke="#60A5FA" strokeWidth={activeZone === 0 ? 2.2 : 1.2} />
          <line x1="162" y1="42" x2="162" y2="298" stroke="#60A5FA" strokeWidth={activeZone === 0 ? 2.2 : 1.2} />
          <line x1="518" y1="42" x2="518" y2="298" stroke="#60A5FA" strokeWidth={activeZone === 0 ? 2.2 : 1.2} />
          <line x1="542" y1="42" x2="542" y2="298" stroke="#60A5FA" strokeWidth={activeZone === 0 ? 2.2 : 1.2} />
          {[74, 148, 222].map((ly) => (
            <g key={ly}>
              <line x1="134" y1={ly} x2="176" y2={ly} stroke="#93C5FD" strokeWidth="1.3" />
              <line x1="504" y1={ly} x2="546" y2={ly} stroke="#93C5FD" strokeWidth="1.3" />
            </g>
          ))}
          <polyline
            points="126,50 340,26 554,50"
            fill="none"
            stroke="#93C5FD"
            strokeWidth={activeZone === 0 ? 2.5 : 1.4}
            strokeDasharray={activeZone === 0 ? 'none' : '5 4'}
          />
        </g>

        {/* STAGE 1 (Week 2): Twin Structural Steel Floor & Ridge Beams */}
        <g
          style={{
            opacity: activeZone >= 1 ? 1 : 0.16,
            transform: activeZone >= 1 ? 'translateY(0px)' : 'translateY(-12px)',
            transition: 'opacity 360ms cubic-bezier(0.16, 1, 0.3, 1), transform 400ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          <rect
            x="170"
            y="140"
            width="340"
            height="8"
            fill={activeZone === 1 ? '#3B82F6' : '#1D4ED8'}
            stroke="#93C5FD"
            strokeWidth={activeZone === 1 ? 1.8 : 0.9}
          />
          <rect x="172" y="146" width="16" height="8" fill="#60A5FA" />
          <rect x="492" y="146" width="16" height="8" fill="#60A5FA" />
          <rect
            x="333"
            y="62"
            width="14"
            height="12"
            fill={activeZone === 1 ? '#3B82F6' : '#1D4ED8'}
            stroke="#93C5FD"
            strokeWidth={activeZone === 1 ? 1.8 : 0.9}
          />
        </g>

        {/* STAGE 2 (Week 3): Full Loft Dormer Timber Framing */}
        <g
          style={{
            opacity: activeZone >= 2 ? 1 : 0.15,
            transform: activeZone >= 2 ? 'scale(1)' : 'scale(0.95)',
            transformOrigin: '340px 140px',
            transition: 'opacity 360ms cubic-bezier(0.16, 1, 0.3, 1), transform 400ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          <polygon
            points="166,140 246,64 434,64 514,140"
            fill={activeZone === 2 ? '#1D4ED8' : '#172554'}
            fillOpacity={activeZone === 2 ? '0.48' : '0.42'}
            stroke={activeZone === 2 ? '#93C5FD' : '#3B82F6'}
            strokeWidth={activeZone === 2 ? 2.2 : 1.4}
          />
          <rect
            x="236"
            y="60"
            width="208"
            height="80"
            fill={activeZone === 2 ? '#1D4ED8' : '#0F172A'}
            fillOpacity={activeZone === 2 ? '0.35' : '0.55'}
            stroke={activeZone === 2 ? '#BFDBFE' : '#60A5FA'}
            strokeWidth={activeZone === 2 ? 2.2 : 1.4}
          />
        </g>

        {/* STAGE 3 (Week 4): Architectural Casement Glazing & Light Rays */}
        <g
          style={{
            opacity: activeZone >= 3 ? 1 : 0.14,
            transform: activeZone >= 3 ? 'translateY(0px)' : 'translateY(6px)',
            transition: 'opacity 360ms cubic-bezier(0.16, 1, 0.3, 1), transform 400ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          <rect
            x="256"
            y="74"
            width="62"
            height="52"
            fill={activeZone === 3 ? '#60A5FA' : '#1E3A8A'}
            fillOpacity="0.45"
            stroke="#BFDBFE"
            strokeWidth={activeZone === 3 ? 2.1 : 1.2}
          />
          <line x1="287" y1="74" x2="287" y2="126" stroke="#BFDBFE" strokeWidth="1.1" />
          <rect
            x="362"
            y="74"
            width="62"
            height="52"
            fill={activeZone === 3 ? '#60A5FA' : '#1E3A8A'}
            fillOpacity="0.45"
            stroke="#BFDBFE"
            strokeWidth={activeZone === 3 ? 2.1 : 1.2}
          />
          <line x1="393" y1="74" x2="393" y2="126" stroke="#BFDBFE" strokeWidth="1.1" />
          <g style={{ opacity: activeZone === 3 ? 0.9 : 0, transition: 'opacity 280ms ease' }}>
            <line x1="274" y1="74" x2="246" y2="140" stroke="#93C5FD" strokeWidth="1" strokeDasharray="3 3" />
            <line x1="382" y1="74" x2="356" y2="140" stroke="#93C5FD" strokeWidth="1" strokeDasharray="3 3" />
          </g>
        </g>

        {/* STAGE 4 (Week 5): Continuous 3-Storey Staircase Breakthrough */}
        <g
          style={{
            opacity: activeZone >= 4 ? 1 : 0.14,
            transform: activeZone >= 4 ? 'translateY(0px)' : 'translateY(8px)',
            transition: 'opacity 360ms cubic-bezier(0.16, 1, 0.3, 1), transform 400ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          <polyline
            points="318,222 318,210 330,210 330,198 342,198 342,186 354,186 354,174 366,174 366,162 378,162 378,150 390,150 390,140"
            fill="none"
            stroke={activeZone === 4 ? '#93C5FD' : '#60A5FA'}
            strokeWidth={activeZone === 4 ? 2.6 : 1.7}
          />
          <polyline
            points="286,294 286,282 298,282 298,270 310,270 310,258 322,258 322,246 334,246 334,234 346,234 346,222"
            fill="none"
            stroke={activeZone >= 4 ? '#60A5FA' : '#64748B'}
            strokeWidth={activeZone === 4 ? 2.4 : 1.5}
          />
          <line x1="390" y1="124" x2="390" y2="140" stroke="#93C5FD" strokeWidth="1.8" />
        </g>

        {/* STAGE 5 (Week 6): Warm Interior Fit-out Across All Floors */}
        <g
          style={{
            opacity: activeZone >= 5 ? 1 : 0.12,
            transform: activeZone >= 5 ? 'scale(1)' : 'scale(0.96)',
            transformOrigin: '340px 180px',
            transition: 'opacity 360ms cubic-bezier(0.16, 1, 0.3, 1), transform 400ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          <line x1="184" y1="138" x2="496" y2="138" stroke="#FBBF24" strokeWidth="2.5" />
          <rect x="442" y="102" width="44" height="36" fill="#1D4ED8" fillOpacity="0.45" stroke="#FDE68A" strokeWidth="1.4" />
          <circle cx="290" cy="70" r="3" fill="#FDE68A" />
          <circle cx="390" cy="70" r="3" fill="#FDE68A" />
          <circle cx="228" cy="156" r="2.8" fill="#FDE68A" />
          <circle cx="440" cy="156" r="2.8" fill="#FDE68A" />
          <circle cx="234" cy="230" r="2.8" fill="#FDE68A" />
          <circle cx="438" cy="230" r="2.8" fill="#FDE68A" />
        </g>

        {/* STAGE 6 (Week 7): Completed House Handover & Certificate */}
        <g
          style={{
            opacity: activeZone === 6 ? 1 : 0,
            transform: activeZone === 6 ? 'scale(1)' : 'scale(0.88)',
            transformOrigin: '340px 104px',
            transition: 'opacity 360ms cubic-bezier(0.16, 1, 0.3, 1), transform 400ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          <rect x="176" y="148" width="328" height="146" fill="#1D4ED8" fillOpacity="0.14" />
          <circle cx="340" cy="100" r="19" fill="#15803D" stroke="#BBF7D0" strokeWidth="2" />
          <polyline
            points="331,100 338,107 350,94"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </g>
    </svg>
  );
};

export const BuildTimeline: React.FC = () => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const gridLayerRef = useRef<SVGGElement | null>(null);
  const houseLayerRef = useRef<SVGGElement | null>(null);
  const weekIndexRef = useRef(0);
  const lastWheelStepAtRef = useRef(0);
  const wheelSyncLockUntilRef = useRef(0);

  const reducedMotion = usePrefersReducedMotion();
  const [weekIndex, setWeekIndex] = useState(0);

  const syncStageVisualParallax = (idx: number) => {
    const t = idx / (BUILD_TIMELINE.length - 1);
    if (gridLayerRef.current) {
      gridLayerRef.current.style.transition = 'transform 420ms cubic-bezier(0.16, 1, 0.3, 1)';
      gridLayerRef.current.style.transform = `translate3d(0, ${((t - 0.5) * -14).toFixed(1)}px, 0)`;
    }
    if (houseLayerRef.current) {
      houseLayerRef.current.style.transition = 'transform 420ms cubic-bezier(0.16, 1, 0.3, 1)';
      houseLayerRef.current.style.transform = `translate3d(0, ${((t - 0.5) * 6).toFixed(1)}px, 0)`;
    }
  };

  const scrollToStageIndex = (idx: number, smooth = true) => {
    const clamped = Math.max(0, Math.min(BUILD_TIMELINE.length - 1, idx));
    weekIndexRef.current = clamped;
    setWeekIndex(clamped);
    syncStageVisualParallax(clamped);

    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const trackTopDoc = window.scrollY + rect.top;
    const totalScrollable = Math.max(1, track.offsetHeight - window.innerHeight);
    const targetProgress = (clamped + 0.5) / BUILD_TIMELINE.length;
    wheelSyncLockUntilRef.current = performance.now() + 550;

    window.scrollTo({
      top: trackTopDoc + targetProgress * totalScrollable,
      behavior: smooth ? 'smooth' : 'auto',
    });
  };

  useEffect(() => {
    const unsubscribeScroll = subscribeScroll(() => {
      if (performance.now() < wheelSyncLockUntilRef.current) return;
      const track = trackRef.current;
      if (!track) return;
      const rect = track.getBoundingClientRect();
      const totalScrollable = rect.height - window.innerHeight;
      if (totalScrollable <= 0) return;

      const raw = Math.max(0, Math.min(1, -rect.top / totalScrollable));
      const nextIdx = Math.min(
        BUILD_TIMELINE.length - 1,
        Math.max(0, Math.floor(raw * BUILD_TIMELINE.length))
      );

      if (nextIdx !== weekIndexRef.current) {
        weekIndexRef.current = nextIdx;
        setWeekIndex(nextIdx);
        syncStageVisualParallax(nextIdx);
      }
    });

    const handleWheel = (e: WheelEvent) => {
      if (reducedMotion) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      const track = trackRef.current;
      if (!track) return;

      const rect = track.getBoundingClientRect();
      const isPinned = rect.top <= 72 && rect.bottom >= window.innerHeight - 16;
      if (!isPinned) return;

      const dir = e.deltaY > 0 ? 1 : -1;
      const curr = weekIndexRef.current;

      // Release scroll cleanly once user reaches either end of the 7 stages
      if ((dir > 0 && curr >= BUILD_TIMELINE.length - 1) || (dir < 0 && curr <= 0)) {
        return;
      }

      e.preventDefault();

      if (Math.abs(e.deltaY) < 6) return;
      const now = performance.now();
      if (now - lastWheelStepAtRef.current < 380) return;

      lastWheelStepAtRef.current = now;
      const nextIdx = Math.max(0, Math.min(BUILD_TIMELINE.length - 1, curr + dir));
      scrollToStageIndex(nextIdx, true);
    };

    window.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      unsubscribeScroll();
      window.removeEventListener('wheel', handleWheel);
    };
  }, [reducedMotion]);

  const current = BUILD_TIMELINE[weekIndex];

  return (
    <section id="build-timeline" className="scroll-mt-16 bg-[#0F172A] text-white">
      <div className="mx-auto max-w-6xl px-6 pt-10 pb-3 lg:pt-12 lg:pb-4">
        <Reveal className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#93C5FD]">
            Seven-Week Programme
          </p>
          <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Seven weeks, end to end.
          </h2>
          <p className="mt-1.5 text-xs sm:text-sm text-[#94A3B8] leading-relaxed">
            One scroll per stage—step through all seven weeks inside one fixed frame from scaffold week one to handover in week seven.
          </p>
        </Reveal>
      </div>

      {/* 7-Scroll Step-Locked Tall Track with Single Pinned Card */}
      <div ref={trackRef} className="relative h-[560vh] sm:h-[700vh]">
        <div className="sticky top-16 py-2 sm:py-3">
          <div className="mx-auto max-w-5xl px-4 sm:px-6">
            <div className="rounded-2xl border border-white/15 bg-[#111C33] p-4 sm:p-5 space-y-3">
              {/* Top: Step Indicator Bars + Week & Complete % Readout */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-4 text-xs sm:text-sm font-semibold">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono-num text-[#93C5FD]">{current.code}</span>
                    <span className="hidden sm:inline text-[#64748B]" aria-hidden="true">
                      ·
                    </span>
                    <span className="hidden sm:inline text-white font-medium">{current.title}</span>
                  </div>
                  <span className="font-mono-num text-white">{current.percent}% complete</span>
                </div>

                {/* 7 Discrete Step Segments (1 Scroll = 1 Full Step) */}
                <div className="grid grid-cols-7 gap-1.5" role="group" aria-label="Seven-week scroll progress">
                  {BUILD_TIMELINE.map((stage, idx) => {
                    const completedOrActive = idx <= weekIndex;
                    const active = idx === weekIndex;
                    return (
                      <button
                        key={stage.week}
                        type="button"
                        onClick={() => scrollToStageIndex(idx)}
                        aria-label={`Jump to Week ${stage.week}: ${stage.title}`}
                        className="group text-left focus:outline-none"
                      >
                        <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                          <div
                            className="h-full w-full bg-[#3B82F6] origin-left transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
                            style={{ transform: completedOrActive ? 'scaleX(1)' : 'scaleX(0)' }}
                          />
                        </div>
                        <span
                          className={`mt-1 block font-mono-num text-[10px] transition-colors ${
                            active
                              ? 'text-[#93C5FD] font-semibold'
                              : completedOrActive
                                ? 'text-[#CBD5E1]'
                                : 'text-[#64748B] group-hover:text-[#CBD5E1]'
                          }`}
                        >
                          W0{stage.week}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Center: Complete House Architectural Cross-Section Blueprint */}
              <FullHouseArchitecturalSvg
                activeZone={current.activeZone}
                gridLayerRef={gridLayerRef}
                houseLayerRef={houseLayerRef}
              />

              {/* Bottom Sub-Card: Active Week Text Content & Deliverables */}
              <div className="rounded-xl border border-white/10 bg-[#0A1324] p-3.5 sm:p-4">
                <div key={current.week} className="animate-panel-enter">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-display text-base sm:text-xl font-bold text-white">
                      {current.title}
                    </h3>
                    <span className="font-mono-num text-xs font-semibold text-[#93C5FD]">
                      Stage {current.week} of 7
                    </span>
                  </div>

                  <p className="mt-1.5 text-xs sm:text-sm text-[#CBD5E1] leading-relaxed">
                    {current.summary}
                  </p>

                  <div className="mt-3 pt-2.5 border-t border-white/10 grid grid-cols-1 sm:grid-cols-3 gap-1.5 sm:gap-2">
                    {current.deliverables.map((d) => (
                      <div key={d} className="flex items-center gap-2 text-xs text-white">
                        <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#1D4ED8]/45 text-[#93C5FD] shrink-0">
                          <Check className="h-2.5 w-2.5" />
                        </span>
                        <span className="truncate">{d}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
