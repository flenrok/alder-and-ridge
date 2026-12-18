import React from 'react';

const DARK_RIBBON_ITEMS = [
  '286 London lofts completed',
  'Fixed price in writing',
  '10 year structural guarantee',
  'Design in four taps',
  'One project manager',
  'LABC building control approved',
];

const BLUE_RIBBON_ITEMS = [
  'Stoke Newington',
  'Dulwich',
  'Chiswick',
  'Finchley',
  'Clapham',
  'Muswell Hill',
  'Crouch End',
  'Walthamstow',
  'Blackheath',
  'Ealing',
  'Harrow',
  'Richmond',
];

const RibbonTrack: React.FC<{
  items: string[];
  direction: 'left' | 'right';
  diamondColor: string;
}> = ({ items, direction, diamondColor }) => {
  const repeated = [...items, ...items, ...items, ...items];
  return (
    <div
      className={`flex w-max items-center whitespace-nowrap will-change-transform ${
        direction === 'left' ? 'animate-marquee-left' : 'animate-marquee-right'
      }`}
    >
      {repeated.map((text, idx) => (
        <span key={`${text}-${idx}`} className="inline-flex items-center gap-4 sm:gap-6 px-2 sm:px-3">
          <span className="font-display text-xs sm:text-sm font-semibold tracking-wide">
            {text}
          </span>
          <span className={`text-[10px] ${diamondColor}`} aria-hidden="true">
            ◆
          </span>
        </span>
      ))}
    </div>
  );
};

export const CrossingMarquee: React.FC = () => {
  return (
    <section
      aria-label="Service guarantees and London neighbourhoods covered"
      className="relative bg-[#F6F7F9] py-8 sm:py-11 overflow-hidden crossing-group border-b border-[#E2E6EE]"
    >
      <div className="relative h-20 sm:h-24 flex items-center justify-center">
        {/* Back Dark Navy Tilted Ribbon */}
        <div
          className="absolute left-[-6%] right-[-6%] bg-[#081020] text-[#F1F5F9] py-2.5 sm:py-3 -rotate-[1.6deg] shadow-sm z-0"
          aria-hidden="true"
        >
          <RibbonTrack
            items={DARK_RIBBON_ITEMS}
            direction="left"
            diamondColor="text-[#93C5FD]"
          />
        </div>

        {/* Front Cobalt Blue Crossing Ribbon */}
        <div className="absolute left-[-6%] right-[-6%] bg-[#1D4ED8] text-white py-2.5 sm:py-3 rotate-[1.6deg] shadow-md z-10">
          <RibbonTrack
            items={BLUE_RIBBON_ITEMS}
            direction="right"
            diamondColor="text-[#BFDBFE]"
          />
        </div>
      </div>
    </section>
  );
};
