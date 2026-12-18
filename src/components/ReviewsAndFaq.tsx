import React, { useRef, useState } from 'react';
import { ArrowRight, ChevronDown, Phone, Star } from 'lucide-react';
import {
  ClientReview,
  FAQS,
  IMAGES,
  LOFT_TYPE_ORDER,
  LOFT_TYPES,
  LoftTypeId,
  REVIEWS,
} from '../data/loftData';
import { AnimatedNumber, Reveal, useDirectParallax } from './MotionPrimitives';

interface ReviewsAndFaqProps {
  onOpenStudio: () => void;
  onSelectLoftAndScroll: (id: LoftTypeId) => void;
}

const RATING_BREAKDOWN = [
  { stars: 5, pct: 92 },
  { stars: 4, pct: 7 },
  { stars: 3, pct: 1 },
];

const ReviewCard: React.FC<{ review: ClientReview }> = ({ review }) => (
  <article className="rounded-xl sm:rounded-2xl border border-[#E2E6EE] bg-white p-3.5 sm:p-6 flex flex-col justify-between">
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="inline-flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-full bg-[#EFF6FF] font-display text-xs sm:text-sm font-bold text-[#1D4ED8] shrink-0">
            {review.initials}
          </span>
          <div className="min-w-0">
            <h3 className="font-display text-xs sm:text-base font-bold text-[#0F172A] truncate">
              {review.name}
            </h3>
            <p className="text-[11px] sm:text-xs text-[#64748B] truncate">
              {review.loftType} · {review.borough}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-0.5 text-[#F59E0B] shrink-0" aria-label="5 out of 5 stars">
          {[0, 1, 2, 3, 4].map((s) => (
            <Star key={s} className="h-3 w-3 sm:h-3.5 sm:w-3.5 fill-current" />
          ))}
        </div>
      </div>
      <p className="mt-3 text-xs sm:text-sm text-[#334155] leading-relaxed">“{review.quote}”</p>
    </div>
  </article>
);

export const ReviewsAndFaq: React.FC<ReviewsAndFaqProps> = ({
  onOpenStudio,
  onSelectLoftAndScroll,
}) => {
  const [openFaqId, setOpenFaqId] = useState<string>(FAQS[0].id);

  const ctaSectionRef = useRef<HTMLElement | null>(null);
  const ctaBgRef = useRef<HTMLImageElement | null>(null);
  useDirectParallax(ctaSectionRef, ctaBgRef, 30, 'scale(1.06)');

  const leftColumnReviews = REVIEWS.filter((_, idx) => idx % 2 === 0);
  const rightColumnReviews = REVIEWS.filter((_, idx) => idx % 2 === 1);

  return (
    <>
      {/* GOOGLE REVIEWS SECTION WITH FAST OPPOSING LOOP & TOP/BOTTOM FADE */}
      <section
        id="reviews"
        className="scroll-mt-16 py-10 lg:py-12 lg:min-h-[calc(100vh-4rem)] lg:flex lg:items-center bg-[#F6F7F9]"
      >
        <div className="mx-auto max-w-6xl w-full px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start mb-6">
            <Reveal className="lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1D4ED8]">
                Homeowner Reviews
              </p>
              <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
                Verified builds across North &amp; West London.
              </h2>
            </Reveal>

            <Reveal delayMs={60} className="lg:col-span-7">
              <div className="rounded-2xl border border-[#E2E6EE] bg-white p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 sm:gap-6">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono-num text-2xl sm:text-3xl font-bold text-[#0F172A]">
                      <AnimatedNumber value={4.9} decimals={1} durationMs={700} />
                    </span>
                    <div className="flex items-center gap-0.5 text-[#F59E0B]">
                      {[0, 1, 2, 3, 4].map((i) => (
                        <Star key={i} className="h-4 w-4 fill-current" />
                      ))}
                    </div>
                  </div>
                  <p className="mt-1 text-xs text-[#475569]">
                    Based on{' '}
                    <AnimatedNumber value={212} durationMs={720} className="font-semibold text-[#0F172A]" />{' '}
                    verified homeowner Google reviews
                  </p>
                </div>

                <div className="flex-1 max-w-xs space-y-1.5">
                  {RATING_BREAKDOWN.map((row) => (
                    <div key={row.stars} className="flex items-center gap-2 text-xs">
                      <span className="font-mono-num text-[#475569] w-6">{row.stars}★</span>
                      <div className="flex-1 h-1.5 rounded-full bg-[#E2E6EE] overflow-hidden">
                        <div className="h-full bg-[#1D4ED8]" style={{ width: `${row.pct}%` }} />
                      </div>
                      <span className="font-mono-num text-[#64748B] w-8 text-right">{row.pct}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>

          {/* Fast Dual-Column Marquee Loop (Always 2 Columns on Mobile & Desktop) with Top/Bottom Fade Scrims */}
          <div className="relative h-[310px] sm:h-[360px] overflow-hidden marquee-group">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 z-10 h-14 sm:h-16 bg-gradient-to-b from-[#F6F7F9] via-[#F6F7F9]/80 to-transparent"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-14 sm:h-16 bg-gradient-to-t from-[#F6F7F9] via-[#F6F7F9]/80 to-transparent"
            />

            <div className="grid grid-cols-2 gap-3 sm:gap-6 h-full items-start">
              <div className="animate-marquee-up space-y-3 sm:space-y-6 will-change-transform">
                {[...leftColumnReviews, ...leftColumnReviews].map((review, idx) => (
                  <ReviewCard key={`col1-${review.id}-${idx}`} review={review} />
                ))}
              </div>

              <div className="animate-marquee-down space-y-3 sm:space-y-6 will-change-transform">
                {[...rightColumnReviews, ...rightColumnReviews].map((review, idx) => (
                  <ReviewCard key={`col2-${review.id}-${idx}`} review={review} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ SECTION */}
      <section id="faq" className="scroll-mt-16 py-10 lg:py-14 bg-white border-t border-[#E2E6EE]">
        <div className="mx-auto max-w-4xl px-6">
          <Reveal className="mb-6">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1D4ED8]">
              Good Questions
            </p>
            <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
              Before you ask.
            </h2>
          </Reveal>

          <div className="divide-y divide-[#E2E6EE] border-y border-[#E2E6EE]">
            {FAQS.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div key={faq.id} className="py-3.5 sm:py-4">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqId(isOpen ? '' : faq.id)}
                    className="w-full flex items-center justify-between gap-4 text-left"
                  >
                    <span className="font-display text-base sm:text-lg font-semibold text-[#0F172A]">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`h-5 w-5 text-[#475569] shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                        isOpen ? 'rotate-180 text-[#1D4ED8]' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-2.5 pr-8 text-sm text-[#475569] leading-relaxed animate-panel-enter">
                      {faq.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FINAL SKYLIGHT CTA BANNER WITH BACKGROUND PARALLAX */}
      <section ref={ctaSectionRef} className="py-10 lg:py-12 bg-white">
        <div className="mx-auto max-w-6xl px-6">
          <Reveal>
            <div className="relative rounded-2xl overflow-hidden bg-[#0F172A] px-6 py-12 sm:px-12 sm:py-16 text-center">
              <img
                ref={ctaBgRef}
                src={IMAGES.heroSkylight}
                alt="Skylight view above completed timber loft suite"
                decoding="async"
                loading="lazy"
                referrerPolicy="no-referrer"
                className="absolute inset-0 h-[116%] w-full object-cover opacity-35 will-change-transform"
                style={{ transform: 'translate3d(0, 0, 0) scale(1.06)' }}
              />
              <div className="relative z-10 mx-auto max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#93C5FD]">
                  Survey Slots Open
                </p>
                <h2 className="mt-2.5 font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white">
                  Look up. That’s your next room.
                </h2>
                <p className="mt-3 text-sm sm:text-base text-[#E2E8F0] leading-relaxed">
                  Configure your roof type in 3D, check your London value uplift, and book a free measured laser survey with fixed-price drawings.
                </p>

                <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
                  <button
                    type="button"
                    onClick={onOpenStudio}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#1D4ED8] px-6 py-3 text-sm font-semibold text-white hover:bg-[#1E40AF] active:scale-[0.98] transition-all"
                  >
                    Design Your Loft in 3D
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <a
                    href="tel:+442081064729"
                    className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-[#0F172A]/80 px-5 py-3 text-sm font-semibold text-white hover:bg-[#0F172A] transition-colors"
                  >
                    <Phone className="h-4 w-4 text-[#93C5FD]" />
                    Call 020 8106 4729
                  </a>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* QUIET ARCHITECTURAL FOOTER */}
      <footer className="border-t border-[#E2E6EE] bg-[#F6F7F9] py-9 sm:py-10">
        <div className="mx-auto max-w-6xl px-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 text-sm">
          <div>
            <p className="font-display text-lg font-bold tracking-tight text-[#0F172A]">
              Alder &amp; Ridge
            </p>
            <p className="mt-2 text-xs text-[#475569] leading-relaxed">
              Design-and-build loft conversions across North, West &amp; South West London. LABCL certified with 10-year structural warranty.
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0F172A] mb-3">
              Loft Structures
            </p>
            <ul className="space-y-2 text-xs text-[#475569]">
              {LOFT_TYPE_ORDER.map((id) => (
                <li key={id}>
                  <button
                    type="button"
                    onClick={() => onSelectLoftAndScroll(id)}
                    className="hover:text-[#1D4ED8] transition-colors"
                  >
                    {LOFT_TYPES[id].name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0F172A] mb-3">
              London Boroughs
            </p>
            <p className="text-xs text-[#475569] leading-relaxed">
              Haringey · Barnet · Ealing · Harrow · Camden · Richmond · Wandsworth · Brent
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0F172A] mb-3">
              Survey Studio
            </p>
            <p className="text-xs text-[#475569]">Mon–Sat · 08:00–18:00</p>
            <p className="mt-1 font-mono-num text-xs font-semibold text-[#0F172A]">
              020 8106 4729
            </p>
            <p className="mt-1 text-xs text-[#475569]">surveys@alderandridge.co.uk</p>
          </div>
        </div>

        <div className="mx-auto max-w-6xl px-6 mt-10 pt-6 border-t border-[#E2E6EE] flex flex-wrap items-center justify-between gap-4 text-xs text-[#64748B]">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>© {new Date().getFullYear()} Alder &amp; Ridge Architectural Lofts Ltd.</span>
            <span aria-hidden="true">·</span>
            <span>Fixed-price structural guarantees</span>
          </div>
        </div>
      </footer>
    </>
  );
};
