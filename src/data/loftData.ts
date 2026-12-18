export type LoftTypeId = 'dormer' | 'hip' | 'mansard' | 'rooflight';
export type RoomTypeId = 'bedroom' | 'ensuite' | 'office' | 'playroom';
export type TimingId = 'asap' | 'quarter' | 'later' | 'exploring';
export type FloorFinishId = 'oak' | 'walnut' | 'ash';
export type WallFinishId = 'chalk' | 'alabaster' | 'sage';
export type DaylightMode = 'morning' | 'golden';

export interface LoftTypeSpec {
  id: LoftTypeId;
  name: string;
  shortLabel: string;
  title: string;
  blueprintCode: string;
  priceFrom: number;
  areaSqm: number;
  weeks: number;
  ridgeHeightM: number;
  upliftRatio: number;
  planning: string;
  suitability: string;
  description: string;
  included: string[];
}

export interface RoomTypeSpec {
  id: RoomTypeId;
  name: string;
  subtitle: string;
  fixturesLabel: string;
}

export interface TimingOption {
  id: TimingId;
  name: string;
  subtitle: string;
}

export interface BuildWeekStage {
  week: number;
  code: string;
  title: string;
  percent: number;
  summary: string;
  deliverables: string[];
  activeZone: number;
}

export interface ProjectCaseStudy {
  id: string;
  borough: string;
  postcode: string;
  title: string;
  loftType: LoftTypeId;
  roomLabel: string;
  areaSqm: number;
  weeks: number;
  fixedPrice: number;
  valueAdded: number;
  summary: string;
  imageAfter: string;
  imageBefore: string;
}

export interface ClientReview {
  id: string;
  name: string;
  initials: string;
  borough: string;
  loftType: string;
  dateLabel: string;
  quote: string;
}

export interface FaqEntry {
  id: string;
  question: string;
  answer: string;
}

export interface SavedDesign {
  refCode: string;
  createdAt: string;
  name: string;
  postcode: string;
  loftType: LoftTypeId;
  roomType: RoomTypeId;
  floorFinish: FloorFinishId;
  wallFinish: WallFinishId;
  timing: TimingId;
  guidePrice: number;
  areaSqm: number;
}

export const IMAGES = {
  heroSkylight: '/src/assets/images/hero_loft_skylight_1797575225818.jpg',
  dormerBedroom: '/src/assets/images/project_dormer_bedroom_1797575226588.jpg',
  mansardSuite: '/src/assets/images/project_mansard_suite_1797575226485.jpg',
  hipOffice: '/src/assets/images/project_hip_office_1797575226272.jpg',
  roofVoidBefore: '/src/assets/images/project_roof_void_before_1797575226943.jpg',
} as const;

export const LOFT_TYPES: Record<LoftTypeId, LoftTypeSpec> = {
  dormer: {
    id: 'dormer',
    name: 'Rear Dormer',
    shortLabel: 'Dormer',
    title: 'Rear dormer conversion',
    blueprintCode: 'DORMER · ELEVATION',
    priceFrom: 52000,
    areaSqm: 32,
    weeks: 7,
    ridgeHeightM: 2.5,
    upliftRatio: 0.145,
    planning: 'Usually PD',
    suitability: 'Victorian & Edwardian terraces',
    description:
      'A flat-roofed rear extension that squares off the sloping ceiling, creating full standing headroom, wide casement glazing, and room for a principal bedroom with ensuite.',
    included: [
      'Full-width steel ridge & floor joists',
      'Bespoke staircase matched to landing',
      'Acoustic insulation & fire doors',
      'Plastered, painted finish & electrics',
    ],
  },
  hip: {
    id: 'hip',
    name: 'Hip to Gable',
    shortLabel: 'Hip to gable',
    title: 'Hip to gable conversion',
    blueprintCode: 'HIP TO GABLE · ELEVATION',
    priceFrom: 58000,
    areaSqm: 36,
    weeks: 8,
    ridgeHeightM: 2.6,
    upliftRatio: 0.16,
    planning: 'Usually PD',
    suitability: '1930s semis & end-of-terrace',
    description:
      'Replaces the sloping hipped side roof with a crisp vertical gable wall, unlocking the full footprint of your upper floor for a bedroom and separate study.',
    included: [
      'Brick-matched structural gable wall',
      'Full-width timber & steel deck',
      'Party wall notice support included',
      '10-year structural guarantee',
    ],
  },
  mansard: {
    id: 'mansard',
    name: 'Full Mansard',
    shortLabel: 'Mansard',
    title: 'Full mansard conversion',
    blueprintCode: 'MANSARD · ELEVATION',
    priceFrom: 68000,
    areaSqm: 42,
    weeks: 9,
    ridgeHeightM: 2.6,
    upliftRatio: 0.185,
    planning: 'Needs planning',
    suitability: 'Period townhouses & conservation',
    description:
      'Near-vertical front and rear walls with a flat top deliver a genuine extra storey. Maximum usable floor area for two bedrooms and a family bathroom.',
    included: [
      'Architectural planning drawings',
      'Natural slate or clay tile cheeks',
      'Twin sash or conservation dormers',
      'Full building control sign-off',
    ],
  },
  rooflight: {
    id: 'rooflight',
    name: 'Rooflight Loft',
    shortLabel: 'Rooflight',
    title: 'Rooflight conversion',
    blueprintCode: 'ROOFLIGHT · ELEVATION',
    priceFrom: 38000,
    areaSqm: 24,
    weeks: 5,
    ridgeHeightM: 2.2,
    upliftRatio: 0.10,
    planning: 'No planning',
    suitability: 'High-ridge roofs & studios',
    description:
      'No alteration to the external roof profile. Flush architectural skylights bring abundant zenithal daylight into the existing volume—fastest build and most cost-effective route.',
    included: [
      'Three conservation-grade rooflights',
      'Structural floor strengthening',
      'Bespoke eaves storage joinery',
      'First & second fix electrics',
    ],
  },
};

export const LOFT_TYPE_ORDER: LoftTypeId[] = ['dormer', 'hip', 'mansard', 'rooflight'];

export const ROOM_TYPES: Record<RoomTypeId, RoomTypeSpec> = {
  bedroom: {
    id: 'bedroom',
    name: 'Principal Bedroom',
    subtitle: 'King bed, fitted eaves storage & calm light',
    fixturesLabel: 'Bedroom layout',
  },
  ensuite: {
    id: 'ensuite',
    name: 'Ensuite Suite',
    subtitle: 'Freestanding bath & walk-in glass shower',
    fixturesLabel: 'Bath & wetroom',
  },
  office: {
    id: 'office',
    name: 'Home Office',
    subtitle: 'Built-in oak desk, shelving & sky view',
    fixturesLabel: 'Studio workspace',
  },
  playroom: {
    id: 'playroom',
    name: 'Kids Playroom',
    subtitle: 'Open floor play zone & eaves toy storage',
    fixturesLabel: 'Family play loft',
  },
};

export const TIMING_OPTIONS: TimingOption[] = [
  {
    id: 'asap',
    name: 'As soon as possible',
    subtitle: 'Next available site start',
  },
  {
    id: 'quarter',
    name: 'Within 3 months',
    subtitle: 'Spring / Summer schedule',
  },
  {
    id: 'later',
    name: '3 to 6 months',
    subtitle: 'Planning & drawings first',
  },
  {
    id: 'exploring',
    name: 'Just exploring',
    subtitle: 'Ideas, layouts & guide pricing',
  },
];

export const FLOOR_FINISHES: Record<FloorFinishId, { label: string; hex: string; grainHex: string }> = {
  oak: { label: 'European Oak', hex: '#d3b286', grainHex: '#b48d5d' },
  walnut: { label: 'Smoked Walnut', hex: '#7a5940', grainHex: '#593e2a' },
  ash: { label: 'Limed Ash', hex: '#e2d9c8', grainHex: '#c7baa5' },
};

export const WALL_FINISHES: Record<WallFinishId, { label: string; hex: string }> = {
  chalk: { label: 'Chalk White', hex: '#f8f9fa' },
  alabaster: { label: 'Warm Plaster', hex: '#efeae0' },
  sage: { label: 'Muted Sage', hex: '#dce3dc' },
};

export const BUILD_TIMELINE: BuildWeekStage[] = [
  {
    week: 1,
    code: 'WEEK 01 / 07',
    title: 'Scaffold & weather cover',
    percent: 14,
    summary:
      'Independent scaffolding goes up around the house with tin-hat weather protection. All materials lift over the roof so your ground-floor hallway stays untouched.',
    deliverables: ['Scaffold & roof protection', 'Site skip & waste permit', 'Roof tile strip & felt check'],
    activeZone: 0,
  },
  {
    week: 2,
    code: 'WEEK 02 / 07',
    title: 'Structural steels craned in',
    percent: 28,
    summary:
      'Twin steel ridge and floor beams are positioned onto padstones inside the party walls, carrying the entire new floor independently of your ceilings below.',
    deliverables: ['Padstones & structural steels', 'New treated floor joists', 'Structural engineer sign-off'],
    activeZone: 1,
  },
  {
    week: 3,
    code: 'WEEK 03 / 07',
    title: 'Dormer frame & roof shape',
    percent: 42,
    summary:
      'Timber stud framing forms the dormer cheeks, gable wall, or mansard profile. You stand inside the new room geometry for the first time.',
    deliverables: ['External dormer timber frame', 'Breather membrane & batten', 'Matching slate or clay tiles'],
    activeZone: 2,
  },
  {
    week: 4,
    code: 'WEEK 04 / 07',
    title: 'Glazing & weather tight',
    percent: 57,
    summary:
      'Aluminium casements, Velux skylights, and flat GRP roofing are fitted and sealed. Natural light floods in and the floor is fully weather tight.',
    deliverables: ['Triple-glazed casement windows', 'Conservation skylights', '140mm rigid insulation'],
    activeZone: 3,
  },
  {
    week: 5,
    code: 'WEEK 05 / 07',
    title: 'Stairs open up',
    percent: 72,
    summary:
      'The only noisy week downstairs. Your bespoke staircase is installed to match existing spindles, fire doors are fitted, and dust sheets protect every landing.',
    deliverables: ['Staircase breakthrough', 'FD30 fire doors & smoke alarms', 'First-fix plumbing & electrics'],
    activeZone: 4,
  },
  {
    week: 6,
    code: 'WEEK 06 / 07',
    title: 'Plaster & finish',
    percent: 84,
    summary:
      'Skim plastering, engineered oak flooring, bathroom tiling, second-fix brassware, and bespoke eaves wardrobes are completed and snagged with your project manager.',
    deliverables: ['Two-coat plaster skim', 'Sanitaryware & tiling', 'Eaves joinery & decoration'],
    activeZone: 5,
  },
  {
    week: 7,
    code: 'WEEK 07 / 07',
    title: 'Keys to your new floor',
    percent: 98,
    summary:
      'Final Building Control inspection, electrical and gas certificates handed over, scaffolding struck cleanly, and your 10-year structural guarantee issued.',
    deliverables: ['Building control certificate', 'Scaffold dismantle & clean', '10-year guarantee pack'],
    activeZone: 6,
  },
];

export const PROJECTS: ProjectCaseStudy[] = [
  {
    id: 'muswell-hill',
    borough: 'Muswell Hill',
    postcode: 'N10',
    title: 'Principal dormer suite & Juliette balcony',
    loftType: 'dormer',
    roomLabel: 'Bedroom + Ensuite',
    areaSqm: 33,
    weeks: 7,
    fixedPrice: 54500,
    valueAdded: 96000,
    summary:
      'Transformed an unused Victorian roof void into a sunlit principal suite with bespoke eaves wardrobes, oak rafters, and full-width dark aluminium casements overlooking North London.',
    imageAfter: IMAGES.dormerBedroom,
    imageBefore: IMAGES.roofVoidBefore,
  },
  {
    id: 'ealing',
    borough: 'Ealing',
    postcode: 'W13',
    title: 'Mansard townhouse storey & reading lounge',
    loftType: 'mansard',
    roomLabel: 'Master Suite',
    areaSqm: 44,
    weeks: 9,
    fixedPrice: 71000,
    valueAdded: 128000,
    summary:
      'Full conservation-approved mansard addition with twin tall sash dormer windows, exposed painted ceiling joists, and an integrated dressing alcove.',
    imageAfter: IMAGES.mansardSuite,
    imageBefore: IMAGES.roofVoidBefore,
  },
  {
    id: 'harrow',
    borough: 'Harrow',
    postcode: 'HA1',
    title: 'Hip to gable studio & double bedroom',
    loftType: 'hip',
    roomLabel: 'Office + Guest Room',
    areaSqm: 37,
    weeks: 8,
    fixedPrice: 59750,
    valueAdded: 104000,
    summary:
      'Unlocked the full width of a 1930s semi-detached home, pairing a north-facing architectural study under twin rooflights with an adjacent guest suite.',
    imageAfter: IMAGES.hipOffice,
    imageBefore: IMAGES.roofVoidBefore,
  },
];

export const REVIEWS: ClientReview[] = [
  {
    id: 'r1',
    name: 'Aisha Khan',
    initials: 'AK',
    borough: 'Muswell Hill',
    loftType: 'Rooflight',
    dateLabel: '5 days ago',
    quote:
      'Honestly forgot they were up there until week five when the stairs opened up. Kids love their new room under the skylights and the hallway stayed spotless every evening.',
  },
  {
    id: 'r2',
    name: 'Grace Okafor',
    initials: 'GO',
    borough: 'Harrow',
    loftType: 'Mansard',
    dateLabel: '1 week ago',
    quote:
      'The new staircase looks like it was always meant to be there. Brilliant joinery, zero hidden extras on the final invoice, and our surveyor answered every call.',
  },
  {
    id: 'r3',
    name: 'Daniel & Sophie Mercer',
    initials: 'DM',
    borough: 'Edgware',
    loftType: 'Hip to Gable',
    dateLabel: '3 weeks ago',
    quote:
      'Three builders quoted vague allowances. Alder & Ridge gave us a fixed price in writing after the structural survey and finished on the exact Friday they promised.',
  },
  {
    id: 'r4',
    name: 'Tomás Rivera',
    initials: 'TR',
    borough: 'Stanmore',
    loftType: 'Dormer',
    dateLabel: '1 month ago',
    quote:
      'Being able to spin the 3D layout on the site before even booking the survey helped us decide between an office and ensuite straight away. The build matched the plan.',
  },
  {
    id: 'r5',
    name: 'Hannah & Ben Patel',
    initials: 'HP',
    borough: 'Richmond',
    loftType: 'Rear Dormer',
    dateLabel: '1 month ago',
    quote:
      'Planning and party wall notices went through without a single phone call from us. Having bespoke eaves wardrobes built by the same site carpenters saved us thousands.',
  },
  {
    id: 'r6',
    name: 'Nadia Al-Mansoor',
    initials: 'NA',
    borough: 'Ealing',
    loftType: 'Mansard',
    dateLabel: '2 months ago',
    quote:
      'Every Friday we walked up to see exact progress matching the week-by-week schedule. Our twins now have two bright top-floor bedrooms and a shared shower room.',
  },
];

export const FAQS: FaqEntry[] = [
  {
    id: 'faq-height',
    question: 'Will my loft be big enough to convert?',
    answer:
      'Most London homes built before 1970 have a clear ridge height of 2.2m or more, which converts comfortably. Where headroom is tighter, we can lower the ceiling joists below or adjust the pitch within permitted development. Our free survey measures every millimetre with a laser.',
  },
  {
    id: 'faq-planning',
    question: 'Do I need planning permission?',
    answer:
      'Usually not. Rooflight, rear dormer, and hip-to-gable conversions normally fall under Permitted Development Rights up to 40m³ (terraces) or 50m³ (semis/detached). Mansards and properties in conservation areas require full planning permission, which our architects prepare and submit for you.',
  },
  {
    id: 'faq-living',
    question: 'Can we stay living at home during the 7 weeks?',
    answer:
      'Yes—over 90% of our clients remain at home throughout. Materials are craned over the roof via scaffolding, and we only cut through into your first-floor landing in Week 5 once the loft above is weather-tight and insulated.',
  },
  {
    id: 'faq-payments',
    question: 'How does fixed pricing and stage payments work?',
    answer:
      'After the measured survey you receive an itemised, fixed-price contract valid for 60 days—no provisional sums or surprise extras. Payments are tied strictly to signed-off build milestones, with the final retention released only after Building Control completion.',
  },
];

export function formatGBP(amount: number): string {
  return `£${Math.round(amount).toLocaleString('en-GB')}`;
}
