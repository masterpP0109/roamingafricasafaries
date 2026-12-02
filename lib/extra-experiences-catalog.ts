import {
  ActivityIntensity,
  ExperienceCategory,
  VerificationStatus,
} from "@prisma/client";

export type ExtraExperienceSeed = {
  slug: string;
  title: string;
  subtitle: string;
  category: ExperienceCategory;
  destinationSlug: string;
  priceCents: number | null;
  durationLabel: string;
  durationHours: number;
  intensity: ActivityIntensity;
  familySuitable: boolean;
  accessibleFriendly: boolean;
  minAge: number;
  departureSchedule: string;
  seasonalAvailability: string;
  shortDescription: string;
  overview: string;
  whySpecial: string;
  highlights: string[];
  timeline: Array<{ time: string; detail: string }>;
  inclusions: string[];
  exclusions: string[];
  practicalInfo: string;
  motivations: string[];
  featuredImage: string;
  galleryImages: string[];
  operatorName: string;
  sourceUrl: string;
  verificationStatus: VerificationStatus;
  internalNotes: string;
  sortOrder: number;
};

export const EXTRA_EXPERIENCES_SEED: ExtraExperienceSeed[] = [
  {
    slug: "bungee-jump",
    title: "Victoria Falls Bridge Bungee Jump",
    subtitle: "111-metre freefall from the historic 1905 Victoria Falls Bridge",
    category: ExperienceCategory.LAND,
    destinationSlug: "victoria-falls",
    priceCents: null,
    durationLabel: "15–20 minutes jump session (09:00–16:30 daily)",
    durationHours: 1,
    intensity: ActivityIntensity.ADVENTUROUS,
    familySuitable: false,
    accessibleFriendly: false,
    minAge: 14,
    departureSchedule: "Daily 09:00 – 16:30 (lunch break 13:00 – 14:00)",
    seasonalAvailability: "Year-round",
    shortDescription:
      "Leap 111 metres toward the rushing Zambezi from the iconic Victoria Falls Bridge framed by the mist of Mosi-oa-Tunya.",
    overview:
      "Widely regarded as one of the world's most dramatic bridge jumps, the Victoria Falls Bridge Bungee launches you off the 120-year-old steel arch bridge spanning Batoka Gorge between Zimbabwe and Zambia. Safety harnesses, ankle rigging, and thorough weight checks are conducted by Shearwater's veteran jump crew.",
    whySpecial:
      "Leaping directly toward the Zambezi beneath a rainbow cast by Victoria Falls' spray.",
    highlights: [
      "111-metre vertical plunge from the historic 1905 Victoria Falls Bridge",
      "Ankle or full-body harness configurations",
      "No-visa Bridge Pass entry (passport required without border stamping)",
    ],
    timeline: [
      { time: "Arrival", detail: "Obtain free Bridge Pass at border gate (carry passport)" },
      { time: "Check-In", detail: "Weight check (40–120 kg), harness fitting & briefing" },
      { time: "Jump", detail: "111m bungee leap & recovery back to the bridge catwalk" },
    ],
    inclusions: [
      "111m bungee jump with certified bridge crew",
      "Public liability cover & dual safety rigging",
    ],
    exclusions: [
      "Return hotel transfers (available on request for minimum 2 pax)",
      "Action photo & video keepsake package",
    ],
    practicalInfo:
      "Verified operator limits (Shearwater Fact Sheet): Minimum age 14 with parental consent; weight range 40 kg – 120 kg. Original passport required for the Bridge Pass (ensure it is not stamped if you do not intend to exit Zimbabwe). Confirm current retail pricing on quotation.",
    motivations: ["adventure"],
    featuredImage: "/images/Experiences/Bungee Jump_/Bungee-1-scaled.jpg",
    galleryImages: [
      "/images/Experiences/Bungee Jump_/Bungee-1-scaled.jpg",
      "/images/Experiences/Bungee Jump_/Bungee-8.jpg",
      "/images/Experiences/Bungee Jump_/Bungee-9-scaled.jpg",
    ],
    operatorName: "Shearwater Victoria Falls Bridge",
    sourceUrl: "https://www.shearwatervictoriafalls.com/",
    verificationStatus: "NEEDS_OPERATOR_CONFIRMATION",
    internalNotes:
      "Shearwater 2024 Fact Sheet lists base rate US$168; awaiting Roaming Africa retail rate confirmation before publishing price.",
    sortOrder: 18,
  },
  {
    slug: "simunye-theatre-show",
    title: "Simunye — Spirit of Africa Theatre Show",
    subtitle: "Open-air evening dance, choral harmony & theatrical storytelling",
    category: ExperienceCategory.LAND,
    destinationSlug: "victoria-falls",
    priceCents: null,
    durationLabel: "1 hour evening show (Check-in 19:30 · Show 20:00–21:00)",
    durationHours: 1.5,
    intensity: ActivityIntensity.RELAXED,
    familySuitable: true,
    accessibleFriendly: true,
    minAge: 0,
    departureSchedule: "Evening performances (19:30 check-in, 20:00 curtain)",
    seasonalAvailability: "Year-round",
    shortDescription:
      "Celebrate Zimbabwean music, acrobatics, and ancestral storytelling inside a 195-seat open-air theatre at Elephant's Walk.",
    overview:
      "Performed in an intimate open-air amphitheatre at Elephant's Walk in Victoria Falls, Simunye ('We Are One') brings together Zimbabwean vocalists, drummers, and dancers to tell a spiritual story of life along the Zambezi long before outside explorers arrived.",
    whySpecial:
      "High-energy live choreography and theatrical storytelling easily paired with dinner nearby.",
    highlights: [
      "195-seat open-air Victoria Falls Theatre at Elephant's Walk",
      "Original Zimbabwean music, dance, and visual stagecraft",
      "Suitable for all ages and easily combined with evening dining",
    ],
    timeline: [
      { time: "18:00 (opt.)", detail: "Optional pre-show dinner at nearby Victoria Falls restaurants" },
      { time: "19:30", detail: "Theatre doors open & seating at Elephant's Walk" },
      { time: "20:00 – 21:00", detail: "Live Simunye performance" },
    ],
    inclusions: ["Reserved theatre seating for the 1-hour performance"],
    exclusions: ["Return hotel transfers & pre-show dinner (available on request)"],
    practicalInfo:
      "All ages welcome; child rates apply up to age 16 per operator sheet. Current retail ticket & transfer bundle confirmed on quotation.",
    motivations: ["culture", "family", "romance"],
    featuredImage: "/images/Experiences/Simunye_/Simunye-refresh-29.jpg",
    galleryImages: [
      "/images/Experiences/Simunye_/Simunye-refresh-29.jpg",
      "/images/Experiences/Simunye_/Simunye-refresh-42.jpg",
      "/images/Experiences/Simunye_/Simunye-Spirit-Of-Africa-31.jpg",
      "/images/Experiences/Simunye_/Theatre10.jpg",
    ],
    operatorName: "Simunye Spirit of Africa / Shearwater",
    sourceUrl: "https://www.shearwatervictoriafalls.com/",
    verificationStatus: "NEEDS_OPERATOR_CONFIRMATION",
    internalNotes:
      "2024 Fact Sheet listed US$50 standard; confirm current 2026/2027 ticket + transfer pricing.",
    sortOrder: 19,
  },
  {
    slug: "batoka-flying-fox",
    title: "Batoka Gorge Flying Fox Cable Slide",
    subtitle: "Horizontal superhero-style flight suspended 120m above the Zambezi",
    category: ExperienceCategory.AIR,
    destinationSlug: "victoria-falls",
    priceCents: null,
    durationLabel: "Half day (~1.5–2 hours)",
    durationHours: 1.5,
    intensity: ActivityIntensity.ADVENTUROUS,
    familySuitable: true,
    accessibleFriendly: false,
    minAge: 8,
    departureSchedule: "Morning and afternoon sessions daily",
    seasonalAvailability: "Year-round",
    shortDescription:
      "Run off the Batoka Gorge platform and glide horizontally above the canyon rapids like a bird in flight.",
    overview:
      "Unlike a vertical bungee or seated zipline, the Flying Fox harnesses you horizontally across your back so you run off the cliff ramp and soar face-down above the churning Zambezi River, taking in sweeping views of the gorge walls.",
    whySpecial:
      "Gentle acceleration and effortless canyon views make it ideal for first-time adrenaline seekers.",
    highlights: [
      "Horizontal flight harness 120 metres above Batoka Gorge",
      "Controlled cable winch recovery back to the cliff edge",
      "Available as a standalone flight or highwire multi-activity pass",
    ],
    timeline: [
      { time: "Pickup", detail: "Hotel transfer to Batoka Gorge rim" },
      { time: "Rigging", detail: "Full-body flight harness check & launch briefing" },
      { time: "Flight", detail: "Take-off run and horizontal glide across the chasm" },
    ],
    inclusions: ["Flying Fox flight", "Certified highwire safety gear", "Return local transfers"],
    exclusions: ["Action photography / Lookout Cafe dining"],
    practicalInfo:
      "Closed shoes required; age, weight, and multi-activity combo pricing confirmed on enquiry.",
    motivations: ["adventure", "family"],
    featuredImage: "/images/Experiences/Batoka Flying Fox Cable Slide/8-1-scaled.jpg",
    galleryImages: [
      "/images/Experiences/Batoka Flying Fox Cable Slide/8-1-scaled.jpg",
    ],
    operatorName: "Wild Horizons Highwire",
    sourceUrl: "https://wildhorizons.co.za/",
    verificationStatus: "NEEDS_OPERATOR_CONFIRMATION",
    internalNotes: "Confirm current standalone & highwire combo retail rates with Wild Horizons.",
    sortOrder: 20,
  },
  {
    slug: "rainforest-canopy-tour",
    title: "Victoria Falls Canopy Tour",
    subtitle: "Nine forest-canopy slides and suspension bridge above the Zambezi gorge",
    category: ExperienceCategory.LAND,
    destinationSlug: "victoria-falls",
    priceCents: null,
    durationLabel: "2–2.5 hours",
    durationHours: 2.5,
    intensity: ActivityIntensity.MODERATE,
    familySuitable: true,
    accessibleFriendly: false,
    minAge: 6,
    departureSchedule: "Morning and afternoon departures",
    seasonalAvailability: "Year-round",
    shortDescription:
      "Traverse nine elevated zipline slides and a cable bridge weaving through riverine forest canopy overlooking the Batoka rapids.",
    overview:
      "Guided by trained canopy specialists, guests move from platform to platform beneath giant mahogany and fig canopies along the rim of Batoka Gorge—spotting Knysna turacos, vervet monkeys, and spray rising off the Victoria Falls Bridge.",
    whySpecial:
      "Blends gentle family-friendly ziplining with bird's-eye rainforest ecology.",
    highlights: [
      "Nine interconnected canopy slides plus a suspension walkway",
      "Panoramic views toward the Victoria Falls Bridge and rapids",
      "Family-friendly pace with dedicated lead and sweep guides",
    ],
    timeline: [
      { time: "Transfer", detail: "Hotel pickup to Lookout rim trailhead" },
      { time: "Briefing", detail: "Harness fitting and practice slide" },
      { time: "Canopy Circuit", detail: "Guided descent and traverse across 9 slides" },
    ],
    inclusions: ["Canopy tour circuit", "Safety harness & helmet", "Return transfers"],
    exclusions: ["National Parks conservation fee where applicable"],
    practicalInfo: "Closed comfortable shoes required; retail rates & age minimums confirmed on quotation.",
    motivations: ["adventure", "family", "wildlife"],
    featuredImage:
      "/images/Experiences/Victoria Falls Rainforest Canopy Tour/canopy-tour4.jpg",
    galleryImages: [
      "/images/Experiences/Victoria Falls Rainforest Canopy Tour/canopy-tour4.jpg",
    ],
    operatorName: "Wild Horizons Canopy Tour",
    sourceUrl: "https://wildhorizons.co.za/",
    verificationStatus: "NEEDS_OPERATOR_CONFIRMATION",
    internalNotes: "Awaiting operator rate sheet confirmation.",
    sortOrder: 21,
  },
  {
    slug: "zambezi-tiger-fishing",
    title: "Upper Zambezi Catch-and-Release Tiger Fishing",
    subtitle: "Private guided riverboat angling for Africa's iconic tigerfish",
    category: ExperienceCategory.WATER,
    destinationSlug: "zambezi-national-park",
    priceCents: null,
    durationLabel: "Half day (4 hours) or Full day (8 hours)",
    durationHours: 4,
    intensity: ActivityIntensity.RELAXED,
    familySuitable: true,
    accessibleFriendly: false,
    minAge: 8,
    departureSchedule: "Morning (~06:30) or afternoon (~14:00) private boat charters",
    seasonalAvailability: "Year-round (warm water Sep–Mar prime for tigerfish)",
    shortDescription:
      "Target hard-fighting Zambezi tigerfish and bream on a strictly catch-and-release charter with an experienced local skipper.",
    overview:
      "Operating upstream of Victoria Falls along palm-fringed reedbeds and deep rocky channels, our guided angling boats provide rods, lures/bait, cool refreshments, and expert local skippers who know every eddy.",
    whySpecial:
      "Pairs thrilling sport fishing with peaceful Zambezi wildlife viewing between casts.",
    highlights: [
      "Strictly catch-and-release conservation angling",
      "Experienced Zambezi river skipper and basic tackle provided",
      "Scenic upper-river channels bordering Zambezi National Park",
    ],
    timeline: [
      { time: "Launch", detail: "Hotel pickup and transfer to upper-Zambezi jetty" },
      { time: "Angling", detail: "Guided drift & anchor fishing along prime channels" },
      { time: "Return", detail: "Jetty disembarkation and hotel transfer" },
    ],
    inclusions: ["Boat & licensed skipper", "Fishing tackle & refreshments", "Local hotel transfers"],
    exclusions: ["National Parks river & fishing licence fees", "Lost lure replacement if applicable"],
    practicalInfo: "Private-boat vs shared charter rates depend on party size; quoted on request.",
    motivations: ["wildlife", "adventure", "luxury"],
    featuredImage: "/images/Experiences/Zambezi Tiger Fishing/Angle-Zambia-boat.jpg",
    galleryImages: [
      "/images/Experiences/Zambezi Tiger Fishing/Angle-Zambia-boat.jpg",
      "/images/Experiences/Zambezi Tiger Fishing/guide-boat.jpg",
      "/images/Experiences/Zambezi Tiger Fishing/tigerfish-release-zambezi.webp",
    ],
    operatorName: "Upper Zambezi Angling Charters",
    sourceUrl: "https://wearevictoriafalls.com/",
    verificationStatus: "NEEDS_OPERATOR_CONFIRMATION",
    internalNotes: "Confirm per-boat vs per-person half/full day charter pricing.",
    sortOrder: 23,
  },
  {
    slug: "cultural-village-tour",
    title: "Authentic Zimbabwean Cultural Village Tour",
    subtitle: "Respectful visit to a working rural community near Victoria Falls",
    category: ExperienceCategory.LAND,
    destinationSlug: "victoria-falls",
    priceCents: null,
    durationLabel: "2.5–3 hours",
    durationHours: 3,
    intensity: ActivityIntensity.RELAXED,
    familySuitable: true,
    accessibleFriendly: true,
    minAge: 0,
    departureSchedule: "Morning (~09:00) and afternoon (~14:30) departures",
    seasonalAvailability: "Year-round",
    shortDescription:
      "Visit a rural village roughly 20 km outside Victoria Falls to learn everyday traditions, homestead architecture, and subsistence farming.",
    overview:
      "Led by a local Zimbabwean guide, this respectful half-day excursion introduces guests to a working community outside town. Meet village hosts, learn about traditional cooking, homestead building, and seasonal crops while directly supporting community tourism.",
    whySpecial:
      "Genuine human connection and cultural understanding beyond the resort perimeter.",
    highlights: [
      "Guided visit to an authentic rural homestead",
      "Direct cultural exchange led by local community hosts",
      "Insight into traditional food preparation and craftwork",
    ],
    timeline: [
      { time: "Departure", detail: "Hotel pickup and ~25 min scenic drive to rural village" },
      { time: "Village Visit", detail: "Guided walk through homesteads and agricultural fields" },
      { time: "Return", detail: "Return transfer to Victoria Falls" },
    ],
    inclusions: ["Local cultural guide", "Community entrance contribution", "Return hotel transfers"],
    exclusions: ["Optional craft purchases and personal gratuities"],
    practicalInfo: "Always ask your guide before photographing community members.",
    motivations: ["culture", "family"],
    featuredImage:
      "/images/Experiences/Authentic Zimbabwean Cultural Village Tour/Traditional-Village-Tour-Victoria-Falls.jpg",
    galleryImages: [
      "/images/Experiences/Authentic Zimbabwean Cultural Village Tour/Traditional-Village-Tour-Victoria-Falls.jpg",
      "/images/Experiences/Authentic Zimbabwean Cultural Village Tour/Tour-Zimbabwean-Village.webp",
      "/images/Experiences/Authentic Zimbabwean Cultural Village Tour/village-1.jpg",
    ],
    operatorName: "Victoria Falls Community Cultural Guides",
    sourceUrl: "https://zimbabwetourism.net/",
    verificationStatus: "NEEDS_OPERATOR_CONFIRMATION",
    internalNotes: "Confirm per-person rate & village community levy split.",
    sortOrder: 24,
  },
  {
    slug: "rhino-tracking-safari",
    title: "White Rhino Tracking Safari",
    subtitle: "Guided 4x4 & on-foot conservation tracking in a private reserve",
    category: ExperienceCategory.LAND,
    destinationSlug: "zambezi-national-park",
    priceCents: null,
    durationLabel: "Half day (~3.5–4 hours)",
    durationHours: 3.5,
    intensity: ActivityIntensity.MODERATE,
    familySuitable: true,
    accessibleFriendly: false,
    minAge: 8,
    departureSchedule: "Early morning (~06:00) or late afternoon (~15:00)",
    seasonalAvailability: "Year-round",
    shortDescription:
      "Combine an open 4x4 game drive with a quiet guided approach on foot alongside conservation rangers to observe southern white rhino.",
    overview:
      "In a strictly protected private wildlife reserve near Victoria Falls, experienced anti-poaching scouts and licensed safari guides track southern white rhinoceros through teak woodland. When safe, guests dismount to observe these prehistoric giants quietly on foot.",
    whySpecial:
      "Rare opportunity to support rhino protection directly while tracking them ethically on foot.",
    highlights: [
      "Combined 4x4 game drive and guided foot-tracking segment",
      "Escorted by licensed guides and armed reserve scouts",
      "Directly contributes to local rhino conservation protection",
    ],
    timeline: [
      { time: "Transfer", detail: "Pickup and drive to private wildlife reserve" },
      { time: "Drive & Track", detail: "4x4 tracking followed by quiet foot approach" },
      { time: "Refreshments", detail: "Bush refreshments before hotel return" },
    ],
    inclusions: ["Licensed guide & ranger escort", "Refreshments", "Return Victoria Falls transfers"],
    exclusions: ["Reserve conservation levy if itemized separately"],
    practicalInfo: "Neutral earth-toned clothing and quiet closed walking shoes required; min age for foot-tracking confirmed at booking.",
    motivations: ["wildlife", "adventure", "family"],
    featuredImage: "/images/Experiences/Rhino Tracking Safari/White-Rhino-Tracking-1.jpg",
    galleryImages: [
      "/images/Experiences/Rhino Tracking Safari/White-Rhino-Tracking-1.jpg",
      "/images/Experiences/Rhino Tracking Safari/rhino-walk-1.jpg",
      "/images/Experiences/Rhino Tracking Safari/rhinosafari.jpg",
    ],
    operatorName: "Victoria Falls Private Game Reserve",
    sourceUrl: "https://zimbabwetourism.net/",
    verificationStatus: "NEEDS_OPERATOR_CONFIRMATION",
    internalNotes: "Confirm reserve operator, conservation fee, and minimum age policy.",
    sortOrder: 25,
  },
  {
    slug: "quad-biking-adventure",
    title: "Guided Bush & Gorge Quad Biking",
    subtitle: "Off-road trail exploration through Victoria Falls mopane bushland",
    category: ExperienceCategory.LAND,
    destinationSlug: "victoria-falls",
    priceCents: null,
    durationLabel: "1.5–2 hours",
    durationHours: 2,
    intensity: ActivityIntensity.MODERATE,
    familySuitable: true,
    accessibleFriendly: false,
    minAge: 12,
    departureSchedule: "Morning and afternoon guided trails",
    seasonalAvailability: "Year-round",
    shortDescription:
      "Follow dedicated eco-trails aboard automatic quad bikes with scenic stops overlooking the Batoka Gorge rim.",
    overview:
      "Designed for both beginners and experienced riders, guided quad bike trails follow established bush tracks outside Victoria Falls town, pausing at scenic canyon viewpoints while keeping noise away from sensitive wildlife corridors.",
    whySpecial:
      "Fun, dusty off-road exploration paired with panoramic gorge lookouts.",
    highlights: [
      "Easy-to-ride automatic quad bikes with full briefing",
      "Guided bush tracks and Batoka rim viewpoints",
      "Helmets and protective gear supplied",
    ],
    timeline: [
      { time: "Pickup", detail: "Transfer from hotel to quad base" },
      { time: "Orientation", detail: "Safety briefing and test loop" },
      { time: "Trail", detail: "Guided off-road trail and viewpoint stop" },
    ],
    inclusions: ["Quad bike & fuel", "Helmet & guide", "Return transfers"],
    exclusions: ["Personal dust bandana / refreshments"],
    practicalInfo: "Closed shoes and sunglasses recommended; rider age/licence rules confirmed on enquiry.",
    motivations: ["adventure", "family"],
    featuredImage:
      "/images/Experiences/Quad Bikes/victoria-falls-guided-quad-biking-safari-adventure-4-8142127.webp",
    galleryImages: [
      "/images/Experiences/Quad Bikes/victoria-falls-guided-quad-biking-safari-adventure-4-8142127.webp",
    ],
    operatorName: "Victoria Falls Eco-Quad Operators",
    sourceUrl: "https://wearevictoriafalls.com/",
    verificationStatus: "NEEDS_OPERATOR_CONFIRMATION",
    internalNotes: "Confirm current operator availability & retail rate.",
    sortOrder: 26,
  },
  {
    slug: "victoria-falls-craft-markets",
    title: "Victoria Falls Art & Craft Markets Tour",
    subtitle: "Guided visit to Elephant's Walk, local carvers & vibrant open craft markets",
    category: ExperienceCategory.LAND,
    destinationSlug: "victoria-falls",
    priceCents: null,
    durationLabel: "2 hours",
    durationHours: 2,
    intensity: ActivityIntensity.RELAXED,
    familySuitable: true,
    accessibleFriendly: true,
    minAge: 0,
    departureSchedule: "Flexible daytime departures",
    seasonalAvailability: "Year-round",
    shortDescription:
      "Discover Zimbabwean Shona stone sculpture, hand-woven baskets, and local artists with a friendly local guide.",
    overview:
      "Navigate Victoria Falls' vibrant artisan scene with ease alongside a local guide. Visit Elephant's Walk Shopping & Artist's Village and open-air wood and stone-carving markets, learning about traditional motifs and fair bargaining etiquette.",
    whySpecial:
      "Stress-free way to meet local Zimbabwean sculptors and support authentic artisans.",
    highlights: [
      "Guided visit to Elephant's Walk Artist's Village and open markets",
      "Insight into Zimbabwean stone carving and basketry traditions",
      "Helpful support with shipping or respectful pricing etiquette",
    ],
    timeline: [
      { time: "Pickup", detail: "Hotel pickup in Victoria Falls" },
      { time: "Galleries & Markets", detail: "Guided walk through artist studios and stalls" },
      { time: "Return", detail: "Drop-off at hotel or café" },
    ],
    inclusions: ["Local Victoria Falls guide", "Return hotel transfers"],
    exclusions: ["Personal art & craft purchases"],
    practicalInfo: "Clean USD notes recommended for market purchases.",
    motivations: ["culture", "family"],
    featuredImage:
      "/images/Experiences/Victoria falls tour/victoria-falls-craft-market-art.jpg",
    galleryImages: [
      "/images/Experiences/Victoria falls tour/victoria-falls-craft-market-art.jpg",
      "/images/Experiences/Victoria falls tour/victoria-falls-craft-market-stalls.jpg",
      "/images/Experiences/Victoria falls tour/Elephants-Walk-Shoping-Artists-Village-Victoria-Falls-Zimbabwe-Africa-14-8.webp",
    ],
    operatorName: "Roaming Africa Local Guides",
    sourceUrl: "https://wearevictoriafalls.com/",
    verificationStatus: "NEEDS_OPERATOR_CONFIRMATION",
    internalNotes: "Confirm standalone guided shopping tour fee or complimentary combo inclusion.",
    sortOrder: 27,
  },
];
