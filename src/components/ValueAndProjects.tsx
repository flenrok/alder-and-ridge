import React, { useState } from 'react';
import { ArrowRight, ArrowUpRight, MoveHorizontal, X } from 'lucide-react';
import {
  formatGBP,
  IMAGES,
  LOFT_TYPE_ORDER,
  LOFT_TYPES,
  LoftTypeId,
  ProjectCaseStudy,
  PROJECTS,
} from '../data/loftData';
import { AnimatedNumber, Reveal } from './MotionPrimitives';

interface ValueAndProjectsProps {
  selectedLoft: LoftTypeId;
  onSelectLoft: (id: LoftTypeId) => void;
  onConfigureInStudio: (id: LoftTypeId) => void;
}

type ProjectFilter = 'all' | LoftTypeId;

const FILTER_OPTIONS: { id: ProjectFilter; label: string }[] = [
  { id: 'all', label: 'All Builds' },
  { id: 'dormer', label: 'Rear Dormer' },
  { id: 'mansard', label: 'Mansard' },
  { id: 'hip', label: 'Hip to Gable' },
];

const BeforeAfterSlider: React.FC<{
  beforeSrc: string;
  afterSrc: string;
  altBefore: string;
  altAfter: string;
}> = ({ beforeSrc, afterSrc, altBefore, altAfter }) => {
  const [splitPercent, setSplitPercent] = useState(52);

  return (
    <div className="relative w-full aspect-[16/10] sm:aspect-[4/3] lg:max-h-[380px] rounded-xl overflow-hidden border border-[#E2E6EE] bg-[#0F172A] select-none">
      {/* After Image (Full Background) */}
      <img
        src={afterSrc}
        alt={altAfter}
        decoding="async"
        loading="lazy"
        referrerPolicy="no-referrer"
        className="absolute inset-0 h-full w-full object-cover"
      />

      {/* Before Image (Clipped via clip-path for crisp split without squashing) */}
      <img
        src={beforeSrc}
        alt={altBefore}
        decoding="async"
        loading="lazy"
        referrerPolicy="no-referrer"
        className="absolute inset-0 h-full w-full object-cover"
        style={{ clipPath: `inset(0 ${100 - splitPercent}% 0 0)` }}
      />

      {/* Split Hairline & Handle */}
      <div
        className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-white shadow-sm"
        style={{ left: `${splitPercent}%` }}
      >
        <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-white text-[#0F172A] shadow-md flex items-center justify-center border border-[#E2E6EE]">
          <MoveHorizontal className="h-4 w-4" />
        </div>
      </div>

      {/* Labels */}
      <span className="pointer-events-none absolute top-3 left-3 rounded-md bg-[#0F172A]/85 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-white">
        Before · Roof void
      </span>
      <span className="pointer-events-none absolute top-3 right-3 rounded-md bg-[#1D4ED8]/90 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-white">
        After · Handover
      </span>

      {/* Accessible Full-Area Range Input Scrubber */}
      <input
        type="range"
        min={5}
        max={95}
        value={splitPercent}
        onChange={(e) => setSplitPercent(Number(e.target.value))}
        aria-label="Drag to compare before and after loft transformation"
        className="absolute inset-0 h-full w-full opacity-0 cursor-ew-resize"
      />
    </div>
  );
};

export const ValueAndProjects: React.FC<ValueAndProjectsProps> = ({
  selectedLoft,
  onSelectLoft,
  onConfigureInStudio,
}) => {
  const [homeValue, setHomeValue] = useState(650000);
  const [projectFilter, setProjectFilter] = useState<ProjectFilter>('all');
  const [activeProject, setActiveProject] = useState<ProjectCaseStudy | null>(null);

  const spec = LOFT_TYPES[selectedLoft];
  const estimatedUplift = Math.round((homeValue * spec.upliftRatio) / 500) * 500;
  const netEquityGain = estimatedUplift - spec.priceFrom;
  const roiPct = Math.round((netEquityGain / spec.priceFrom) * 100);
  const barMax = Math.max(estimatedUplift, spec.priceFrom * 1.4);

  const filteredProjects =
    projectFilter === 'all' ? PROJECTS : PROJECTS.filter((p) => p.loftType === projectFilter);

  return (
    <>
      {/* SECTION A: INTERACTIVE HOME VALUE CALCULATOR */}
      <section
        id="value-calculator"
        className="scroll-mt-16 py-10 lg:py-12 lg:min-h-[calc(100vh-4rem)] lg:flex lg:items-center bg-[#F6F7F9]"
      >
        <div className="mx-auto max-w-6xl w-full px-6">
          <Reveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-9 items-center rounded-2xl border border-[#E2E6EE] bg-white p-5 sm:p-8">
              <div className="lg:col-span-6 space-y-5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1D4ED8]">
                    London Equity Model
                  </p>
                  <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
                    What could a loft add to your home?
                  </h2>
                  <p className="mt-2 text-sm text-[#475569] leading-relaxed">
                    Adjust your current property value and roof style to compare typical build cost against projected London market valuation uplift.
                  </p>
                </div>

                <div>
                  <div className="flex items-baseline justify-between mb-2">
                    <label htmlFor="home-value-range" className="text-xs font-semibold text-[#0F172A]">
                      Estimated current property value
                    </label>
                    <span className="font-mono-num text-xl font-bold text-[#0F172A]">
                      <AnimatedNumber value={homeValue} format={formatGBP} durationMs={360} />
                    </span>
                  </div>
                  <input
                    id="home-value-range"
                    type="range"
                    min={350000}
                    max={1500000}
                    step={25000}
                    value={homeValue}
                    onChange={(e) => setHomeValue(Number(e.target.value))}
                    className="w-full accent-[#1D4ED8] cursor-pointer"
                  />
                  <div className="mt-1 flex justify-between font-mono-num text-[11px] text-[#64748B]">
                    <span>£350k</span>
                    <span>£925k</span>
                    <span>£1.5m</span>
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-semibold text-[#0F172A] mb-2">
                    Conversion structure
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {LOFT_TYPE_ORDER.map((id) => {
                      const active = selectedLoft === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => onSelectLoft(id)}
                          className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                            active
                              ? 'border-[#1D4ED8] bg-[#EFF6FF] text-[#1D4ED8]'
                              : 'border-[#E2E6EE] bg-white text-[#475569] hover:border-[#94A3B8]'
                          }`}
                        >
                          {LOFT_TYPES[id].shortLabel}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Right: Live Animated Financial Breakdown */}
              <div className="lg:col-span-6 rounded-xl bg-[#F6F7F9] border border-[#E2E6EE] p-6 sm:p-8 space-y-6">
                <div className="grid grid-cols-2 gap-4 pb-6 border-b border-[#E2E6EE]">
                  <div>
                    <span className="block text-xs text-[#64748B]">Projected value added</span>
                    <span className="mt-1 block font-mono-num text-2xl sm:text-3xl font-bold text-[#0F172A]">
                      +<AnimatedNumber value={estimatedUplift} format={formatGBP} durationMs={480} />
                    </span>
                  </div>
                  <div>
                    <span className="block text-xs text-[#64748B]">Estimated net gain</span>
                    <span className="mt-1 block font-mono-num text-2xl sm:text-3xl font-bold text-[#15803D]">
                      +<AnimatedNumber value={netEquityGain} format={formatGBP} durationMs={480} />
                    </span>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-xs font-medium mb-1.5">
                      <span className="text-[#475569]">Guide build cost ({spec.shortLabel})</span>
                      <span className="font-mono-num font-semibold text-[#0F172A]">
                        <AnimatedNumber value={spec.priceFrom} format={formatGBP} durationMs={420} />
                      </span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-[#E2E6EE] overflow-hidden">
                      <div
                        className="h-full w-full bg-[#64748B] origin-left transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                        style={{ transform: `scaleX(${Math.min(1, spec.priceFrom / barMax)})` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-medium mb-1.5">
                      <span className="text-[#475569]">
                        Likely market uplift (+{Math.round(spec.upliftRatio * 100)}%)
                      </span>
                      <span className="font-mono-num font-semibold text-[#1D4ED8]">
                        +<AnimatedNumber value={estimatedUplift} format={formatGBP} durationMs={480} />
                      </span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-[#E2E6EE] overflow-hidden">
                      <div
                        className="h-full w-full bg-[#1D4ED8] origin-left transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                        style={{ transform: `scaleX(${Math.min(1, estimatedUplift / barMax)})` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <p className="text-xs text-[#475569]">
                    Projected build ROI:{' '}
                    <span className="font-mono-num font-semibold text-[#0F172A]">
                      +<AnimatedNumber value={roiPct} suffix="%" durationMs={420} />
                    </span>
                  </p>
                  <button
                    type="button"
                    onClick={() => onConfigureInStudio(selectedLoft)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8] hover:underline"
                  >
                    Open {spec.shortLabel} in 3D Studio
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* SECTION B: BEFORE / AFTER & ELEVATED LONDON HANDOVERS SHOWCASE */}
      <section id="projects" className="scroll-mt-16 py-10 lg:py-14 bg-white border-t border-[#E2E6EE]">
        <div className="mx-auto max-w-6xl px-6">
          {/* Interactive Before & After Spotlight */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center mb-12 lg:mb-14">
            <Reveal className="lg:col-span-5 space-y-4">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1D4ED8]">
                Space Transformation
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
                From dark timber rafters to sunlit living space.
              </h2>
              <p className="text-sm text-[#475569] leading-relaxed">
                Slide across our Muswell Hill dormer conversion to compare the original unfinished loft void against the finished principal suite delivered in week seven.
              </p>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-[#475569]">
                <span className="font-semibold text-[#0F172A]">
                  <AnimatedNumber value={33} suffix=" m²" /> added
                </span>
                <span aria-hidden="true">·</span>
                <span>7 weeks on site</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-num">£54,500 fixed price</span>
              </div>
            </Reveal>

            <Reveal delayMs={100} className="lg:col-span-7">
              <BeforeAfterSlider
                beforeSrc={IMAGES.roofVoidBefore}
                afterSrc={IMAGES.dormerBedroom}
                altBefore="Unfinished dark timber roof void before loft conversion"
                altAfter="Completed sunlit Muswell Hill dormer principal bedroom"
              />
            </Reveal>
          </div>

          {/* Recent Handovers Header + Filter Bar */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
            <Reveal>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1D4ED8]">
                Recent Handovers
              </p>
              <h3 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
                Built across London this year.
              </h3>
            </Reveal>

            <div
              role="tablist"
              aria-label="Filter recent London handovers"
              className="inline-flex flex-wrap items-center gap-1 rounded-xl bg-[#F1F5F9] p-1 border border-[#E2E6EE]"
            >
              {FILTER_OPTIONS.map((opt) => {
                const active = projectFilter === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setProjectFilter(opt.id)}
                    className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-white text-[#0F172A] shadow-xs'
                        : 'text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Interactive Case Study Showcase Cards */}
          <div
            className={`grid grid-cols-1 gap-6 ${
              filteredProjects.length === 1
                ? 'md:grid-cols-1 max-w-2xl'
                : filteredProjects.length === 2
                  ? 'md:grid-cols-2'
                  : 'md:grid-cols-3'
            }`}
          >
            {filteredProjects.map((project, idx) => (
              <Reveal key={project.id} delayMs={idx * 75} className="flex">
                <article
                  onClick={() => setActiveProject(project)}
                  className="group cursor-pointer w-full rounded-2xl border border-[#E2E6EE] bg-[#0F172A] text-white overflow-hidden flex flex-col justify-between transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1.5"
                >
                  <div>
                    <div className="relative aspect-[16/10] overflow-hidden bg-[#1E293B]">
                      <img
                        src={project.imageAfter}
                        alt={`${project.borough} ${project.roomLabel}`}
                        decoding="async"
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover group-hover:scale-[1.06] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A] via-[#0F172A]/25 to-transparent" />

                      <div className="absolute inset-x-0 bottom-0 p-4 flex items-end justify-between gap-3">
                        <div>
                          <p className="text-xs font-medium text-[#93C5FD]">
                            {project.borough} · {project.postcode} ·{' '}
                            {LOFT_TYPES[project.loftType].shortLabel}
                          </p>
                          <p className="mt-0.5 font-mono-num text-sm font-semibold text-white">
                            +{formatGBP(project.valueAdded)} est. value uplift
                          </p>
                        </div>

                        <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white group-hover:bg-[#1D4ED8] transition-colors shrink-0">
                          <ArrowUpRight className="h-4 w-4" />
                        </span>
                      </div>
                    </div>

                    <div className="p-4 sm:p-5">
                      <h4 className="font-display text-lg font-bold text-white leading-snug">
                        {project.title}
                      </h4>
                      <p className="mt-1.5 text-xs sm:text-sm text-[#CBD5E1] leading-relaxed">
                        {project.summary}
                      </p>
                    </div>
                  </div>

                  {/* Architectural 3-Column Spec Footer */}
                  <div className="grid grid-cols-3 divide-x divide-white/10 border-t border-white/10 bg-[#0B1324] text-center">
                    <div className="py-2.5 px-2">
                      <span className="block text-[10px] uppercase tracking-wider text-[#94A3B8]">
                        Space
                      </span>
                      <span className="font-mono-num text-xs font-semibold text-white">
                        +{project.areaSqm} m²
                      </span>
                    </div>
                    <div className="py-2.5 px-2">
                      <span className="block text-[10px] uppercase tracking-wider text-[#94A3B8]">
                        On site
                      </span>
                      <span className="font-mono-num text-xs font-semibold text-white">
                        {project.weeks} wks
                      </span>
                    </div>
                    <div className="py-2.5 px-2">
                      <span className="block text-[10px] uppercase tracking-wider text-[#94A3B8]">
                        Contract
                      </span>
                      <span className="font-mono-num text-xs font-semibold text-[#93C5FD]">
                        {formatGBP(project.fixedPrice)}
                      </span>
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Project Detail Modal */}
      {activeProject && (
        <div
          className="fixed inset-0 z-50 bg-[#0F172A]/75 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
        >
          <div className="w-full max-w-2xl rounded-2xl bg-white border border-[#E2E6EE] overflow-hidden shadow-xl max-h-[92vh] overflow-y-auto animate-panel-enter">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#E2E6EE]">
              <div>
                <p className="text-xs font-medium text-[#475569]">
                  {activeProject.borough} · {activeProject.postcode} ·{' '}
                  {LOFT_TYPES[activeProject.loftType].name}
                </p>
                <h4 id="project-modal-title" className="font-display text-xl font-bold text-[#0F172A]">
                  {activeProject.title}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setActiveProject(null)}
                aria-label="Close project details"
                className="rounded-lg p-2 text-[#475569] hover:bg-[#F6F7F9] hover:text-[#0F172A]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <BeforeAfterSlider
                beforeSrc={activeProject.imageBefore}
                afterSrc={activeProject.imageAfter}
                altBefore={`${activeProject.borough} roof void before conversion`}
                altAfter={`${activeProject.borough} completed loft conversion`}
              />

              <p className="text-sm text-[#475569] leading-relaxed">{activeProject.summary}</p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="rounded-lg bg-[#F6F7F9] p-3">
                  <span className="block text-[11px] text-[#64748B]">Floor added</span>
                  <span className="font-mono-num text-base font-bold text-[#0F172A]">
                    {activeProject.areaSqm} m²
                  </span>
                </div>
                <div className="rounded-lg bg-[#F6F7F9] p-3">
                  <span className="block text-[11px] text-[#64748B]">Build time</span>
                  <span className="font-mono-num text-base font-bold text-[#0F172A]">
                    {activeProject.weeks} weeks
                  </span>
                </div>
                <div className="rounded-lg bg-[#F6F7F9] p-3">
                  <span className="block text-[11px] text-[#64748B]">Fixed price</span>
                  <span className="font-mono-num text-base font-bold text-[#0F172A]">
                    {formatGBP(activeProject.fixedPrice)}
                  </span>
                </div>
                <div className="rounded-lg bg-[#F6F7F9] p-3">
                  <span className="block text-[11px] text-[#64748B]">Est. uplift</span>
                  <span className="font-mono-num text-base font-bold text-[#15803D]">
                    +{formatGBP(activeProject.valueAdded)}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-[#E2E6EE]">
                <button
                  type="button"
                  onClick={() => setActiveProject(null)}
                  className="rounded-lg border border-[#CBD5E1] px-4 py-2.5 text-sm font-semibold text-[#0F172A]"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const targetType = activeProject.loftType;
                    setActiveProject(null);
                    onConfigureInStudio(targetType);
                  }}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#1D4ED8] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1E40AF]"
                >
                  Configure Similar {LOFT_TYPES[activeProject.loftType].shortLabel} in 3D
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
