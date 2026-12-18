import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bath,
  BedDouble,
  Calendar,
  CalendarClock,
  Check,
  Compass,
  Eye,
  EyeOff,
  Monitor,
  RotateCcw,
  Shapes,
  Sun,
  Sunset,
  Trash2,
  Zap,
} from 'lucide-react';
import {
  DaylightMode,
  FLOOR_FINISHES,
  FloorFinishId,
  formatGBP,
  LOFT_TYPE_ORDER,
  LOFT_TYPES,
  LoftTypeId,
  ROOM_TYPES,
  RoomTypeId,
  SavedDesign,
  TIMING_OPTIONS,
  TimingId,
  WALL_FINISHES,
  WallFinishId,
} from '../data/loftData';
import { CameraPreset, LoftRoomCanvas } from './LoftRoomCanvas';
import { AnimatedNumber, Reveal } from './MotionPrimitives';

const RoofOptionIcon: React.FC<{ id: LoftTypeId; active: boolean }> = ({ id, active }) => {
  const stroke = active ? '#1D4ED8' : '#475569';
  return (
    <svg viewBox="0 0 36 28" className="h-7 w-9 shrink-0" fill="none" aria-hidden="true">
      {id === 'dormer' && (
        <>
          <path d="M4 22L13 8H24L32 22H4Z" stroke={stroke} strokeWidth="1.7" strokeLinejoin="round" />
          <rect x="13" y="6" width="14" height="10" fill={active ? '#DBEAFE' : '#F1F5F9'} stroke={stroke} strokeWidth="1.7" />
          <rect x="17" y="9" width="6" height="4" fill="#FFFFFF" stroke={stroke} strokeWidth="1.2" />
        </>
      )}
      {id === 'hip' && (
        <>
          <path d="M4 22L14 8H30V22H4Z" stroke={stroke} strokeWidth="1.7" strokeLinejoin="round" />
          <rect x="17" y="11" width="7" height="7" fill={active ? '#DBEAFE' : '#F1F5F9'} stroke={stroke} strokeWidth="1.4" />
          <path d="M23 8L32 22" stroke={stroke} strokeWidth="1.2" strokeDasharray="2.5 2" opacity="0.6" />
        </>
      )}
      {id === 'mansard' && (
        <>
          <path d="M5 22L8 7H28L31 22H5Z" fill={active ? '#DBEAFE' : '#F1F5F9'} stroke={stroke} strokeWidth="1.7" strokeLinejoin="round" />
          <rect x="11" y="11" width="4" height="7" fill="#FFFFFF" stroke={stroke} strokeWidth="1.3" />
          <rect x="16.5" y="11" width="4" height="7" fill="#FFFFFF" stroke={stroke} strokeWidth="1.3" />
          <rect x="22" y="11" width="4" height="7" fill="#FFFFFF" stroke={stroke} strokeWidth="1.3" />
        </>
      )}
      {id === 'rooflight' && (
        <>
          <path d="M4 22L12 8H24L32 22H4Z" stroke={stroke} strokeWidth="1.7" strokeLinejoin="round" />
          <rect x="12" y="13" width="5" height="5" fill={active ? '#DBEAFE' : '#F1F5F9'} stroke={stroke} strokeWidth="1.4" />
          <rect x="19.5" y="13" width="5" height="5" fill={active ? '#DBEAFE' : '#F1F5F9'} stroke={stroke} strokeWidth="1.4" />
        </>
      )}
    </svg>
  );
};

const ROOM_ICONS: Record<RoomTypeId, React.ComponentType<{ className?: string }>> = {
  bedroom: BedDouble,
  ensuite: Bath,
  office: Monitor,
  playroom: Shapes,
};

const TIMING_ICONS: Record<TimingId, React.ComponentType<{ className?: string }>> = {
  asap: Zap,
  quarter: Calendar,
  later: CalendarClock,
  exploring: Compass,
};

interface LoftStudio3DProps {
  selectedLoft: LoftTypeId;
  onSelectLoft: (id: LoftTypeId) => void;
  savedDesigns: SavedDesign[];
  onSaveDesign: (design: SavedDesign) => void;
  onDeleteDesign: (refCode: string) => void;
}

const ROOM_ORDER: RoomTypeId[] = ['bedroom', 'ensuite', 'office', 'playroom'];

export const LoftStudio3D: React.FC<LoftStudio3DProps> = ({
  selectedLoft,
  onSelectLoft,
  savedDesigns,
  onSaveDesign,
  onDeleteDesign,
}) => {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [roomType, setRoomType] = useState<RoomTypeId>('bedroom');
  const [timing, setTiming] = useState<TimingId>('quarter');
  const [floorFinish, setFloorFinish] = useState<FloorFinishId>('oak');
  const [wallFinish, setWallFinish] = useState<WallFinishId>('chalk');
  const [daylight, setDaylight] = useState<DaylightMode>('morning');
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('iso');
  const [presetTrigger, setPresetTrigger] = useState(0);
  const [controlsCollapsed, setControlsCollapsed] = useState(false);

  // Quote form state
  const [name, setName] = useState('');
  const [postcode, setPostcode] = useState('');
  const [phone, setPhone] = useState('');
  const [errors, setErrors] = useState<{ name?: string; postcode?: string; phone?: string }>({});
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const activeSpec = LOFT_TYPES[selectedLoft];
  const activeRoom = ROOM_TYPES[roomType];

  const handlePresetClick = (preset: CameraPreset) => {
    setCameraPreset(preset);
    setPresetTrigger((n) => n + 1);
  };

  const handleSubmitQuote = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: { name?: string; postcode?: string; phone?: string } = {};

    if (name.trim().length < 2) {
      nextErrors.name = 'Please enter your full name.';
    }
    const cleanPostcode = postcode.trim().toUpperCase();
    if (!/^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/.test(cleanPostcode)) {
      nextErrors.postcode = 'Enter a valid UK postcode (e.g. N10 3QT).';
    }
    const cleanPhone = phone.replace(/[\s()-]/g, '');
    if (!/^(\+44|0)\d{9,10}$/.test(cleanPhone)) {
      nextErrors.phone = 'Enter a valid UK mobile or landline number.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const refCode = `AR-${Math.floor(1000 + Math.random() * 9000)}`;
    const newDesign: SavedDesign = {
      refCode,
      createdAt: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }),
      name: name.trim(),
      postcode: cleanPostcode,
      loftType: selectedLoft,
      roomType,
      floorFinish,
      wallFinish,
      timing,
      guidePrice: activeSpec.priceFrom,
      areaSqm: activeSpec.areaSqm,
    };

    onSaveDesign(newDesign);
    setSubmittedRef(refCode);
  };

  const handleResetDesigner = () => {
    setSubmittedRef(null);
    setStep(1);
    setName('');
    setPostcode('');
    setPhone('');
    setErrors({});
  };

  return (
    <section
      id="loft-studio"
      className="scroll-mt-16 py-8 lg:py-10 lg:min-h-[calc(100vh-4rem)] lg:flex lg:items-center bg-white border-y border-[#E2E6EE]"
    >
      <div className="mx-auto max-w-6xl px-6 w-full">
        <Reveal className="max-w-2xl mb-5 lg:mb-6">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1D4ED8]">
            Interactive 3D Loft Studio
          </p>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A]">
            Build your loft in front of you.
          </h2>
          <p className="mt-2 text-sm sm:text-base text-[#475569] leading-relaxed">
            Drag to inspect the 3D space from any angle. Choose your roof type, room layout, and timber finishes—then lock in your estimate.
          </p>
        </Reveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 rounded-2xl border border-[#E2E6EE] bg-[#F6F7F9] overflow-hidden">
          {/* Left: 3D Three.js Interactive Viewport (unobstructed center + bottom camera dock) */}
          <div className="lg:col-span-7 relative bg-[#0F172A] min-h-[300px] sm:min-h-[380px] lg:h-[505px] flex flex-col">
            {/* Minimal Top-Left Architectural Readout */}
            <div className="pointer-events-none absolute top-4 left-4 right-4 z-10 flex items-start justify-between gap-4">
              <div className="bg-[#0F172A]/90 border border-white/10 rounded-lg px-3.5 py-2.5 text-white">
                <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#93C5FD]">
                  {activeSpec.name} · {activeRoom.name}
                </p>
                <p className="mt-0.5 text-xs text-[#CBD5E1]">
                  Drag to orbit · Scroll to zoom
                </p>
              </div>

              <div className="bg-[#0F172A]/90 border border-white/10 rounded-lg px-3.5 py-2 text-right text-white">
                <span className="block text-[11px] text-[#94A3B8]">New floor area</span>
                <span className="font-mono-num text-lg font-semibold text-white">
                  <AnimatedNumber value={activeSpec.areaSqm} suffix=" m²" durationMs={520} />
                </span>
              </div>
            </div>

            {/* Dedicated WebGL Canvas Container */}
            <div className="flex-1 w-full h-full">
              <LoftRoomCanvas
                loftType={selectedLoft}
                roomType={roomType}
                floorFinish={floorFinish}
                wallFinish={wallFinish}
                daylight={daylight}
                cameraPreset={cameraPreset}
                presetTrigger={presetTrigger}
              />
            </div>

            {/* Collapsible Bottom Dock for Camera & Daylight Controls (zero backdrop-filter over WebGL) */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2 max-w-[94%]">
              <button
                type="button"
                onClick={() => setControlsCollapsed((c) => !c)}
                className="inline-flex items-center gap-1.5 rounded-md bg-[#0F172A] border border-white/15 px-3 py-1 text-[11px] font-medium text-[#CBD5E1] hover:text-white transition-colors"
              >
                {controlsCollapsed ? (
                  <>
                    <Eye className="h-3.5 w-3.5" />
                    Show camera controls
                  </>
                ) : (
                  <>
                    <EyeOff className="h-3.5 w-3.5" />
                    Hide controls
                  </>
                )}
              </button>

              {!controlsCollapsed && (
                <div className="flex flex-wrap items-center justify-center gap-1.5 rounded-xl bg-[#0F172A] border border-white/15 p-1.5">
                  {(
                    [
                      { id: 'iso', label: 'Isometric' },
                      { id: 'interior', label: 'Interior' },
                      { id: 'plan', label: 'Top Plan' },
                    ] as { id: CameraPreset; label: string }[]
                  ).map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handlePresetClick(preset.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        cameraPreset === preset.id
                          ? 'bg-[#1D4ED8] text-white'
                          : 'text-[#CBD5E1] hover:text-white hover:bg-white/10'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}

                  <span className="h-4 w-px bg-white/15 mx-0.5" aria-hidden="true" />

                  <button
                    type="button"
                    onClick={() => setDaylight((d) => (d === 'morning' ? 'golden' : 'morning'))}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#CBD5E1] hover:text-white hover:bg-white/10 transition-colors whitespace-nowrap shrink-0"
                    title="Toggle sunlight angle"
                  >
                    {daylight === 'morning' ? (
                      <>
                        <Sun className="h-3.5 w-3.5 text-[#93C5FD]" />
                        Morning
                      </>
                    ) : (
                      <>
                        <Sunset className="h-3.5 w-3.5 text-[#FCD34D]" />
                        Golden Hour
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => handlePresetClick('iso')}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#CBD5E1] hover:text-white hover:bg-white/10 transition-colors whitespace-nowrap shrink-0"
                    aria-label="Reset 3D camera"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reset
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Right: 4-Step Interactive Builder Controls */}
          <div className="lg:col-span-5 bg-white p-5 sm:p-6 flex flex-col justify-between border-t lg:border-t-0 lg:border-l border-[#E2E6EE]">
            <div>
              {/* Step Progress Bar */}
              <div className="grid grid-cols-4 gap-2 mb-2.5">
                {[1, 2, 3, 4].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => {
                      if (!submittedRef) setStep(s as 1 | 2 | 3 | 4);
                    }}
                    aria-label={`Jump to step ${s}`}
                    className={`h-1.5 rounded-full transition-colors ${
                      s <= step ? 'bg-[#1D4ED8]' : 'bg-[#E2E6EE]'
                    }`}
                  />
                ))}
              </div>

              <div className="flex items-center justify-between text-xs font-semibold text-[#475569] mb-4">
                <span className="text-[#1D4ED8]">
                  Step {step} of 4 ·{' '}
                  {step === 1
                    ? 'Roof structure'
                    : step === 2
                      ? 'Room & finishes'
                      : step === 3
                        ? 'Target timing'
                        : 'Estimate & quote'}
                </span>
                <span className="font-mono-num text-[#0F172A]">
                  From <AnimatedNumber value={activeSpec.priceFrom} format={formatGBP} durationMs={540} />
                </span>
              </div>

              {/* STEP 1: LOFT TYPE */}
              {step === 1 && (
                <div key="step-1" className="animate-panel-enter">
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-[#0F172A]">
                    What kind of loft suits your roof?
                  </h3>
                  <p className="mt-1 text-xs sm:text-sm text-[#475569]">
                    Select a conversion shape to update the 3D shell, usable space, and guide pricing.
                  </p>

                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5" role="radiogroup" aria-label="Loft type">
                    {LOFT_TYPE_ORDER.map((id) => {
                      const item = LOFT_TYPES[id];
                      const active = selectedLoft === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => onSelectLoft(id)}
                          className={`group text-left rounded-xl border p-3 transition-all duration-200 ${
                            active
                              ? 'border-[#1D4ED8] bg-[#EFF6FF]'
                              : 'border-[#E2E6EE] bg-white hover:border-[#94A3B8]'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2 mb-1.5">
                            <span
                              className={`inline-flex h-9 w-11 items-center justify-center rounded-lg border transition-colors ${
                                active
                                  ? 'border-[#BFDBFE] bg-white'
                                  : 'border-[#E2E6EE] bg-[#F8FAFC] group-hover:bg-white'
                              }`}
                            >
                              <RoofOptionIcon id={id} active={active} />
                            </span>
                            <span className="font-mono-num text-xs font-semibold text-[#1D4ED8]">
                              {item.areaSqm} m²
                            </span>
                          </div>
                          <span className="block font-display font-semibold text-sm text-[#0F172A]">
                            {item.shortLabel}
                          </span>
                          <p className="mt-0.5 text-[11px] text-[#475569]">{item.suitability}</p>
                          <p className="mt-1.5 font-mono-num text-xs font-medium text-[#0F172A]">
                            From {formatGBP(item.priceFrom)} · {item.weeks} wks
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* STEP 2: ROOM & MATERIAL FINISHES */}
              {step === 2 && (
                <div key="step-2" className="animate-panel-enter">
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-[#0F172A]">
                    What’s going up there?
                  </h3>
                  <p className="mt-1 text-xs sm:text-sm text-[#475569]">
                    Furnish the 3D loft and customize timber flooring and plaster tones.
                  </p>

                  <div className="mt-3.5 grid grid-cols-2 gap-2" role="radiogroup" aria-label="Room use">
                    {ROOM_ORDER.map((id) => {
                      const r = ROOM_TYPES[id];
                      const active = roomType === id;
                      const RoomIcon = ROOM_ICONS[id];
                      return (
                        <button
                          key={id}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => setRoomType(id)}
                          className={`group text-left rounded-xl border p-2.5 sm:p-3 transition-all duration-200 ${
                            active
                              ? 'border-[#1D4ED8] bg-[#EFF6FF]'
                              : 'border-[#E2E6EE] bg-white hover:border-[#94A3B8]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-1.5">
                            <span
                              className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors ${
                                active
                                  ? 'border-[#BFDBFE] bg-white text-[#1D4ED8]'
                                  : 'border-[#E2E6EE] bg-[#F8FAFC] text-[#475569] group-hover:text-[#0F172A]'
                              }`}
                            >
                              <RoomIcon className="h-4 w-4" />
                            </span>
                            {active && (
                              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#1D4ED8] text-white">
                                <Check className="h-3 w-3" />
                              </span>
                            )}
                          </div>
                          <div className="font-display font-semibold text-xs sm:text-sm text-[#0F172A]">
                            {r.name}
                          </div>
                          <div className="mt-0.5 text-[11px] text-[#475569] leading-snug">
                            {r.subtitle}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Finish Swatches */}
                  <div className="mt-4 pt-3.5 border-t border-[#E2E6EE] space-y-3">
                    <div>
                      <span className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                        Flooring finish · {FLOOR_FINISHES[floorFinish].label}
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {(Object.keys(FLOOR_FINISHES) as FloorFinishId[]).map((fid) => (
                          <button
                            key={fid}
                            type="button"
                            onClick={() => setFloorFinish(fid)}
                            className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                              floorFinish === fid
                                ? 'border-[#1D4ED8] bg-[#EFF6FF] text-[#0F172A]'
                                : 'border-[#E2E6EE] text-[#475569] hover:border-[#94A3B8]'
                            }`}
                          >
                            <span
                              className="h-3 w-3 rounded-full border border-black/15 shrink-0"
                              style={{ backgroundColor: FLOOR_FINISHES[fid].hex }}
                            />
                            {FLOOR_FINISHES[fid].label.split(' ')[1]}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <span className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                        Plaster &amp; wall tone · {WALL_FINISHES[wallFinish].label}
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {(Object.keys(WALL_FINISHES) as WallFinishId[]).map((wid) => (
                          <button
                            key={wid}
                            type="button"
                            onClick={() => setWallFinish(wid)}
                            className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                              wallFinish === wid
                                ? 'border-[#1D4ED8] bg-[#EFF6FF] text-[#0F172A]'
                                : 'border-[#E2E6EE] text-[#475569] hover:border-[#94A3B8]'
                            }`}
                          >
                            <span
                              className="h-3 w-3 rounded-full border border-black/15 shrink-0"
                              style={{ backgroundColor: WALL_FINISHES[wid].hex }}
                            />
                            {WALL_FINISHES[wid].label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 3: TIMING */}
              {step === 3 && (
                <div key="step-3" className="animate-panel-enter">
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-[#0F172A]">
                    When are you thinking?
                  </h3>
                  <p className="mt-1 text-xs sm:text-sm text-[#475569]">
                    We match your project to the right architectural survey and build slot.
                  </p>

                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5" role="radiogroup" aria-label="Timing">
                    {TIMING_OPTIONS.map((opt) => {
                      const active = timing === opt.id;
                      const TimingIcon = TIMING_ICONS[opt.id];
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => setTiming(opt.id)}
                          className={`group text-left rounded-xl border p-3.5 transition-all duration-200 ${
                            active
                              ? 'border-[#1D4ED8] bg-[#EFF6FF]'
                              : 'border-[#E2E6EE] bg-white hover:border-[#94A3B8]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <span
                              className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors ${
                                active
                                  ? 'border-[#BFDBFE] bg-white text-[#1D4ED8]'
                                  : 'border-[#E2E6EE] bg-[#F8FAFC] text-[#475569] group-hover:text-[#0F172A]'
                              }`}
                            >
                              <TimingIcon className="h-4 w-4" />
                            </span>
                            {active && (
                              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#1D4ED8] text-white">
                                <Check className="h-3 w-3" />
                              </span>
                            )}
                          </div>
                          <div className="font-display font-semibold text-sm text-[#0F172A]">
                            {opt.name}
                          </div>
                          <div className="mt-0.5 text-xs text-[#475569]">{opt.subtitle}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* STEP 4: SUMMARY & QUOTE REQUEST */}
              {step === 4 && !submittedRef && (
                <div key="step-4" className="animate-panel-enter">
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-[#0F172A]">
                    Your design estimate
                  </h3>
                  <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#475569] pb-3 border-b border-[#E2E6EE]">
                    <span className="font-semibold text-[#0F172A]">{activeSpec.title}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeRoom.name}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-num">{activeSpec.areaSqm} m²</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-num font-semibold text-[#1D4ED8]">
                      From {formatGBP(activeSpec.priceFrom)}
                    </span>
                  </div>

                  <form onSubmit={handleSubmitQuote} noValidate className="mt-3.5 space-y-2.5">
                    <div>
                      <label htmlFor="quote-name" className="block text-xs font-semibold text-[#0F172A] mb-1">
                        Full name
                      </label>
                      <input
                        id="quote-name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Priya Sharma"
                        className={`w-full rounded-lg border px-3 py-2 text-sm text-[#0F172A] bg-[#F6F7F9] focus:bg-white focus:outline-none focus:border-[#1D4ED8] ${
                          errors.name ? 'border-[#DC2626]' : 'border-[#CBD5E1]'
                        }`}
                      />
                      {errors.name && <p className="mt-1 text-xs text-[#DC2626]">{errors.name}</p>}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label htmlFor="quote-postcode" className="block text-xs font-semibold text-[#0F172A] mb-1">
                          London postcode
                        </label>
                        <input
                          id="quote-postcode"
                          type="text"
                          value={postcode}
                          onChange={(e) => setPostcode(e.target.value.toUpperCase())}
                          placeholder="e.g. N10 3QT"
                          className={`w-full rounded-lg border px-3 py-2 text-sm text-[#0F172A] bg-[#F6F7F9] uppercase focus:bg-white focus:outline-none focus:border-[#1D4ED8] ${
                            errors.postcode ? 'border-[#DC2626]' : 'border-[#CBD5E1]'
                          }`}
                        />
                        {errors.postcode && (
                          <p className="mt-1 text-xs text-[#DC2626]">{errors.postcode}</p>
                        )}
                      </div>

                      <div>
                        <label htmlFor="quote-phone" className="block text-xs font-semibold text-[#0F172A] mb-1">
                          Mobile number
                        </label>
                        <input
                          id="quote-phone"
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="e.g. 07700 900123"
                          className={`w-full rounded-lg border px-3 py-2 text-sm text-[#0F172A] bg-[#F6F7F9] focus:bg-white focus:outline-none focus:border-[#1D4ED8] ${
                            errors.phone ? 'border-[#DC2626]' : 'border-[#CBD5E1]'
                          }`}
                        />
                        {errors.phone && <p className="mt-1 text-xs text-[#DC2626]">{errors.phone}</p>}
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full rounded-lg bg-[#1D4ED8] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1E40AF] transition-colors"
                    >
                      Book Free Survey &amp; Written Quote
                    </button>
                  </form>
                </div>
              )}

              {/* STEP 4 CONFIRMATION */}
              {step === 4 && submittedRef && (
                <div key="step-4-done" className="py-2">
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#DCFCE7] text-[#15803D] mb-3">
                    <Check className="h-5 w-5" />
                  </div>
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-[#0F172A]">
                    Survey &amp; quote logged
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm text-[#475569] leading-relaxed">
                    Thank you, {name.split(' ')[0]}. Reference{' '}
                    <span className="font-mono-num font-semibold text-[#0F172A]">{submittedRef}</span>{' '}
                    is saved for your {activeSpec.name.toLowerCase()} ({activeRoom.name.toLowerCase()}) in{' '}
                    {postcode}. A senior surveyor will call within one working day.
                  </p>
                  <button
                    type="button"
                    onClick={handleResetDesigner}
                    className="mt-4 rounded-lg border border-[#CBD5E1] px-4 py-2 text-sm font-semibold text-[#0F172A] hover:border-[#0F172A] transition-colors"
                  >
                    Configure Another Layout
                  </button>
                </div>
              )}
            </div>

            {/* Bottom Step Navigation + Saved Designs */}
            <div className="mt-4 pt-4 border-t border-[#E2E6EE]">
              {!(step === 4 && submittedRef) && (
                <div className="flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setStep((s) => (s > 1 ? ((s - 1) as 1 | 2 | 3 | 4) : s))}
                    disabled={step === 1}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#CBD5E1] px-4 py-2 text-sm font-medium text-[#0F172A] disabled:opacity-40 hover:border-[#0F172A] transition-colors"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Back
                  </button>

                  {step < 4 && (
                    <button
                      type="button"
                      onClick={() => setStep((s) => (s < 4 ? ((s + 1) as 1 | 2 | 3 | 4) : s))}
                      className="inline-flex items-center gap-2 rounded-lg bg-[#0F172A] px-5 py-2 text-sm font-semibold text-white hover:bg-[#1E293B] transition-colors"
                    >
                      {step === 3 ? 'See Estimate Summary' : 'Next Step'}
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  )}
                </div>
              )}

              {savedDesigns.length > 0 && (
                <div className="mt-3.5 pt-3 border-t border-[#F1F5F9]">
                  <p className="text-xs font-semibold text-[#475569] mb-1.5">
                    Saved designs on this device ({savedDesigns.length})
                  </p>
                  <div className="space-y-1 max-h-24 overflow-y-auto">
                    {savedDesigns.map((d) => (
                      <div
                        key={d.refCode}
                        className="flex items-center justify-between gap-2 text-xs text-[#475569] py-0.5"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            onSelectLoft(d.loftType);
                            setRoomType(d.roomType);
                            setFloorFinish(d.floorFinish);
                            setWallFinish(d.wallFinish);
                            setStep(2);
                          }}
                          className="text-left hover:text-[#1D4ED8] truncate"
                        >
                          <span className="font-mono-num font-semibold text-[#0F172A]">{d.refCode}</span>{' '}
                          · {LOFT_TYPES[d.loftType].shortLabel} · {ROOM_TYPES[d.roomType].name} ·{' '}
                          {formatGBP(d.guidePrice)}
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteDesign(d.refCode)}
                          aria-label={`Remove saved design ${d.refCode}`}
                          className="text-[#94A3B8] hover:text-[#DC2626] p-1 shrink-0"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
