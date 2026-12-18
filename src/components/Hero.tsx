import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Compass, Star } from 'lucide-react';
import { IMAGES } from '../data/loftData';
import {
  AnimatedNumber,
  Reveal,
  useDirectParallax,
  usePrefersReducedMotion,
} from './MotionPrimitives';

interface HeroProps {
  onStartStudio: () => void;
}

const CYCLING_WORDS = ['bedroom', 'home office', 'ensuite', 'playroom', 'studio'];

const KEY_METRICS = [
  { numeric: 286, prefix: '', suffix: '+', label: 'London lofts completed since 2012' },
  { numeric: 7, prefix: '', suffix: ' wks', label: 'Average rear dormer build on site' },
  { numeric: 84, prefix: '+£', suffix: 'k', label: 'Typical London resale value uplift' },
  { numeric: 10, prefix: '', suffix: ' yr', label: 'Structural & weather-tight guarantee' },
];

export const Hero: React.FC<HeroProps> = ({ onStartStudio }) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const bgImgRef = useRef<HTMLImageElement | null>(null);
  const fgCardRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = usePrefersReducedMotion();
  const [wordIndex, setWordIndex] = useState(0);

  useDirectParallax(sectionRef, bgImgRef, 40, 'scale(1.06)');
  useDirectParallax(sectionRef, fgCardRef, -14);

  useEffect(() => {
    if (reducedMotion) return;
    const timer = window.setInterval(() => {
      setWordIndex((prev) => (prev + 1) % CYCLING_WORDS.length);
    }, 2400);
    return () => window.clearInterval(timer);
  }, [reducedMotion]);

  return (
    <section
      ref={sectionRef}
      id="top"
      className="relative overflow-hidden bg-[#0A162D] text-white py-8 sm:py-10 lg:min-h-[calc(100vh-4rem)] lg:flex lg:items-center"
    >
      {/* Full-Bleed Background Architectural Hero with Cobalt Blue Shade Overflow */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <img
          ref={bgImgRef}
          src={IMAGES.heroSkylight}
          alt=""
          referrerPolicy="no-referrer"
          className="h-[118%] w-full object-cover will-change-transform opacity-60"
          style={{ transform: 'translate3d(0, 0, 0) scale(1.06)' }}
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#071124]/92 via-[#0E2454]/82 to-[#1D4ED8]/62" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#071124] via-transparent to-[#071124]/45" />
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-6 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-7 flex flex-col justify-center">
            <Reveal delayMs={0}>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#93C5FD] mb-3">
                London Architectural Design &amp; Build
              </p>
            </Reveal>

            <Reveal delayMs={50}>
              <h1 className="font-display text-3xl sm:text-5xl lg:text-[3.25rem] font-bold tracking-tight text-white leading-[1.08] max-w-2xl">
                Your next{' '}
                <span className="inline-flex overflow-hidden align-bottom text-[#60A5FA] border-b-2 border-[#3B82F6]/70 pb-0.5">
                  <span key={wordIndex} className="inline-block animate-word-enter">
                    {CYCLING_WORDS[wordIndex]}
                  </span>
                </span>{' '}
                is right above you.
              </h1>
            </Reveal>

            <Reveal delayMs={100}>
              <p className="mt-4 text-sm sm:text-base text-[#DBEAFE]/90 leading-relaxed max-w-xl">
                Explore your roof geometry in real time, spin an interactive 3D loft room built to your layout, and get a fixed-price estimate in writing—with drawings, approvals, and build handled by one London team.
              </p>
            </Reveal>

            <Reveal delayMs={150}>
              <div className="mt-6 flex flex-wrap items-center gap-3 sm:gap-4">
                <button
                  type="button"
                  onClick={onStartStudio}
                  className="inline-flex items-center justify-center gap-2.5 rounded-lg bg-[#2563EB] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1D4ED8] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#93C5FD]"
                >
                  Launch 3D Loft Studio
                  <ArrowRight className="h-4 w-4" />
                </button>

                <a
                  href="#loft-types"
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/25 bg-white/10 px-4 py-3 text-sm font-semibold text-white hover:bg-white/20 transition-colors whitespace-nowrap shrink-0"
                >
                  Compare 4 Roof Types
                </a>
              </div>
            </Reveal>

            <Reveal delayMs={190}>
              <div className="mt-6 pt-4 border-t border-white/15 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs sm:text-sm text-[#CBD5E1]">
                <span className="inline-flex items-center gap-1.5 font-mono-num font-semibold text-white">
                  <Star className="h-4 w-4 fill-[#FBBF24] text-[#FBBF24]" />
                  4.9 / 5
                </span>
                <span aria-hidden="true">·</span>
                <span>212 verified London reviews</span>
                <span aria-hidden="true">·</span>
                <span>LABC building control approved</span>
              </div>
            </Reveal>
          </div>

          <div ref={fgCardRef} className="lg:col-span-5 will-change-transform">
            <Reveal delayMs={110}>
              <div className="rounded-2xl border border-white/20 bg-[#0B1730]/88 p-4 sm:p-5 space-y-3.5">
                <div className="flex items-center justify-between text-xs font-semibold text-[#93C5FD]">
                  <span>LIVE ARCHITECTURAL MODEL</span>
                  <span className="font-mono-num text-white/80">N10 · W13 · HA1</span>
                </div>

                <div className="aspect-[16/9] max-h-[210px] w-full rounded-xl overflow-hidden border border-white/15 bg-[#0F172A]">
                  <img
                    src={IMAGES.dormerBedroom}
                    alt="Completed rear dormer loft bedroom with eaves storage"
                    referrerPolicy="no-referrer"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                </div>

                <div className="flex items-end justify-between gap-4 pt-1">
                  <div>
                    <p className="text-xs text-[#94A3B8]">
                      Avg. added floor space ·{' '}
                      <AnimatedNumber value={34} suffix=" m²" className="text-white font-semibold" />
                    </p>
                    <p className="mt-0.5 font-display text-base sm:text-lg font-semibold text-white">
                      Fixed-price steel, stairs &amp; handover.
                    </p>
                  </div>

                  <a
                    href="#loft-studio"
                    className="inline-flex items-center gap-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] px-3.5 py-2 rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    <Compass className="h-4 w-4" />
                    Try 3D
                  </a>
                </div>
              </div>
            </Reveal>
          </div>
        </div>

        <Reveal delayMs={140}>
          <div className="mt-6 lg:mt-8 grid grid-cols-2 lg:grid-cols-4 border border-white/15 bg-[#09152B]/85 rounded-xl divide-y lg:divide-y-0 lg:divide-x divide-white/15">
            {KEY_METRICS.map((metric) => (
              <div key={metric.label} className="p-3.5 sm:p-4">
                <div className="font-mono-num text-xl sm:text-2xl font-semibold tracking-tight text-white">
                  <AnimatedNumber
                    value={metric.numeric}
                    prefix={metric.prefix}
                    suffix={metric.suffix}
                    durationMs={750}
                  />
                </div>
                <p className="mt-1 text-xs text-[#CBD5E1]">{metric.label}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
};
