import type { VerificationStatus } from "@prisma/client";

export type AccommodationRoomSeed = {
  slug: string;
  name: string;
  categoryLabel: string;
  description: string;
  bedConfiguration: string;
  maxOccupancy: number;
  occupancyNote: string;
  roomSizeNote: string;
  amenities: string[];
  featuredImage: string;
  galleryImages: string[];
  priceCents: number;
  indicativePriceNote: string;
  sortOrder: number;
};

export type AccommodationSeed = {
  slug: string;
  name: string;
  destinationSlug: string;
  style: string;
  tagline: string;
  locationLabel: string;
  starRatingLabel: string;
  description: string;
  startingPriceCents: number;
  priceUnitLabel: string;
  priceSourceUrl: string;
  priceGuideNote: string;
  facilities: string[];
  diningSummary: string;
  amenities: string[];
  nearbyAttractions: string[];
  checkInOutPolicy: string;
  cancellationPolicy: string;
  featuredImage: string;
  galleryImages: string[];
  operatorName: string;
  sourceUrl: string;
  verificationStatus: VerificationStatus;
  isFeatured: boolean;
  sortOrder: number;
  rooms: AccommodationRoomSeed[];
};

export const ACCOMMODATION_SEED_DATA: AccommodationSeed[] = [
  {
    slug: "the-victoria-falls-hotel",
    name: "The Victoria Falls Hotel",
    destinationSlug: "victoria-falls",
    style: "5-Star Luxury",
    tagline: "The Grande Dame of Victoria Falls — Edwardian heritage since 1904",
    locationLabel: "Victoria Falls Town · Overlooking Victoria Falls Bridge",
    starRatingLabel: "5-Star Historic Luxury",
    description:
      "Opened in 1904 and set within sweeping tropical lawns overlooking the Batoka Gorge and Victoria Falls Bridge, The Victoria Falls Hotel pairs Edwardian architecture with a private footpath straight toward the Victoria Falls Rainforest.",
    startingPriceCents: 45000,
    priceUnitLabel: "per person sharing / night",
    priceSourceUrl: "https://outboundholiday.com/",
    priceGuideNote:
      "Guide rate from US$450 per person sharing per night (Outbound Holidays reference). Seasonal dates, meal plans, and suite tiers confirmed upon quotation.",
    facilities: [
      "Private walkway toward Victoria Falls Rainforest entrance",
      "Large central garden swimming pool with poolside service",
      "Stanley's Terrace for traditional high tea & gorge views",
      "The Livingstone Room fine dining & Jungle Junction breakfast pavilion",
      "Complimentary high-speed Wi-Fi across suites and public areas",
      "Spa & salon treatments, curio gallery, and concierge activities desk",
    ],
    diningSummary:
      "Stanley's Terrace serves afternoon high tea overlooking the bridge mist; The Livingstone Room hosts formal multi-course evening dining; Jungle Junction offers generous buffet breakfasts.",
    amenities: [
      "Air Conditioning",
      "Swimming Pool",
      "Complimentary Wi-Fi",
      "24-Hour Room Service",
      "High Tea Terrace",
      "Private Falls Pathway",
    ],
    nearbyAttractions: [
      "Victoria Falls Rainforest (~10 min walk via private path)",
      "Victoria Falls Bridge (viewable from Stanley's Terrace)",
      "Victoria Falls Town Centre & Craft Markets (~5 min)",
    ],
    checkInOutPolicy: "Check-in from 14:00 · Check-out by 10:00 (confirmed on voucher)",
    cancellationPolicy:
      "Subject to seasonal Leading Hotels / African Sun group booking terms confirmed on quotation.",
    featuredImage:
      "/images/accomodation/Victoria Falls Hotel/the-grande-dame-of-victoria.jpg",
    galleryImages: [
      "/images/accomodation/Victoria Falls Hotel/the-grande-dame-of-victoria.jpg",
      "/images/accomodation/Victoria Falls Hotel/Victoria-Falls-Hotel-Courtyard.jpg",
      "/images/accomodation/Victoria Falls Hotel/TVFH-poolDJI-20241017234324-0011-D-1__zoom.jpeg",
      "/images/accomodation/Victoria Falls Hotel/VICTORIA-FALLS-Shoot-August-2022-A-111__zoom.jpg",
    ],
    operatorName: "The Victoria Falls Hotel (African Sun / Meikles)",
    sourceUrl: "https://www.victoriafallshotel.com/",
    verificationStatus: "VERIFIED",
    isFeatured: true,
    sortOrder: 1,
    rooms: [
      {
        slug: "stables-signature-wing",
        name: "Stables Signature Wing Room",
        categoryLabel: "Signature Wing",
        description:
          "Modernized heritage rooms set around a quiet private courtyard away from the main terrace, pairing contemporary marble bathrooms with Edwardian character.",
        bedConfiguration: "King or Twin beds (on request)",
        maxOccupancy: 2,
        occupancyNote: "2 adults maximum per room",
        roomSizeNote: "Spacious courtyard-wing layout",
        amenities: [
          "Air conditioning",
          "Complimentary Wi-Fi",
          "Walk-in shower & deep soaking bath",
          "Tea & coffee station",
          "Digital safe & IPTV",
          "Twice-daily housekeeping",
        ],
        featuredImage:
          "/images/accomodation/Victoria Falls Hotel/Stables Signature Wing Rooms/Stables-Signature-Wing-1__zoom.jpeg",
        galleryImages: [
          "/images/accomodation/Victoria Falls Hotel/Stables Signature Wing Rooms/Stables-Signature-Wing-1__zoom.jpeg",
          "/images/accomodation/Victoria Falls Hotel/Stables Signature Wing Rooms/Stables-bath__zoom.jpg",
          "/images/accomodation/Victoria Falls Hotel/Stables Signature Wing Rooms/Stables-Bath2__zoom.jpg",
        ],
        priceCents: 45000,
        indicativePriceNote: "From US$450 per person sharing / night — confirmed per travel dates",
        sortOrder: 1,
      },
      {
        slug: "deluxe-suite-batoka",
        name: "Deluxe & Royal Batoka Suite",
        categoryLabel: "Luxury Suite",
        description:
          "Generously proportioned suites featuring separate parlour lounges, period writing desks, four-poster bedding, and prime views across landscaped lawns.",
        bedConfiguration: "King four-poster bed",
        maxOccupancy: 2,
        occupancyNote: "2 adults (extra child cot/rollaway subject to suite approval)",
        roomSizeNote: "Expanded bedroom + separate private lounge",
        amenities: [
          "Separate sitting parlour",
          "Air conditioning & ceiling fan",
          "Minibar & espresso machine",
          "En-suite bath & separate shower",
          "24-hour room service",
          "Complimentary high-speed Wi-Fi",
        ],
        featuredImage:
          "/images/accomodation/Victoria Falls Hotel/Deluxe/Deluxe-Suite-2__zoom.jpg",
        galleryImages: [
          "/images/accomodation/Victoria Falls Hotel/Deluxe/Deluxe-Suite-2__zoom.jpg",
          "/images/accomodation/Victoria Falls Hotel/Deluxe/Royal-Batoka-Suite-2__zoom.jpg",
          "/images/accomodation/Victoria Falls Hotel/Deluxe/Royal-Batoka-Suite-8__zoom.jpg",
          "/images/accomodation/Victoria Falls Hotel/Deluxe/Accommodation-Stables-Deluxe-2__zoom.jpg",
        ],
        priceCents: 72000,
        indicativePriceNote: "From US$720 per person sharing / night — confirmed per travel dates",
        sortOrder: 2,
      },
    ],
  },
  {
    slug: "palm-river-hotel",
    name: "The Palm River Hotel",
    destinationSlug: "victoria-falls",
    style: "5-Star Luxury",
    tagline: "Queenslander-inspired riverfront elegance directly on the Zambezi",
    locationLabel: "Upper Zambezi Riverbank · ~4 km upstream from Victoria Falls",
    starRatingLabel: "5-Star Riverfront Hotel",
    description:
      "Set along tranquil tree-lined banks of the Zambezi River roughly four kilometres upstream from the Falls, The Palm River Hotel combines breezy Queenslander architecture with expansive riverfront lawns and an infinity pool.",
    startingPriceCents: 52000,
    priceUnitLabel: "per night",
    priceSourceUrl: "https://outboundholiday.com/",
    priceGuideNote:
      "Guide rate from US$520 per night (Outbound Holidays reference). Varies by room, suite, or villa tier and travel season.",
    facilities: [
      "Riverfront infinity swimming pool & dedicated children's pool",
      "Palm Restaurant & Riverside Bar overlooking the Zambezi",
      "Dedicated wellness spa and fitness centre",
      "Accessible ground-floor rooms with mobility handrails",
      "Complimentary scheduled shuttle to Victoria Falls town",
      "24-hour front desk & private riverside jetty (Ra-Ikane cruises)",
    ],
    diningSummary:
      "Breakfast, lunch, and al-fresco riverfront dinner served beneath towering riverine trees at Palm Restaurant.",
    amenities: [
      "Zambezi Riverfront",
      "Infinity Pool",
      "Wellness Spa & Gym",
      "Accessible Rooms",
      "Complimentary Wi-Fi",
      "Town Shuttle",
    ],
    nearbyAttractions: [
      "Zambezi National Park boundary (~5 min)",
      "Victoria Falls Rainforest (~4 km / ~8 min shuttle)",
      "Private Ra-Ikane river cruise jetty on-site",
    ],
    checkInOutPolicy: "Check-in from 14:00 · Check-out by 10:00",
    cancellationPolicy:
      "Confirmed according to Ilala / Palm River seasonal booking policy.",
    featuredImage:
      "/images/accomodation/The Palm/Deluxe Siute/Executive Suite/Lounge-to-Patio-view-Executive-Suite-PRH-1350x900.jpg",
    galleryImages: [
      "/images/accomodation/The Palm/Deluxe Siute/Executive Suite/Lounge-to-Patio-view-Executive-Suite-PRH-1350x900.jpg",
      "/images/accomodation/The Palm/Deluxe Siute/Deluxe-Room-Patio-River-View-PRH-1-1350x900.jpg",
      "/images/accomodation/The Palm/Deluxe-Room-Accessibility-PRH-2-1024x683.jpg",
    ],
    operatorName: "The Palm River Hotel",
    sourceUrl: "https://www.palmriverhotel.com/",
    verificationStatus: "VERIFIED",
    isFeatured: true,
    sortOrder: 2,
    rooms: [
      {
        slug: "deluxe-room",
        name: "Deluxe Room & Deluxe Suite",
        categoryLabel: "Deluxe",
        description:
          "Airy bedrooms opening onto private river-facing or garden patios with open rainfall showers, double vanities, and locally inspired artwork.",
        bedConfiguration: "King or Twin configuration",
        maxOccupancy: 2,
        occupancyNote: "2 guests (inter-leading family & accessible layouts available)",
        roomSizeNote: "Generous room + private patio",
        amenities: [
          "Private river or garden balcony",
          "Air conditioning & ceiling fan",
          "Open rainfall shower & double vanity",
          "Tea/coffee facilities & minibar",
          "Electronic safe & satellite TV",
          "Complimentary Wi-Fi",
        ],
        featuredImage:
          "/images/accomodation/The Palm/Deluxe Siute/Deluxe-Room-Patio-River-View-PRH-1-1350x900.jpg",
        galleryImages: [
          "/images/accomodation/The Palm/Deluxe Siute/Deluxe-Room-Patio-River-View-PRH-1-1350x900.jpg",
          "/images/accomodation/The Palm/Deluxe Siute/King-Bedroom-Deluxe-Suite-PRH-1024x682.jpg",
          "/images/accomodation/The Palm/Deluxe Siute/Deluxe-Room-Twin-PRH-1350x900.jpg",
          "/images/accomodation/The Palm/Deluxe Siute/Deluxe-Room-Bathroom-PRH-1350x900.jpg",
        ],
        priceCents: 52000,
        indicativePriceNote: "From US$520 per night — riverfront luxury tier",
        sortOrder: 1,
      },
      {
        slug: "executive-suite",
        name: "Executive Suite",
        categoryLabel: "Executive Suite",
        description:
          "Expansive suite featuring an independent living room, veranda lounge seating, soaking tub, and uninterrupted Zambezi foliage views.",
        bedConfiguration: "King bed",
        maxOccupancy: 2,
        occupancyNote: "2 adults (extra sleeper option on request)",
        roomSizeNote: "Full lounge + bedroom + spacious veranda",
        amenities: [
          "Separate furnished lounge",
          "Soaking bathtub & rainfall shower",
          "Stocked minibar & Nespresso machine",
          "Private shaded balcony",
          "Air conditioning & ceiling fans",
          "Complimentary Wi-Fi",
        ],
        featuredImage:
          "/images/accomodation/The Palm/Deluxe Siute/Executive Suite/Executive-Suite-Bedroom-PRH-1350x900.jpg",
        galleryImages: [
          "/images/accomodation/The Palm/Deluxe Siute/Executive Suite/Executive-Suite-Bedroom-PRH-1350x900.jpg",
          "/images/accomodation/The Palm/Deluxe Siute/Executive Suite/Executive-Suite-PRH-1350x900.jpg",
          "/images/accomodation/The Palm/Deluxe Siute/Executive Suite/Bathroom-Executive-Suite-PRH-1350x900.jpg",
        ],
        priceCents: 84000,
        indicativePriceNote: "From US$840 per night — executive riverfront suite",
        sortOrder: 2,
      },
      {
        slug: "honeymoon-romantic-suite",
        name: "Honeymoon / Romantic Suite",
        categoryLabel: "Romantic Suite",
        description:
          "Secluded upper-level suite designed for couples with an elevated river view, private daybed veranda, and standalone bath.",
        bedConfiguration: "King canopy bed",
        maxOccupancy: 2,
        occupancyNote: "2 adults exclusively",
        roomSizeNote: "Oversized suite with private daybed terrace",
        amenities: [
          "Private balcony with outdoor daybed",
          "Panoramic Zambezi River outlook",
          "Freestanding bathtub & double rain shower",
          "Complimentary minibar & coffee station",
          "Air conditioning",
          "Complimentary Wi-Fi",
        ],
        featuredImage:
          "/images/accomodation/The Palm/Romantic Suite/bedroom_river_view_-_honeymoon_suite_-_prh_jpeg.jpg",
        galleryImages: [
          "/images/accomodation/The Palm/Romantic Suite/bedroom_river_view_-_honeymoon_suite_-_prh_jpeg.jpg",
          "/images/accomodation/The Palm/Romantic Suite/bedroom_-_honeymoon_suite_-_prh.jpg",
          "/images/accomodation/The Palm/Romantic Suite/private_balcony_with_daybed_and_lounge_-_honeymoon_suite_-_prh.jpg",
        ],
        priceCents: 89000,
        indicativePriceNote: "From US$890 per night — romantic upper-river suite",
        sortOrder: 3,
      },
    ],
  },
  {
    slug: "ilala-lodge-hotel",
    name: "Ilala Lodge Hotel",
    destinationSlug: "victoria-falls",
    style: "4-Star Boutique & Safari",
    tagline: "Closest hotel to Victoria Falls — watch the spray rise from the lawn",
    locationLabel: "411 Parkway Drive · ~8 min walk to Victoria Falls Rainforest",
    starRatingLabel: "4-Star Boutique Hotel",
    description:
      "Family-run and impeccably maintained, Ilala Lodge Hotel is geographically the closest hotel to the Victoria Falls Rainforest entrance—just an eight-minute stroll down to the Devil's Cataract mist while wild warthogs and impala graze the manicured lawn.",
    startingPriceCents: 29500,
    priceUnitLabel: "per night",
    priceSourceUrl: "https://outboundholiday.com/",
    priceGuideNote:
      "Guide rate from US$295 per night (Outbound Holidays reference). Varies by Classic Room, Deluxe Room, or Suite tier and season.",
    facilities: [
      "Two outdoor swimming pools with poolside cocktail service",
      "The Cassia Restaurant — award-winning al-fresco dining",
      "Direct walking distance (~8 min) to Victoria Falls Rainforest gate",
      "Complimentary Wi-Fi throughout rooms and gardens",
      "In-house activities desk & private Ra-Ikane sunset boat cruises",
    ],
    diningSummary:
      "The Cassia Restaurant offers refined open-air dining under the stars with views toward the mist plume of Victoria Falls.",
    amenities: [
      "Closest to the Falls",
      "2 Swimming Pools",
      "Cassia Restaurant",
      "Complimentary Wi-Fi",
      "Family-Run Boutique",
      "Activities Desk",
    ],
    nearbyAttractions: [
      "Victoria Falls Rainforest Gate (~8 min walk)",
      "Victoria Falls Bridge (~12 min walk)",
      "Victoria Falls Town Centre (~3 min walk)",
    ],
    checkInOutPolicy: "Check-in from 14:00 · Check-out by 10:00",
    cancellationPolicy: "Confirmed per Ilala Lodge Group terms on quotation.",
    featuredImage: "/images/accomodation/ilalaLodge/ilala lodge Hotel.jpg",
    galleryImages: [
      "/images/accomodation/ilalaLodge/ilala lodge Hotel.jpg",
      "/images/accomodation/ilalaLodge/luxry hotel.jpg",
      "/images/accomodation/ilalaLodge/ourafrica.jpg",
    ],
    operatorName: "Ilala Lodge Hotel",
    sourceUrl: "https://www.ilalalodge.com/",
    verificationStatus: "VERIFIED",
    isFeatured: true,
    sortOrder: 3,
    rooms: [
      {
        slug: "classic-room",
        name: "Classic Room (Double / Twin)",
        categoryLabel: "Classic Wing",
        description:
          "Warm railway-teak furniture, draped mosquito nets, and private patios or balconies looking out onto manicured gardens and distant waterfall mist.",
        bedConfiguration: "Double or Twin beds (adjoined family option available)",
        maxOccupancy: 2,
        occupancyNote: "2 adults (adjoined rooms available for families)",
        roomSizeNote: "Ground patio or upper balcony",
        amenities: [
          "Private balcony or garden patio",
          "Air conditioning & overhead fan",
          "Draped mosquito net",
          "Tea/coffee station & initial minibar stock",
          "Satellite TV & digital safe",
          "Complimentary Wi-Fi",
        ],
        featuredImage:
          "/images/accomodation/ilalaLodge/Classic/Ilala-Lodge-Accommodation-Classic-Double-01 (1).jpg",
        galleryImages: [
          "/images/accomodation/ilalaLodge/Classic/Ilala-Lodge-Accommodation-Classic-Double-01 (1).jpg",
          "/images/accomodation/ilalaLodge/Classic/Ilala-Lodge-Accommodation-Classic-Twin-01.jpg",
          "/images/accomodation/ilalaLodge/Classic/Ilala-Lodge-Accommodation-Classic-Twin-02.jpg",
          "/images/accomodation/ilalaLodge/Classic/Ilala-Lodge-Accommodation-Classic-Twin-Adjoined-02.jpg",
        ],
        priceCents: 29500,
        indicativePriceNote: "From US$295 per night — Classic wing B&B guide rate",
        sortOrder: 1,
      },
      {
        slug: "classic-suite",
        name: "Classic Suite",
        categoryLabel: "Suite",
        description:
          "Upper-floor boutique suite featuring a dedicated lounge area, teak craftsmanship, and large balcony facing the national park.",
        bedConfiguration: "King bed",
        maxOccupancy: 2,
        occupancyNote: "2 adults (extra child rollaway on request)",
        roomSizeNote: "Bedroom + lounge + expansive balcony",
        amenities: [
          "Separate lounge area",
          "Large private balcony facing Falls spray",
          "Air conditioning & ceiling fan",
          "Stocked minibar & tea/coffee station",
          "Bath & shower en-suite",
          "Complimentary Wi-Fi",
        ],
        featuredImage:
          "/images/accomodation/ilalaLodge/classic Suite/Ilala-Lodge-Accommodation-Classic-Suite-02.jpg",
        galleryImages: [
          "/images/accomodation/ilalaLodge/classic Suite/Ilala-Lodge-Accommodation-Classic-Suite-02.jpg",
          "/images/accomodation/ilalaLodge/classic Suite/Ilala-Lodge-Accommodation-Classic-Suite-03.jpg",
          "/images/accomodation/ilalaLodge/classic Suite/Ilala-Lodge-Accommodation-Classic-Suite-05.jpg",
          "/images/accomodation/ilalaLodge/classic Suite/Ilala-Lodge-Accommodation-Classic-Suite-06.jpg",
        ],
        priceCents: 49000,
        indicativePriceNote: "From US$490 per night — Classic suite guide rate",
        sortOrder: 2,
      },
    ],
  },
  {
    slug: "victoria-falls-safari-lodge",
    name: "Victoria Falls Safari Lodge",
    destinationSlug: "victoria-falls",
    style: "4-Star Boutique & Safari",
    tagline: "Iconic sunset views overlooking a wildlife waterhole on the park edge",
    locationLabel: "Zambezi National Park Boundary · ~4 km from Victoria Falls",
    starRatingLabel: "4-Star Safari Lodge",
    description:
      "Elevated on a natural ridge overlooking a busy wildlife waterhole bordering Zambezi National Park, Victoria Falls Safari Lodge lets guests watch elephant, buffalo, kudu, and marabou stork from private west-facing balconies and the split-level pool deck.",
    startingPriceCents: 28000,
    priceUnitLabel: "per night",
    priceSourceUrl: "https://outboundholiday.com/",
    priceGuideNote:
      "Guide rate from US$280 per night (Outbound Holidays reference). Varies by Standard, Waterhole-Facing, or Duplex Suite category.",
    facilities: [
      "Floodlit wildlife waterhole directly below the lodge deck",
      "Two-tier swimming pool & sunset viewing terrace",
      "MaKuwa-Kuwa Restaurant & Buffalo Bar overlooking the waterhole",
      "Daily Vulture Culture supplementary feeding & conservation talk",
      "On-site access to The Boma — Dinner & Drum Show & Safari Spa",
      "Complimentary hourly shuttle to town and Rainforest",
    ],
    diningSummary:
      "MaKuwa-Kuwa Restaurant serves refined contemporary Zimbabwean cuisine facing the waterhole; Buffalo Bar is famed for sunset cocktails.",
    amenities: [
      "On-Site Waterhole",
      "Two-Tier Pool",
      "Shuttle to Falls",
      "Safari Spa Access",
      "Boma Access",
      "Complimentary Wi-Fi",
    ],
    nearbyAttractions: [
      "Zambezi National Park border (direct outlook)",
      "The Boma — Dinner & Drum Show (on-site estate)",
      "Victoria Falls Rainforest (~4 km via complimentary shuttle)",
    ],
    checkInOutPolicy: "Check-in from 14:00 · Check-out by 10:00",
    cancellationPolicy: "Confirmed per Victoria Falls Safari Collection policy.",
    featuredImage:
      "/images/accomodation/Victoria Falls Safari Lodge/sunset-from-victoria-falls-safari-lodge.jpg",
    galleryImages: [
      "/images/accomodation/Victoria Falls Safari Lodge/sunset-from-victoria-falls-safari-lodge.jpg",
      "/images/accomodation/Victoria Falls Safari Lodge/lounge-area-at-victoria-falls-safari-lodge.jpg",
      "/images/accomodation/Victoria Falls Safari Lodge/view-from-victoria-falls-safari-lodge-balcony.jpg",
      "/images/accomodation/Victoria Falls Safari Lodge/entrance-to-victoria-falls-safari-lodge-at-night.jpg",
    ],
    operatorName: "Victoria Falls Safari Collection (Africa Albida Tourism)",
    sourceUrl: "https://victoria-falls-safari-collection.com/",
    verificationStatus: "VERIFIED",
    isFeatured: true,
    sortOrder: 4,
    rooms: [
      {
        slug: "lodge-standard-room",
        name: "Lodge Standard Room",
        categoryLabel: "Standard",
        description:
          "Warm earth-toned bush rooms featuring extra-length beds, mosquito nets, private balconies toward untouched bushland, and eco-friendly toiletries.",
        bedConfiguration: "Three-quarter twin beds or King conversion",
        maxOccupancy: 2,
        occupancyNote: "2 adults (inter-leading family options available)",
        roomSizeNote: "Bedroom + private balcony",
        amenities: [
          "Private balcony",
          "Air conditioning & ceiling fan",
          "Mosquito nets",
          "Digital safe & tea/coffee station",
          "Complimentary Wi-Fi",
        ],
        featuredImage:
          "/images/accomodation/Victoria Falls Safari Lodge/neat-victoria-falls-safari-lodge-bedroom.jpg",
        galleryImages: [
          "/images/accomodation/Victoria Falls Safari Lodge/neat-victoria-falls-safari-lodge-bedroom.jpg",
          "/images/accomodation/Victoria Falls Safari Lodge/suites/1793798729412lodge-standard-room-2.png",
        ],
        priceCents: 28000,
        indicativePriceNote: "From US$280 per night — Standard lodge room guide rate",
        sortOrder: 1,
      },
      {
        slug: "waterhole-facing-suite",
        name: "Waterhole-Facing Room & Duplex Suite",
        categoryLabel: "Waterhole View",
        description:
          "West-facing rooms and duplex suites with uninterrupted elevated views directly over the floodlit waterhole and African sunset.",
        bedConfiguration: "King or Twin extra-length beds",
        maxOccupancy: 3,
        occupancyNote: "2 adults (duplex suite accommodates sleeper/child setup)",
        roomSizeNote: "Duplex lounge + upper loft bedroom on suites",
        amenities: [
          "Direct waterhole-facing balcony",
          "Lounge area (duplex suites)",
          "Daily restocked minibar (suites)",
          "Air conditioning & mosquito nets",
          "Digital safe & Wi-Fi",
        ],
        featuredImage:
          "/images/accomodation/Victoria Falls Safari Lodge/suites/AVictoriaFallsSafariLodgeWaterholeFacingRoom.jpg",
        galleryImages: [
          "/images/accomodation/Victoria Falls Safari Lodge/suites/AVictoriaFallsSafariLodgeWaterholeFacingRoom.jpg",
          "/images/accomodation/Victoria Falls Safari Lodge/suites/1793800107343lounge-of-a-lodge-waterhole-facing-suite (1).png",
          "/images/accomodation/Victoria Falls Safari Lodge/suites/Victoria Falls Safari Lodge.png",
        ],
        priceCents: 34000,
        indicativePriceNote: "From US$340 per night — Waterhole view & suite guide rate",
        sortOrder: 2,
      },
    ],
  },
  {
    slug: "batonka-guest-lodge",
    name: "Batonka Guest Lodge",
    destinationSlug: "victoria-falls",
    style: "4-Star Boutique & Safari",
    tagline: "Peaceful 27-room garden sanctuary tucked into leafy Victoria Falls suburbs",
    locationLabel: "Quiet Residential Suburb · ~2.2 km from Victoria Falls",
    starRatingLabel: "4-Star Boutique Guest Lodge",
    description:
      "Set amid lush indigenous gardens and shaded verandas, Batonka Guest Lodge offers an intimate, unhurried haven of 27 rooms divided between main garden/pool rooms and the quiet Flame Lily Wing—perfect for couples and multi-generational families.",
    startingPriceCents: 21000,
    priceUnitLabel: "per night",
    priceSourceUrl: "https://outboundholiday.com/",
    priceGuideNote:
      "Guide rate from US$210 per night (Outbound Holidays reference). Varies by Pool View, Garden View, or Flame Lily Wing.",
    facilities: [
      "Two secluded swimming pools surrounded by landscaped lawns",
      "Indoor & alfresco veranda dining terrace",
      "Comfortable main guest lounge & curio shop",
      "Complimentary shuttle transfers to town & Falls",
      "Quiet Flame Lily Wing for serene adult or family stays",
    ],
    diningSummary:
      "Home-style gourmet breakfasts, relaxed lunches, and candlelit veranda dinners prepared fresh daily.",
    amenities: [
      "2 Swimming Pools",
      "Lush Gardens",
      "Family Inter-Leading",
      "USB Wall Ports",
      "Complimentary Wi-Fi",
      "Town Shuttle",
    ],
    nearbyAttractions: [
      "Victoria Falls Town Centre (~10–15 min walk / 3 min drive)",
      "Victoria Falls Rainforest (~2.5 km)",
      "Zambezi River Jetties (~10 min drive)",
    ],
    checkInOutPolicy: "Check-in from 14:00 · Check-out by 10:00",
    cancellationPolicy: "Subject to Bayete Collection standard booking terms.",
    featuredImage:
      "/images/accomodation/Batonka/Batonka-Guest-Lodge-Vic-Falls-10.jpg",
    galleryImages: [
      "/images/accomodation/Batonka/Batonka-Guest-Lodge-Vic-Falls-10.jpg",
      "/images/accomodation/Batonka/poolviewRooms/Pool-View-Rooms-Victoria-Falls-4 (1).jpg",
      "/images/accomodation/Batonka/Flame lily wing/batonka_flamelily_01_low-scaled.jpg",
    ],
    operatorName: "Batonka Guest Lodge (The Bayete Collection)",
    sourceUrl: "https://www.batonkaguestlodge.com/",
    verificationStatus: "VERIFIED",
    isFeatured: false,
    sortOrder: 5,
    rooms: [
      {
        slug: "pool-view-room",
        name: "Pool View Room",
        categoryLabel: "Main Lodge",
        description:
          "Bright contemporary colonial rooms opening onto private patios facing the lodge's secluded central swimming pool.",
        bedConfiguration: "King bed (convertible to Twin)",
        maxOccupancy: 2,
        occupancyNote: "2 guests (inter-leading rooms available for families)",
        roomSizeNote: "Bedroom + en-suite + private pool patio",
        amenities: [
          "Private pool-facing patio",
          "Air conditioning & ceiling fan",
          "Floor-to-ceiling mosquito net",
          "43-inch flat-screen satellite TV",
          "Mini-bar fridge & USB sockets",
          "Complimentary Wi-Fi",
        ],
        featuredImage:
          "/images/accomodation/Batonka/poolviewRooms/Pool-View-Rooms-Victoria-Falls-4 (1).jpg",
        galleryImages: [
          "/images/accomodation/Batonka/poolviewRooms/Pool-View-Rooms-Victoria-Falls-4 (1).jpg",
          "/images/accomodation/Batonka/poolviewRooms/A748940Batonka-min-scaled.jpeg",
          "/images/accomodation/Batonka/poolviewRooms/A748965Batonka-min-scaled.jpeg",
          "/images/accomodation/Batonka/poolviewRooms/A749206Batonka-min-scaled.jpeg",
        ],
        priceCents: 21000,
        indicativePriceNote: "From US$210 per night — Boutique B&B guide rate",
        sortOrder: 1,
      },
      {
        slug: "flame-lily-wing-room",
        name: "Flame Lily Wing Room",
        categoryLabel: "Flame Lily Wing",
        description:
          "Tucked into Batonka's tranquil newer wing beside the second pool, featuring serene earth-toned decor and private garden verandas.",
        bedConfiguration: "King or Twin configuration",
        maxOccupancy: 2,
        occupancyNote: "2 adults (quiet wing setting)",
        roomSizeNote: "Spacious room + shaded veranda",
        amenities: [
          "Quiet private wing pool access",
          "Air conditioning & ceiling fan",
          "Universal plugs with USB ports",
          "Digital safe & mini-bar fridge",
          "Tea/coffee station & Wi-Fi",
        ],
        featuredImage:
          "/images/accomodation/Batonka/Flame lily wing/batonka_flamelily_01_low-scaled.jpg",
        galleryImages: [
          "/images/accomodation/Batonka/Flame lily wing/batonka_flamelily_01_low-scaled.jpg",
          "/images/accomodation/Batonka/Flame lily wing/batonka_flamelily_02_low-scaled.jpg",
          "/images/accomodation/Batonka/Flame lily wing/batonka_flamelily_08_low-scaled.jpg",
          "/images/accomodation/Batonka/Flame lily wing/batonka_36_low-scaled.jpg",
        ],
        priceCents: 23500,
        indicativePriceNote: "From US$235 per night — Flame Lily Wing guide rate",
        sortOrder: 2,
      },
    ],
  },
  {
    slug: "pioneers-victoria-falls",
    name: "Pioneers Victoria Falls",
    destinationSlug: "victoria-falls",
    style: "4-Star Boutique & Safari",
    tagline: "Nostalgic explorer character with spacious gardens & dedicated family wings",
    locationLabel: "Victoria Falls Suburbs · ~2.5 km from the Falls",
    starRatingLabel: "4-Star Safari Lodge",
    description:
      "Honouring the golden age of African exploration, Pioneers Victoria Falls features 50 spacious rooms set across lush gardens, two outdoor pools, a tranquil day spa, and four specialized family rooms with kids' twin annex bedrooms.",
    startingPriceCents: 19000,
    priceUnitLabel: "per night",
    priceSourceUrl: "https://outboundholiday.com/",
    priceGuideNote:
      "Guide rate from US$190 per night (Outbound Holidays reference). Varies by King/Deluxe Room vs Family Annex Room.",
    facilities: [
      "Two outdoor swimming pools with poolside loungers",
      "Wraparound dining terrace, bar & indoor explorer's lounge",
      "On-site day spa & curio shop",
      "Dedicated family rooms with children's annex",
      "Complimentary Wi-Fi & laundry service",
    ],
    diningSummary:
      "Warm terrace dining offering fresh seasonal breakfasts, light lunches, and relaxed evening menus.",
    amenities: [
      "2 Swimming Pools",
      "Day Spa",
      "Family Annex Rooms",
      "Wraparound Terrace",
      "Complimentary Wi-Fi",
      "Garden Setting",
    ],
    nearbyAttractions: [
      "Victoria Falls Rainforest (~5 min drive)",
      "Victoria Falls Town Centre (~3 min drive)",
    ],
    checkInOutPolicy: "Check-in from 14:00 · Check-out by 10:00",
    cancellationPolicy: "Confirmed per Pioneers / Bayete Collection booking terms.",
    featuredImage: "/images/accomodation/pioneers/259138.jpg",
    galleryImages: [
      "/images/accomodation/pioneers/259138.jpg",
      "/images/accomodation/pioneers/259144.jpg",
      "/images/accomodation/pioneers/453928.jpg",
    ],
    operatorName: "Pioneers Victoria Falls",
    sourceUrl: "https://pioneersvictoriafalls.com/",
    verificationStatus: "VERIFIED",
    isFeatured: false,
    sortOrder: 6,
    rooms: [
      {
        slug: "king-deluxe-room",
        name: "King / Deluxe Room",
        categoryLabel: "Standard / Deluxe",
        description:
          "High-ceilinged lodge rooms with colonial shutters, double vanities, draped mosquito nets, and private garden-facing patios.",
        bedConfiguration: "King or Twin beds",
        maxOccupancy: 2,
        occupancyNote: "2 adults",
        roomSizeNote: "Bedroom + double-vanity bathroom + patio",
        amenities: [
          "Private garden patio",
          "Double bathroom vanities",
          "Air conditioning & ceiling fan",
          "USB charging ports & digital safe",
          "Tea/coffee station & Wi-Fi",
        ],
        featuredImage: "/images/accomodation/pioneers/King Rooms/259118.jpg",
        galleryImages: [
          "/images/accomodation/pioneers/King Rooms/259118.jpg",
          "/images/accomodation/pioneers/King Rooms/259119.jpg",
          "/images/accomodation/pioneers/King Rooms/259122.jpg",
          "/images/accomodation/pioneers/King Rooms/259127.jpg",
        ],
        priceCents: 19000,
        indicativePriceNote: "From US$190 per night — Lodge B&B guide rate",
        sortOrder: 1,
      },
      {
        slug: "family-annex-room",
        name: "Family Annex Room",
        categoryLabel: "Family Room",
        description:
          "Specially configured family suites pairing a main King bedroom with an attached private children's twin annex room.",
        bedConfiguration: "1 King bed + 2 Twin beds in attached annex",
        maxOccupancy: 4,
        occupancyNote: "Up to 2 adults + 2 children",
        roomSizeNote: "Main bedroom + separate kids' twin annex",
        amenities: [
          "Private children's twin annex",
          "Air conditioning & mosquito nets",
          "Double vanity bathroom",
          "Private patio & Wi-Fi",
          "Tea/coffee facilities",
        ],
        featuredImage: "/images/accomodation/pioneers/Family Rooms/387254.jpg",
        galleryImages: [
          "/images/accomodation/pioneers/Family Rooms/387254.jpg",
          "/images/accomodation/pioneers/Family Rooms/387255.jpg",
          "/images/accomodation/pioneers/Family Rooms/453930.jpg",
        ],
        priceCents: 36000,
        indicativePriceNote: "From US$360 per night — Family annex suite guide rate",
        sortOrder: 2,
      },
    ],
  },
  {
    slug: "elephant-hills-resort",
    name: "Elephant Hills Resort",
    destinationSlug: "victoria-falls",
    style: "4-Star Boutique & Safari",
    tagline: "Sprawling Zambezi bluff resort with Gary Player 18-hole championship golf",
    locationLabel: "Upper Zambezi Bluff · ~4 km upstream from Victoria Falls",
    starRatingLabel: "4-Star Golf & Conference Resort",
    description:
      "Perched on a ridge overlooking the upper Zambezi River, Elephant Hills Resort is Victoria Falls' premier full-service resort—featuring an 18-hole Gary Player championship golf course frequently visited by wild warthog and impala, expansive pools, tennis courts, and conference facilities.",
    startingPriceCents: 19000,
    priceUnitLabel: "per night",
    priceSourceUrl: "https://outboundholiday.com/",
    priceGuideNote:
      "Guide rate from US$190 per night (regional / Outbound Holidays guide benchmark). Seasonal dates & suite tiers confirmed at quotation.",
    facilities: [
      "18-hole Gary Player championship golf course",
      "Large resort swimming pool, squash & tennis courts, gym",
      "Multiple restaurants, riverside terrace & cocktail bars",
      "Conference centre & scheduled shuttle to Victoria Falls",
      "Private balconies across all guest rooms",
    ],
    diningSummary:
      "Kasibi Terrace and Samukele Restaurant offer buffet and à la carte dining with open views across the golf course toward the Zambezi.",
    amenities: [
      "18-Hole Golf Course",
      "Resort Pool",
      "Gym & Tennis",
      "Private Balconies",
      "Conference Facilities",
      "Wi-Fi",
    ],
    nearbyAttractions: [
      "Zambezi River & Sunset Cruise Jetties (~5 min)",
      "Victoria Falls Rainforest (~4 km)",
    ],
    checkInOutPolicy: "Check-in from 14:00 · Check-out by 10:00",
    cancellationPolicy: "Confirmed per African Sun Hotels seasonal terms.",
    featuredImage:
      "/images/accomodation/Elephant Hills/elephant-hills-resort.jpg",
    galleryImages: [
      "/images/accomodation/Elephant Hills/elephant-hills-resort.jpg",
      "/images/accomodation/Elephant Hills/498675708.jpg",
      "/images/accomodation/Elephant Hills/750366536.jpg",
    ],
    operatorName: "African Sun Hotels — Elephant Hills Resort",
    sourceUrl: "https://africansun.com/",
    verificationStatus: "VERIFIED",
    isFeatured: false,
    sortOrder: 7,
    rooms: [
      {
        slug: "standard-room",
        name: "Standard Resort Room (Double / Twin)",
        categoryLabel: "Standard",
        description:
          "Comfortable resort rooms with private balconies overlooking the golf course, Zambezi River, or mist plume.",
        bedConfiguration: "Double or Twin beds",
        maxOccupancy: 2,
        occupancyNote: "2 adults",
        roomSizeNote: "Bedroom + full bath/shower + private balcony",
        amenities: [
          "Private balcony",
          "Air conditioning & heating",
          "Bathtub & separate shower",
          "Minibar fridge & tea/coffee station",
          "Satellite TV & safe",
        ],
        featuredImage:
          "/images/accomodation/Elephant Hills/Starndard Room/Elephant-Hills-room.jpg",
        galleryImages: [
          "/images/accomodation/Elephant Hills/Starndard Room/Elephant-Hills-room.jpg",
          "/images/accomodation/Elephant Hills/Starndard Room/Elephant-Hills-Standard-room-2.jpg",
          "/images/accomodation/Elephant Hills/Starndard Room/Elephant-Hills-Room-view.jpg",
        ],
        priceCents: 19000,
        indicativePriceNote: "From US$190 per night — Standard resort room guide rate",
        sortOrder: 1,
      },
      {
        slug: "executive-suite",
        name: "Executive Suite",
        categoryLabel: "Executive Suite",
        description:
          "Elevated corner suite offering a separate dining/living lounge, work desk, and expansive terrace views over the Zambezi valley.",
        bedConfiguration: "King bed",
        maxOccupancy: 2,
        occupancyNote: "2 adults",
        roomSizeNote: "Separate living room + bedroom + panoramic balcony",
        amenities: [
          "Separate living & dining lounge",
          "Writing desk",
          "Air conditioning & satellite TV",
          "Bathtub, separate shower & robes",
          "Minibar & tea/coffee station",
        ],
        featuredImage:
          "/images/accomodation/Elephant Hills/Executive suite/dsc_0310.jpg",
        galleryImages: [
          "/images/accomodation/Elephant Hills/Executive suite/dsc_0310.jpg",
          "/images/accomodation/Elephant Hills/Executive suite/dsc_0325.jpg",
          "/images/accomodation/Elephant Hills/Executive suite/dsc_0345.jpg",
        ],
        priceCents: 32000,
        indicativePriceNote: "From US$320 per night — Executive suite guide rate",
        sortOrder: 2,
      },
    ],
  },
  {
    slug: "lokuthula-lodges",
    name: "Lokuthula Lodges",
    destinationSlug: "victoria-falls",
    style: "Self-Catering & Family Bush Lodges",
    tagline: "Spacious two- and three-bedroom thatched bush chalets for families & groups",
    locationLabel: "Victoria Falls Safari Estate · ~4 km from the Falls",
    starRatingLabel: "3–4 Star Bush Lodges (Self-Catering or B&B)",
    description:
      "Nestled in tranquil indigenous bushland alongside Victoria Falls Safari Lodge, Lokuthula Lodges feature split-level thatched two- and three-bedroom chalets—ideal for families, small groups, and longer stays wanting extra living space with full access to The Boma and resort pools.",
    startingPriceCents: 18000,
    priceUnitLabel: "per night",
    priceSourceUrl: "https://outboundholiday.com/",
    priceGuideNote:
      "Guide rate from US$180 per night (Outbound Holidays reference). Priced per 2-bedroom or 3-bedroom lodge; B&B or self-catering options available.",
    facilities: [
      "Three-tier swimming pool, poolside bar & children's playground",
      "Direct estate access to The Boma — Dinner & Drum Show",
      "Complimentary shuttle to town & Victoria Falls Rainforest",
      "Full kitchenettes in every chalet + outdoor braai/terrace",
      "Shared access to MaKuwa-Kuwa Restaurant & Safari Spa",
    ],
    diningSummary:
      "Flexible self-catering kitchens, poolside snacks at Lokuthula bar, or easy dining at The Boma and MaKuwa-Kuwa.",
    amenities: [
      "2 & 3-Bedroom Chalets",
      "Full Kitchenette",
      "Family Pool & Playground",
      "Estate Shuttle",
      "On-Site Boma Access",
      "Wi-Fi",
    ],
    nearbyAttractions: [
      "The Boma — Dinner & Drum Show (walking distance)",
      "Zambezi National Park edge (wildlife visits estate grounds)",
      "Victoria Falls Rainforest (~4 km)",
    ],
    checkInOutPolicy: "Check-in from 14:00 · Check-out by 10:00",
    cancellationPolicy: "Confirmed per Victoria Falls Safari Collection policy.",
    featuredImage: "/images/accomodation/lokuthula/luthulla lodge.jpg",
    galleryImages: [
      "/images/accomodation/lokuthula/luthulla lodge.jpg",
      "/images/accomodation/lokuthula/lokuthula-lodges-lounge.jpg",
      "/images/accomodation/lokuthula/307808.jpg",
      "/images/accomodation/lokuthula/307830.jpg",
    ],
    operatorName: "Victoria Falls Safari Collection (Lokuthula Lodges)",
    sourceUrl: "https://victoria-falls-safari-collection.com/",
    verificationStatus: "VERIFIED",
    isFeatured: false,
    sortOrder: 8,
    rooms: [
      {
        slug: "two-bedroom-bush-lodge",
        name: "Two-Bedroom Split-Level Bush Lodge",
        categoryLabel: "2-Bedroom Lodge",
        description:
          "Double-storey thatched lodge with a ground-floor lounge, equipped kitchen, veranda, en-suite twin bedroom, and upstairs mezzanine double bedroom.",
        bedConfiguration: "1 Double bed + 2 Twin beds (plus lounge sleeper option)",
        maxOccupancy: 4,
        occupancyNote: "4 guests comfortably (up to 5 with child sleeper)",
        roomSizeNote: "Two bedrooms + kitchen + lounge + veranda",
        amenities: [
          "Fully equipped self-catering kitchen",
          "Private veranda with bush views",
          "Air conditioning & ceiling fans",
          "Mosquito nets",
          "Daily housekeeping & Wi-Fi",
        ],
        featuredImage:
          "/images/accomodation/lokuthula/double-bed-with-mosqiuto-net-at-lokuthula-lodges.webp",
        galleryImages: [
          "/images/accomodation/lokuthula/double-bed-with-mosqiuto-net-at-lokuthula-lodges.webp",
          "/images/accomodation/lokuthula/lokuthula-lodges-lounge.jpg",
          "/images/accomodation/lokuthula/bathroom-and-stairway-next-to-bedroom-at-lokuthula-lodges.jpg",
        ],
        priceCents: 18000,
        indicativePriceNote: "From US$180 per night — 2-bedroom bush lodge guide rate",
        sortOrder: 1,
      },
    ],
  },
  {
    slug: "cresta-sprayview-hotel",
    name: "Cresta Sprayview Hotel",
    destinationSlug: "victoria-falls",
    style: "3-Star Comfort",
    tagline: "8 acres of quiet gardens just 1.4 km from the Victoria Falls Rainforest",
    locationLabel: "Corner Reynard Road & Livingstone Way · ~1.4 km from Falls",
    starRatingLabel: "3-Star Garden Hotel",
    description:
      "Set across eight acres of landscaped gardens just 1.4 kilometres from the Victoria Falls Rainforest gate, Cresta Sprayview pairs relaxed motel-style convenience with spacious garden rooms, a large outdoor pool, and friendly Zimbabwean hospitality.",
    startingPriceCents: 14500,
    priceUnitLabel: "per night",
    priceSourceUrl: "https://outboundholiday.com/",
    priceGuideNote:
      "Guide rate from US$145 per night (mid-range USD B&B benchmark). Confirmed per travel dates and room type.",
    facilities: [
      "Large outdoor swimming pool & sun loungers",
      "Main dining restaurant & outdoor terrace bar",
      "8 acres of family-friendly gardens",
      "Complimentary Wi-Fi & secure parking",
      "1.4 km from Victoria Falls Rainforest entrance",
    ],
    diningSummary:
      "Full hot breakfast buffet, relaxed terrace lunches, and evening grill menus.",
    amenities: [
      "1.4 km to Falls",
      "Large Pool",
      "8-Acre Gardens",
      "Air Conditioning",
      "Complimentary Wi-Fi",
      "Family Friendly",
    ],
    nearbyAttractions: [
      "Victoria Falls Rainforest (~1.4 km / ~15 min walk)",
      "Victoria Falls Town Centre (~800 m)",
    ],
    checkInOutPolicy: "Check-in from 14:00 · Check-out by 10:00",
    cancellationPolicy: "Confirmed per Cresta Hotels seasonal booking terms.",
    featuredImage: "/images/accomodation/Cresta/cresta-sprayview-breakfast.jpg",
    galleryImages: [
      "/images/accomodation/Cresta/cresta-sprayview-breakfast.jpg",
      "/images/accomodation/Cresta/116768069.jpg",
      "/images/accomodation/Cresta/48015182.jpg",
      "/images/accomodation/Cresta/48015213.jpg",
    ],
    operatorName: "Cresta Hotels (Cresta Sprayview)",
    sourceUrl: "https://www.crestahotels.com/",
    verificationStatus: "VERIFIED",
    isFeatured: false,
    sortOrder: 9,
    rooms: [
      {
        slug: "standard-double-room",
        name: "Standard Double Room",
        categoryLabel: "Double",
        description:
          "Modernized ground- or garden-level rooms with crisp bedding, en-suite shower bathrooms, work desk, and individual air conditioning.",
        bedConfiguration: "Double / Queen bed",
        maxOccupancy: 2,
        occupancyNote: "2 adults",
        roomSizeNote: "Standard garden hotel room",
        amenities: [
          "Individually controlled air conditioning",
          "Free Wi-Fi",
          "Satellite TV & digital safe",
          "Tea/coffee facilities",
          "Universal plug sockets",
        ],
        featuredImage:
          "/images/accomodation/Cresta/Starndadrd Double/Cresta_A742254_HDR_1_7d59da9d54.png",
        galleryImages: [
          "/images/accomodation/Cresta/Starndadrd Double/Cresta_A742254_HDR_1_7d59da9d54.png",
          "/images/accomodation/Cresta/Starndadrd Double/Cresta_A742259_HDR_82e07dfd4a.png",
          "/images/accomodation/Cresta/Starndadrd Double/Cresta_A742274_HDR_2d0ea38c14.png",
        ],
        priceCents: 14500,
        indicativePriceNote: "From US$145 per night — Standard Double B&B guide rate",
        sortOrder: 1,
      },
      {
        slug: "standard-twin-room",
        name: "Standard Twin Room",
        categoryLabel: "Twin",
        description:
          "Practical twin-bedded garden rooms tailored for friends, tour groups, or families booking adjoining rooms.",
        bedConfiguration: "Two single / three-quarter beds",
        maxOccupancy: 2,
        occupancyNote: "2 guests",
        roomSizeNote: "Twin room + en-suite bathroom",
        amenities: [
          "Air conditioning",
          "Free Wi-Fi & satellite TV",
          "Safety deposit box",
          "Tea & coffee station",
        ],
        featuredImage:
          "/images/accomodation/Cresta/Starndard Twin Room/Cresta_VF_A745702_HDR_1_ad2764a120_converted.png",
        galleryImages: [
          "/images/accomodation/Cresta/Starndard Twin Room/Cresta_VF_A745702_HDR_1_ad2764a120_converted.png",
          "/images/accomodation/Cresta/Starndard Twin Room/Cresta_VF_A745707_HDR_1683a42f47_converted.png",
          "/images/accomodation/Cresta/Starndard Twin Room/Cresta_VF_A745712_HDR_6958f82e87_converted.png",
        ],
        priceCents: 14500,
        indicativePriceNote: "From US$145 per night — Standard Twin B&B guide rate",
        sortOrder: 2,
      },
    ],
  },
  {
    slug: "victoria-falls-rainbow-hotel",
    name: "Victoria Falls Rainbow Hotel",
    destinationSlug: "victoria-falls",
    style: "3-Star Comfort",
    tagline: "Moorish-inspired town-centre hotel with panoramic rooftop waterfall-mist views",
    locationLabel: "Corner Park Way & Selous Ave · ~1.8 km from Victoria Falls",
    starRatingLabel: "3-Star Town Hotel",
    description:
      "Recognisable for its Moorish arches, central courtyard pool, and panoramic Panorama Roof terrace looking out toward the rising mist of Victoria Falls, Rainbow Hotel places guests within easy walking distance of restaurants and craft markets.",
    startingPriceCents: 22000,
    priceUnitLabel: "per person sharing / night",
    priceSourceUrl: "https://outboundholiday.com/",
    priceGuideNote:
      "Guide rate from US$220 per person sharing per night (Outbound Holidays reference). Confirmed per travel dates and room wing.",
    facilities: [
      "Central courtyard swimming pool & swim-up/poolside bar",
      "Panorama rooftop terrace with views toward Falls mist",
      "Simujinga Restaurant & cocktail lounge",
      "Complimentary high-speed Wi-Fi",
      "Walking distance to town centre & tour pick-up points",
    ],
    diningSummary:
      "Simujinga Restaurant serves daily buffet breakfasts and local/international dinners; rooftop sundowners on Panorama Deck.",
    amenities: [
      "Rooftop Mist Views",
      "Courtyard Pool",
      "Town-Centre Walkable",
      "Enclosed Balconies",
      "Wi-Fi",
      "Air Conditioning",
    ],
    nearbyAttractions: [
      "Victoria Falls Town Centre (~5 min walk)",
      "Victoria Falls Rainforest (~2 km)",
    ],
    checkInOutPolicy: "Check-in from 14:00 · Check-out by 10:00",
    cancellationPolicy: "Confirmed per Rainbow Tourism Group (RTG) terms.",
    featuredImage:
      "/images/accomodation/RainbowHotel/starndard Double/724443876.jpg",
    galleryImages: [
      "/images/accomodation/RainbowHotel/starndard Double/724443876.jpg",
      "/images/accomodation/RainbowHotel/starndard Double/Vic-Falls-Rainbow-Hotel-Room-copy.webp",
      "/images/accomodation/RainbowHotel/starndard Double/leonardo-6626441-2746717-773161.jpg",
    ],
    operatorName: "Rainbow Tourism Group (Victoria Falls Rainbow Hotel)",
    sourceUrl: "https://rtgafrica.com/",
    verificationStatus: "VERIFIED",
    isFeatured: false,
    sortOrder: 10,
    rooms: [
      {
        slug: "standard-double",
        name: "Standard Double Room",
        categoryLabel: "Double",
        description:
          "Air-conditioned rooms with enclosed balconies, mosquito nets, in-room safes, and en-suite bathrooms.",
        bedConfiguration: "Double bed",
        maxOccupancy: 2,
        occupancyNote: "2 adults",
        roomSizeNote: "Standard hotel room + enclosed balcony",
        amenities: [
          "Air conditioning & satellite TV",
          "Mosquito nets",
          "Enclosed private balcony",
          "Tea/coffee station & safe",
          "Complimentary Wi-Fi",
        ],
        featuredImage:
          "/images/accomodation/RainbowHotel/starndard Double/Vic-Falls-Rainbow-Hotel-Room-copy.webp",
        galleryImages: [
          "/images/accomodation/RainbowHotel/starndard Double/Vic-Falls-Rainbow-Hotel-Room-copy.webp",
          "/images/accomodation/RainbowHotel/starndard Double/724443876.jpg",
        ],
        priceCents: 22000,
        indicativePriceNote: "From US$220 per person sharing / night — Standard Double guide rate",
        sortOrder: 1,
      },
      {
        slug: "atunya-wing-twin",
        name: "Atunya Wing Twin Room",
        categoryLabel: "Atunya Wing",
        description:
          "Refurbished twin rooms in the Atunya Wing offering crisp modern finishes and easy pool/courtyard access.",
        bedConfiguration: "Twin beds",
        maxOccupancy: 2,
        occupancyNote: "2 guests",
        roomSizeNote: "Refurbished twin wing room",
        amenities: [
          "Air conditioning",
          "Twin bedding with mosquito protection",
          "Tea/coffee facilities",
          "En-suite bathroom & hairdryer",
          "Complimentary Wi-Fi",
        ],
        featuredImage:
          "/images/accomodation/RainbowHotel/Starndard Twin/compressed/Vic_Falls_Rainbow_Hotel_-_Atunya_Twin_copy_compressed.png",
        galleryImages: [
          "/images/accomodation/RainbowHotel/Starndard Twin/compressed/Vic_Falls_Rainbow_Hotel_-_Atunya_Twin_copy_compressed.png",
          "/images/accomodation/RainbowHotel/Starndard Twin/compressed/Vic_Falls_Rainbow_Hotel_-_Twin_Room_-_Atunya_Wing_compressed.png",
        ],
        priceCents: 24000,
        indicativePriceNote: "From US$240 per person sharing / night — Atunya Wing guide rate",
        sortOrder: 2,
      },
    ],
  },
  {
    slug: "shearwater-explorers-village",
    name: "Shearwater Explorers Village",
    destinationSlug: "victoria-falls",
    style: "3-Star Adventure Lodge & Camp",
    tagline: "Vibrant adventure base just 400m from Victoria Falls town & Rainforest",
    locationLabel: "Adam Stander Drive · ~400m from Victoria Falls entrance",
    starRatingLabel: "3-Star Adventure Lodge",
    description:
      "Located just 400 metres from Victoria Falls town and steps from the Rainforest path, Shearwater Explorers Village blends stylish timber-and-canvas lodge hospitality, a lively pool deck, and on-site adventure booking convenience.",
    startingPriceCents: 11000,
    priceUnitLabel: "per person sharing / night",
    priceSourceUrl: "https://outboundholiday.com/",
    priceGuideNote:
      "Guide rate from US$110 per person sharing per night (Outbound Holidays reference). Standard & Deluxe Chalet options confirmed on request.",
    facilities: [
      "Central swimming pool & vibrant outdoor bar/dining pavilion",
      "400m walk toward town & short walk to Victoria Falls Rainforest",
      "On-site Shearwater Explorers activities coordination",
      "Complimentary Wi-Fi & 24-hour reception security",
    ],
    diningSummary:
      "All-day open-air pavilion serving hearty safari breakfasts, pizzas, grills, and sundowners around the firepit.",
    amenities: [
      "400m to Falls Entrance",
      "Pool & Firepit Bar",
      "USB Charging Points",
      "Air Conditioning",
      "Free Wi-Fi",
      "Private Patios (Deluxe)",
    ],
    nearbyAttractions: [
      "Victoria Falls Rainforest (~10 min walk)",
      "Victoria Falls Bridge & Town (~5 min walk)",
    ],
    checkInOutPolicy: "Check-in from 14:00 · Check-out by 10:00",
    cancellationPolicy: "Confirmed per Shearwater Explorers Village terms.",
    featuredImage:
      "/images/accomodation/Sharewater Village/Explorers_Village_Camp_Main_Lounge-1024x768.webp",
    galleryImages: [
      "/images/accomodation/Sharewater Village/Explorers_Village_Camp_Main_Lounge-1024x768.webp",
      "/images/accomodation/Sharewater Village/Dinning-area-7-scaled-1.jpg",
      "/images/accomodation/Sharewater Village/815018564.jpg",
      "/images/accomodation/Sharewater Village/picture-victoria-falls-shearwater-s-explorers-village-27.jpg",
    ],
    operatorName: "Shearwater Explorers Village",
    sourceUrl: "https://www.shearwatervictoriafalls.com/",
    verificationStatus: "VERIFIED",
    isFeatured: true,
    sortOrder: 11,
    rooms: [
      {
        slug: "standard-chalet",
        name: "Standard Chalet (Double / Twin)",
        categoryLabel: "Standard Chalet",
        description:
          "Clean, smartly designed lodge chalets with tiled wet-room bathrooms, mosquito nets, air conditioning, and USB points.",
        bedConfiguration: "Double or Twin beds",
        maxOccupancy: 2,
        occupancyNote: "2 guests",
        roomSizeNote: "Compact modern chalet + wet room",
        amenities: [
          "Air conditioning",
          "Mosquito nets",
          "USB charging points & room safe",
          "Tea/coffee facilities & hairdryer",
          "Free Wi-Fi",
        ],
        featuredImage:
          "/images/accomodation/Sharewater Village/starndard Charlet/standard_dble_rm21.png",
        galleryImages: [
          "/images/accomodation/Sharewater Village/starndard Charlet/standard_dble_rm21.png",
          "/images/accomodation/Sharewater Village/starndard Charlet/standard_twin_rm31.png",
          "/images/accomodation/Sharewater Village/starndard Charlet/std_twin_room1.png",
        ],
        priceCents: 11000,
        indicativePriceNote: "From US$110 per person sharing / night — Standard Chalet guide rate",
        sortOrder: 1,
      },
      {
        slug: "deluxe-chalet",
        name: "Deluxe Chalet",
        categoryLabel: "Deluxe Chalet",
        description:
          "Expanded chalets featuring king or twin beds, private outdoor garden patios, upgraded bath finishes, and serene garden views.",
        bedConfiguration: "King or Twin beds",
        maxOccupancy: 2,
        occupancyNote: "2 guests",
        roomSizeNote: "Larger chalet + private outdoor patio",
        amenities: [
          "Private garden patio",
          "Air conditioning & mosquito nets",
          "Tiled en-suite wet room",
          "USB charging points & safe",
          "Tea/coffee station & free Wi-Fi",
        ],
        featuredImage:
          "/images/accomodation/Sharewater Village/Deluxe Sharlet/del_dble_rm11.png",
        galleryImages: [
          "/images/accomodation/Sharewater Village/Deluxe Sharlet/del_dble_rm11.png",
          "/images/accomodation/Sharewater Village/Deluxe Sharlet/del_twin_rm11.png",
          "/images/accomodation/Sharewater Village/Deluxe Sharlet/del_dbl_bathroom_11.png",
          "/images/accomodation/Sharewater Village/Deluxe Sharlet/chalet_entrance1.png",
        ],
        priceCents: 15500,
        indicativePriceNote: "From US$155 per person sharing / night — Deluxe Chalet guide rate",
        sortOrder: 2,
      },
    ],
  },
  {
    slug: "n1-hotel-campsite",
    name: "N1 Hotel & Campsite Victoria Falls",
    destinationSlug: "victoria-falls",
    style: "Budget & Value Stay",
    tagline: "Practical, central value accommodation steps from Victoria Falls town",
    locationLabel: "266 Adam Stander Drive · Central Victoria Falls",
    starRatingLabel: "2-Star Budget Hotel & Camp",
    description:
      "Ideally positioned in central Victoria Falls within walking distance of shops, restaurants, and the Rainforest approach, N1 Hotel & Campsite offers straightforward, clean, air-conditioned rooms and shaded pools for value-focused travellers and overland groups.",
    startingPriceCents: 22000,
    priceUnitLabel: "per person sharing / night",
    priceSourceUrl: "https://outboundholiday.com/",
    priceGuideNote:
      "Guide rate from US$220 per person sharing per night (Outbound Holidays hotel guide reference; dorm & campsite pitches quoted separately).",
    facilities: [
      "Outdoor courtyard swimming pool",
      "On-site café & dining courtyard",
      "24-hour reception & secure parking",
      "Walkable town-centre location",
      "Complimentary Wi-Fi in main areas & rooms",
    ],
    diningSummary:
      "Light breakfasts and casual meals available on-site, with numerous Victoria Falls restaurants within a 5-minute walk.",
    amenities: [
      "Central Location",
      "Swimming Pool",
      "Air Conditioning",
      "24-Hour Front Desk",
      "Free Wi-Fi",
      "Budget Friendly",
    ],
    nearbyAttractions: [
      "Victoria Falls Town Centre (~2 min walk)",
      "Victoria Falls Rainforest (~15 min walk)",
    ],
    checkInOutPolicy: "Check-in from 14:00 · Check-out by 10:00",
    cancellationPolicy: "Confirmed per N1 Hotel booking policy.",
    featuredImage:
      "/images/accomodation/N1/the-n1-hotel-and-campsite-banner.webp",
    galleryImages: [
      "/images/accomodation/N1/the-n1-hotel-and-campsite-banner.webp",
      "/images/accomodation/N1/521614523.jpg",
    ],
    operatorName: "N1 Hotel & Campsite Victoria Falls",
    sourceUrl: "https://n1hotel.co.zw/",
    verificationStatus: "NEEDS_OPERATOR_CONFIRMATION",
    isFeatured: false,
    sortOrder: 12,
    rooms: [
      {
        slug: "standard-double-room",
        name: "Standard Double Room",
        categoryLabel: "Standard",
        description:
          "Clean, functional air-conditioned rooms with private en-suite shower, flat-screen TV, and easy pool courtyard access.",
        bedConfiguration: "Double bed",
        maxOccupancy: 2,
        occupancyNote: "2 guests",
        roomSizeNote: "Compact hotel room",
        amenities: [
          "Air conditioning",
          "En-suite shower",
          "Satellite TV",
          "Complimentary Wi-Fi",
        ],
        featuredImage:
          "/images/accomodation/N1/Starndard Double Room/e36a5f99.webp",
        galleryImages: [
          "/images/accomodation/N1/Starndard Double Room/e36a5f99.webp",
          "/images/accomodation/N1/Starndard Double Room/071932d8.png",
          "/images/accomodation/N1/Starndard Double Room/0a2a73fd.png",
        ],
        priceCents: 22000,
        indicativePriceNote: "From US$220 per person sharing / night — Standard Double guide rate",
        sortOrder: 1,
      },
      {
        slug: "deluxe-double-room",
        name: "Deluxe Double Room",
        categoryLabel: "Deluxe",
        description:
          "Upgraded air-conditioned rooms with refreshed decor, tea/coffee facilities, and spacious layout.",
        bedConfiguration: "Double / Queen bed",
        maxOccupancy: 2,
        occupancyNote: "2 guests",
        roomSizeNote: "Upgraded room + en-suite bathroom",
        amenities: [
          "Air conditioning",
          "Tea/coffee facilities",
          "En-suite bathroom",
          "Flat-screen TV & Wi-Fi",
        ],
        featuredImage:
          "/images/accomodation/N1/Deluxe Double Room/8bfb0049.webp",
        galleryImages: [
          "/images/accomodation/N1/Deluxe Double Room/8bfb0049.webp",
          "/images/accomodation/N1/Deluxe Double Room/0b4428dd.png",
          "/images/accomodation/N1/Deluxe Double Room/4a5cece8.png",
        ],
        priceCents: 26000,
        indicativePriceNote: "From US$260 per person sharing / night — Deluxe Double guide rate",
        sortOrder: 2,
      },
    ],
  },
];
