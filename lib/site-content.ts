import { z } from "zod";
import { BRAND } from "@/lib/brand";

export type CmsMotivationItem = {
  key: string;
  title: string;
  description: string;
  href: string;
};

export type CmsPillarItem = {
  category: "AIR" | "LAND" | "WATER";
  title: string;
  copy: string;
  cta: string;
  image: string;
  href: string;
};

export type CmsWhyUsItem = {
  title: string;
  body: string;
};

export type CmsDayChapter = {
  time: string;
  label: string;
  title: string;
  copy: string;
  image: string;
  alt: string;
};

export type CmsFaqItem = {
  title: string;
  body: string;
};

export type CmsPageHeroContent = {
  eyebrow: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  ctaLabel?: string;
};

export type CmsNavItem = {
  href: string;
  label: string;
  showDesktop: boolean;
  showMobile: boolean;
};

export type CmsDesignTokens = {
  brandOrange: string;
  brandOrangeVibrant: string;
  brandObsidian: string;
  brandIvory: string;
  brandCanvas: string;
  heroTitleScale: number;
  headingScale: number;
  bodyScale: number;
  eyebrowScale: number;
  buttonScale: number;
  captionScale: number;
};

export type CmsHomeVisibility = {
  hero: boolean;
  motivations: boolean;
  pillars: boolean;
  featuredExperiences: boolean;
  journeys: boolean;
  destinations: boolean;
  accommodations: boolean;
  gallery: boolean;
  whyUs: boolean;
  dayInTheWild: boolean;
  specialists: boolean;
  reviews: boolean;
  faqs: boolean;
  finalCta: boolean;
};

export type SiteFrontendContent = {
  brand: {
    displayName: string;
    registeredTradingName: string;
    motto: string;
    location: string;
    email: string;
    phones: string[];
    whatsappNumberE164: string;
    supportHours: string;
    headerSpecialistLabel: string;
    headerCtaLabel: string;
    footerDescription: string;
    footerPaymentTitle: string;
    footerPaymentCopy: string;
    footerCopyrightLine: string;
    footerRegionsLine: string;
  };
  home: {
    hero: {
      eyebrow: string;
      title: string;
      description: string;
      primaryCtaLabel: string;
      secondaryCtaLabel: string;
      image: string;
      imageAlt: string;
    };
    motivations: {
      eyebrow: string;
      title: string;
      description: string;
      items: CmsMotivationItem[];
    };
    pillars: {
      eyebrow: string;
      title: string;
      description: string;
      items: CmsPillarItem[];
    };
    featuredExperiences: {
      eyebrow: string;
      title: string;
      description: string;
      ctaLabel: string;
    };
    journeys: {
      eyebrow: string;
      title: string;
      description: string;
      ctaLabel: string;
    };
    destinations: {
      eyebrow: string;
      title: string;
      description: string;
      ctaLabel: string;
    };
    accommodations: {
      eyebrow: string;
      title: string;
      description: string;
      ctaLabel: string;
    };
    gallery: {
      eyebrow: string;
      title: string;
      description: string;
      ctaLabel: string;
    };
    whyUs: {
      eyebrow: string;
      title: string;
      description: string;
      items: CmsWhyUsItem[];
    };
    dayInTheWild: {
      eyebrow: string;
      title: string;
      description: string;
      chapters: CmsDayChapter[];
    };
    specialists: {
      eyebrow: string;
      title: string;
      description: string;
      ctaLabel: string;
    };
    reviews: {
      eyebrow: string;
      title: string;
      description: string;
    };
    faqs: {
      eyebrow: string;
      title: string;
      description: string;
      items: CmsFaqItem[];
    };
    finalCta: {
      eyebrow: string;
      title: string;
      description: string;
      primaryCtaLabel: string;
      secondaryCtaLabel: string;
    };
  };
  pages: {
    about: {
      hero: CmsPageHeroContent;
      heading: string;
      paragraph1: string;
      paragraph2: string;
      calloutTitle: string;
      calloutBody: string;
      sideImage: string;
      sideImageAlt: string;
      primaryCtaLabel: string;
      secondaryCtaLabel: string;
    };
    contact: {
      hero: CmsPageHeroContent;
      whatsappButtonLabel: string;
    };
    experiences: CmsPageHeroContent;
    accommodations: CmsPageHeroContent;
    destinations: CmsPageHeroContent;
    safaris: CmsPageHeroContent;
    gallery: CmsPageHeroContent;
    journal: CmsPageHeroContent;
    ourGuides: CmsPageHeroContent;
    responsibleTravel: CmsPageHeroContent;
    compass: CmsPageHeroContent;
    planMySafari: CmsPageHeroContent;
  };
  design: CmsDesignTokens;
  header: {
    showAnnouncementBar: boolean;
    announcementText: string;
    announcementHref: string;
    searchPlaceholder: string;
    navItems: CmsNavItem[];
  };
  footer: {
    instagramUrl: string;
    facebookUrl: string;
  };
  homeVisibility: CmsHomeVisibility;
};

export const DEFAULT_SITE_FRONTEND_CONTENT: SiteFrontendContent = {
  brand: {
    displayName: BRAND.displayName,
    registeredTradingName: BRAND.registeredTradingName,
    motto: BRAND.motto,
    location: BRAND.location,
    email: BRAND.email,
    phones: [...BRAND.phones],
    whatsappNumberE164: BRAND.whatsappNumberE164,
    supportHours: BRAND.supportHours,
    headerSpecialistLabel: "Victoria Falls Travel Specialists",
    headerCtaLabel: "Plan Safari",
    footerDescription:
      "Roam Free. Discover Africa. Thoughtfully arranged accommodation, Air, Land & Water experiences across Victoria Falls, Zambezi National Park, and Chobe.",
    footerPaymentTitle: "Payment Options",
    footerPaymentCopy:
      "Pay securely by card, mobile money or USD bank transfer through our payment portal once your booking is confirmed.",
    footerCopyrightLine: `© 2026 ${BRAND.registeredTradingName} · Victoria Falls, Zimbabwe.`,
    footerRegionsLine: "Victoria Falls · Zambezi National Park · Chobe National Park",
  },
  home: {
    hero: {
      eyebrow: "Victoria Falls · Zambezi · Chobe",
      title: "Go where the wild calls.",
      description:
        "Discover Africa your way. From breathtaking wildlife encounters and thrilling adventures to handpicked accommodation and tailor-made holidays, we bring your African journey to life.",
      primaryCtaLabel: "Plan Your African Journey",
      secondaryCtaLabel: "Explore Experiences",
      image: "/images/Experiences/Guided Tour of the Falls_/Tour-of-the-falls-7-scaled.jpg",
      imageAlt:
        "Panoramic view of Victoria Falls cascading through lush emerald rainforest mist under a clear African sky",
    },
    motivations: {
      eyebrow: "Travel Your Way",
      title: "What Does Your African Adventure Look Like?",
      description:
        "Every traveller has a different story. Whether you seek adventure, wildlife, romance or meaningful moments with loved ones, discover experiences that speak to you.",
      items: [
        {
          key: "wildlife",
          title: "Wildlife & Nature",
          description:
            "Discover Africa's remarkable wildlife, from elephants along the Zambezi to unforgettable encounters in Chobe National Park.",
          href: "/experiences?motivation=wildlife",
        },
        {
          key: "adventure",
          title: "Adventure & Adrenaline",
          description:
            "Push your limits with thrilling adventures, from white-water rafting to soaring above the Batoka Gorge.",
          href: "/experiences?motivation=adventure",
        },
        {
          key: "romance",
          title: "Romance & Escape",
          description:
            "Reconnect with someone special through beautiful sunsets, intimate river cruises and unforgettable moments together.",
          href: "/experiences?motivation=romance",
        },
        {
          key: "family",
          title: "Family Memories",
          description:
            "Share the wonder of Africa with your loved ones through exciting adventures and experiences for different ages.",
          href: "/experiences?motivation=family",
        },
        {
          key: "culture",
          title: "Culture & Discovery",
          description:
            "Discover Zimbabwe's rich heritage, traditions, stories and warm hospitality.",
          href: "/experiences?motivation=culture",
        },
        {
          key: "luxury",
          title: "Luxury & Relaxation",
          description:
            "Slow down and indulge in exceptional experiences, beautiful surroundings and moments of tranquillity.",
          href: "/experiences?motivation=luxury",
        },
      ],
    },
    pillars: {
      eyebrow: "Three Ways to Discover Africa",
      title: "Air, Land & Water",
      description:
        "Experience Africa from extraordinary perspectives. Take to the skies, venture into the wilderness or discover the beauty of the Zambezi River.",
      items: [
        {
          category: "AIR",
          title: "Africa from Above",
          copy: "Discover breathtaking aerial views of Victoria Falls, the winding Zambezi and the dramatic Batoka Gorge.",
          cta: "Explore Air Experiences",
          image: "/images/air-helicopter-falls.jpg",
          href: "/experiences?category=AIR",
        },
        {
          category: "LAND",
          title: "Into the Wild",
          copy: "Venture into Africa's wilderness through wildlife safaris, guided tours, cultural encounters and thrilling adventures.",
          cta: "Explore Land Experiences",
          image: "/images/land-zambezi-wildlife.jpg",
          href: "/experiences?category=LAND",
        },
        {
          category: "WATER",
          title: "Follow the River",
          copy: "From peaceful sunset cruises to exhilarating rapids, discover the many wonders of the mighty Zambezi.",
          cta: "Explore Water Experiences",
          image: "/images/water-zambezi-sunset.jpg",
          href: "/experiences?category=WATER",
        },
      ],
    },
    featuredExperiences: {
      eyebrow: "Extraordinary Experiences",
      title: "Unforgettable Moments Await",
      description:
        "From flying above one of the world's greatest natural wonders to exploring Africa's remarkable wildlife, discover some of our favourite experiences in Victoria Falls and beyond.",
      ctaLabel: "Explore All Experiences",
    },
    journeys: {
      eyebrow: "Journeys Designed Around You",
      title: "Signature Safari Journeys",
      description:
        "Discover thoughtfully planned African journeys that bring together remarkable destinations, memorable experiences and your preferred accommodation. Every itinerary can be personalised to suit your interests, travel dates and budget.",
      ctaLabel: "Explore Safari Journeys",
    },
    destinations: {
      eyebrow: "Discover Somewhere Extraordinary",
      title: "Explore Our Destinations",
      description:
        "From the thundering waters of Victoria Falls to the wildlife-rich landscapes of Chobe, discover extraordinary destinations filled with adventure, natural beauty and unforgettable encounters.",
      ctaLabel: "View Destination Guides",
    },
    accommodations: {
      eyebrow: "Stay Somewhere Special",
      title: "Handpicked Hotels & Safari Lodges",
      description:
        "Find the perfect place to unwind after a day of discovery. From iconic luxury hotels and peaceful riverside retreats to welcoming guest lodges and family-friendly accommodation, we'll help you find a stay that suits your journey.",
      ctaLabel: "Explore Accommodation",
    },
    gallery: {
      eyebrow: "Africa Through Our Lens",
      title: "Moments Worth Remembering",
      description:
        "Take a glimpse into the landscapes, wildlife, videos and extraordinary moments that make this corner of Africa so special.",
      ctaLabel: "Explore Our Gallery",
    },
    whyUs: {
      eyebrow: "Why Roam With Us",
      title: "Local Knowledge. Personal Service. Extraordinary Journeys.",
      description:
        "Based in Victoria Falls, we bring local knowledge and a personal touch to every journey. From your first enquiry to your final farewell, we're here to make your African adventure seamless and memorable.",
      items: [
        {
          title: "Local Expertise",
          body: "Discover Africa with people who know it first-hand. Our local knowledge helps you make the most of every moment.",
        },
        {
          title: "Personalised Travel Planning",
          body: "No two travellers are the same. We tailor your journey around your interests, preferences and budget.",
        },
        {
          title: "Transparent Pricing",
          body: "Enjoy clear quotations and straightforward booking arrangements, with no unexpected surprises.",
        },
        {
          title: "Dedicated Travel Support",
          body: "From planning your holiday to exploring Africa, our team is here to assist you throughout your journey.",
        },
      ],
    },
    dayInTheWild: {
      eyebrow: "Imagine Yourself Here",
      title: "A Day in the Wild",
      description:
        "Wake to the sounds of nature, explore remarkable landscapes and end your day beneath a golden African sky. Imagine what your journey could look like.",
      chapters: [
        {
          time: "06:00",
          label: "Dawn",
          title: "Awaken to Africa",
          copy: "Begin your morning with freshly brewed coffee, the gentle sounds of birdsong and the beauty of an African sunrise.",
          image: "/images/day-sunrise-coffee.jpg",
          alt: "Sunlit riverfront safari lodge veranda framed by Zambezi trees in the morning",
        },
        {
          time: "07:00",
          label: "Exploration",
          title: "Into the Wilderness",
          copy: "Head out on safari, discover remarkable wildlife or take to the skies for breathtaking views of Victoria Falls.",
          image: "/images/day-game-drive.jpg",
          alt: "Open-sided 4x4 safari vehicle observing a young elephant drinking at a bush waterhole",
        },
        {
          time: "13:00",
          label: "Midday",
          title: "A Moment to Unwind",
          copy: "Enjoy a leisurely lunch, relax beside the pool or simply take in the peaceful surroundings of your accommodation.",
          image: "/images/day-lodge-stillness.jpg",
          alt: "Shaded thatched safari lodge balcony overlooking a tranquil wildlife waterhole at sunset",
        },
        {
          time: "17:00",
          label: "Sundowners",
          title: "The Magic of Golden Hour",
          copy: "Watch the sun disappear over the Zambezi as you enjoy a refreshing drink and reflect on another unforgettable day in Africa.",
          image: "/images/day-golden-hour.jpg",
          alt: "Couple enjoying a candlelit Zambezi sunset river cruise at golden hour",
        },
      ],
    },
    specialists: {
      eyebrow: "The People Behind Your Journey",
      title: "Meet Your Local Travel Specialists",
      description:
        "Behind every memorable journey is a team that understands the destination. Our Victoria Falls-based travel specialists are passionate about helping you discover Africa through authentic experiences and personalised travel arrangements.",
      ctaLabel: "Get to Know Us",
    },
    reviews: {
      eyebrow: "Traveller Experiences",
      title: "Stories From Those Who Roam",
      description:
        "Every journey leaves a story worth sharing. Discover what travellers have to say about their African adventures with us.",
    },
    faqs: {
      eyebrow: "Travel With Confidence",
      title: "Good to Know Before You Go",
      description:
        "Planning an African adventure should be exciting, not complicated. Here are answers to some frequently asked questions about travelling with us.",
      items: [
        {
          title: "How do I plan my holiday?",
          body: "Explore our destinations, accommodation and experiences, or contact our team directly. We'll help you create a personalised itinerary based on your travel preferences.",
        },
        {
          title: "Can you arrange my accommodation?",
          body: "Yes. We can help you find suitable hotels, lodges and other accommodation based on your budget, travel dates and preferences.",
        },
        {
          title: "Can I customise my safari package?",
          body: "Absolutely. Our journeys can be tailored to your interests, travel dates and preferred experiences.",
        },
        {
          title: "How do I confirm my booking?",
          body: "Our team will check availability and provide a detailed quotation together with the applicable booking and payment instructions.",
        },
        {
          title: "Can you assist with cross-border trips?",
          body: "Yes. We can assist with arrangements for trips to Chobe National Park in Botswana and provide relevant travel guidance.",
        },
        {
          title: "Can I speak directly to a travel specialist?",
          body: "Of course. Contact our Victoria Falls team by WhatsApp, telephone or email for personalised assistance.",
        },
      ],
    },
    finalCta: {
      eyebrow: "Your Next Adventure Awaits",
      title: "Africa Is Calling. Are You Ready?",
      description:
        "Tell us where you dream of going, what you would love to experience and how you like to travel. We'll take care of the details and help you create an unforgettable African journey.",
      primaryCtaLabel: "Start Planning Your Trip",
      secondaryCtaLabel: "Chat on WhatsApp",
    },
  },
  pages: {
    about: {
      hero: {
        eyebrow: `About Us · ${BRAND.location}`,
        title: "Passionate About Africa. Dedicated to You.",
        description:
          "We are a locally based travel agency committed to creating personalised and memorable African journeys.",
        image:
          "/images/accomodation/Victoria Falls Safari Lodge/sunset-from-victoria-falls-safari-lodge.jpg",
        imageAlt:
          "Golden sunset overlooking the Zambezi bushland from Victoria Falls Safari Lodge",
      },
      heading: "Local knowledge, warm hospitality and journeys tailored around you",
      paragraph1:
        "Operating from Victoria Falls, Zimbabwe under Roaming African Safaris, our team connects travellers with authentic regional experiences—from helicopter flights above Mosi-oa-Tunya and wildlife safaris in Zambezi National Park and Botswana's Chobe to sunset river cruises, gorge adventures and handpicked stays.",
      paragraph2:
        "We believe holiday planning should feel personal, inspiring and clear. Our local travel specialists confirm real-time availability, recommend accommodations that match your budget and pace, and stay on hand before and during your stay.",
      calloutTitle: "Based in Victoria Falls, Serving Travellers Worldwide",
      calloutBody:
        "Whether you are visiting from within Zimbabwe, across the region, or from overseas, speak directly with our team for real-time availability and tailored trip advice.",
      sideImage: "/images/day-lodge-stillness.jpg",
      sideImageAlt: "Quiet safari lodge verandah overlooking the Zambezi River",
      primaryCtaLabel: "Plan Your African Journey",
      secondaryCtaLabel: "Contact Us",
    },
    contact: {
      hero: {
        eyebrow: "Direct Specialist Support",
        title: "Speak With Victoria Falls",
        description: BRAND.supportHours,
        image: "/images/day-sunrise-coffee.jpg",
        imageAlt: "Sunlit riverfront safari lodge veranda in Victoria Falls, Zimbabwe",
      },
      whatsappButtonLabel: "Open WhatsApp Chat",
    },
    experiences: {
      eyebrow: "Air · Land · Water",
      title: "Find Your Next Adventure",
      description:
        "Discover extraordinary experiences across Victoria Falls, the Zambezi and Chobe. From thrilling adventures to peaceful wildlife encounters, find something that inspires you.",
      image: "/images/Experiences/White Water Rafting_/whitewater-rafting-images-2.jpg",
      imageAlt:
        "White-water rafting through dramatic basalt rapids below Victoria Falls",
    },
    accommodations: {
      eyebrow: "Stay Somewhere Special",
      title: "Find Your Perfect African Stay",
      description:
        "Discover beautiful hotels, safari lodges and welcoming retreats to suit your travel style and budget.",
      image:
        "/images/accomodation/Victoria Falls Hotel/the-grande-dame-of-victoria.jpg",
      imageAlt:
        "The historic Edwardian facade and manicured gardens of The Victoria Falls Hotel at dusk",
      ctaLabel: "Request Custom Stay Quote",
    },
    destinations: {
      eyebrow: "Destinations",
      title: "Discover the Heart of Africa",
      description:
        "Explore breathtaking landscapes, abundant wildlife and extraordinary destinations across Zimbabwe and Botswana.",
      image: "/images/Experiences/Flight of Angels/Heli-8-scaled.jpg",
      imageAlt:
        "Aerial panorama of Victoria Falls, Batoka Gorge, Victoria Falls Bridge, and the Zambezi River",
    },
    safaris: {
      eyebrow: "Signature Safari Journeys",
      title: "Extraordinary Journeys, Tailored to You",
      description:
        "Explore our thoughtfully planned African holidays, combining remarkable destinations, unforgettable experiences and personalised travel arrangements.",
      image: "/images/Experiences/Chobe Day Trip_/Chobe-1-1-scaled.jpg",
      imageAlt:
        "Double-deck safari boat cruising along Botswana's Chobe River under golden sunset skies",
    },
    gallery: {
      eyebrow: "Photography & Video Gallery",
      title: "Africa Through Our Lens",
      description:
        "Explore photographs and field videos of Victoria Falls, wildlife, river cruises, and unforgettable moments.",
      image: "/images/gallery/WhatsApp Image 2026-12-01 at 19.53.40.jpeg",
      imageAlt:
        "Fiery amber sunset reflecting across the upper Zambezi River above Victoria Falls",
      ctaLabel: "Plan Your Journey",
    },
    journal: {
      eyebrow: "Field Notes & Guides",
      title: "Travel Journal",
      description:
        "Editorial field guides, seasonal river notes, and practical travel tips from Victoria Falls.",
      image: "/images/day-game-drive.jpg",
      imageAlt:
        "Open 4x4 safari vehicle observing a young elephant at a bush waterhole",
    },
    ourGuides: {
      eyebrow: "Local Expertise",
      title: "Meet Your Safari Specialists",
      description:
        "Real people in Victoria Falls coordinating your flights, transfers, river cruises, and cross-border Chobe adventures.",
      image: "/images/Experiences/Game Drive/Game-Drive-2-scaled.jpg",
      imageAlt:
        "Guided safari drive through Zambezi National Park near Victoria Falls",
    },
    responsibleTravel: {
      eyebrow: "Stewardship & Ethics",
      title: "Responsible Travel",
      description:
        "Conservation-aligned wildlife experiences, transparent park fees, and local community stewardship across Victoria Falls, Zambezi, and Chobe.",
      image: "/images/Experiences/Rhino Tracking Safari/White-Rhino-Tracking-1.jpg",
      imageAlt:
        "Southern white rhinoceros grazing in a protected Zimbabwean conservation reserve",
    },
    compass: {
      eyebrow: "The Roaming Compass",
      title: "Find Experiences That Feel Like You",
      description:
        "Tell us a little about yourself, what you enjoy and how you like to travel. We'll help you discover experiences suited to your interests, budget and travel companions.",
      image: "/images/air-helicopter-falls.jpg",
      imageAlt: "Helicopter soaring above Victoria Falls Bridge and Batoka Gorge",
    },
    planMySafari: {
      eyebrow: "Safari Planner",
      title: "Your Journey, Your Way",
      description:
        "Tell us about your dream African holiday and let us help you bring it to life.",
      image: "/images/gallery/WhatsApp Image 2026-12-01 at 19.53.40 (1).jpeg",
      imageAlt:
        "Open 4x4 safari vehicle watching antelope graze along the Zambezi riverbank",
    },
  },
  design: {
    brandOrange: "#D96B16",
    brandOrangeVibrant: "#EA7D19",
    brandObsidian: "#161412",
    brandIvory: "#FAF6EE",
    brandCanvas: "#F3ECE0",
    heroTitleScale: 100,
    headingScale: 100,
    bodyScale: 100,
    eyebrowScale: 100,
    buttonScale: 100,
    captionScale: 100,
  },
  header: {
    showAnnouncementBar: false,
    announcementText:
      "Victoria Falls experiences, cruises & stays — speak directly with our local desk.",
    announcementHref: "/experiences",
    searchPlaceholder: "Search Victoria Falls helicopter, Chobe safari, sunset cruise...",
    navItems: [
      { href: "/destinations", label: "Destinations", showDesktop: true, showMobile: true },
      { href: "/accommodations", label: "Accommodations", showDesktop: true, showMobile: true },
      { href: "/experiences", label: "Experiences", showDesktop: true, showMobile: true },
      { href: "/safaris", label: "Safari Journeys", showDesktop: true, showMobile: true },
      { href: "/gallery", label: "Gallery", showDesktop: true, showMobile: true },
      { href: "/contact", label: "Contact", showDesktop: true, showMobile: true },
    ],
  },
  footer: {
    instagramUrl: "",
    facebookUrl: "",
  },
  homeVisibility: {
    hero: true,
    motivations: true,
    pillars: true,
    featuredExperiences: true,
    journeys: true,
    destinations: true,
    accommodations: true,
    gallery: true,
    whyUs: true,
    dayInTheWild: true,
    specialists: true,
    reviews: true,
    faqs: true,
    finalCta: true,
  },
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function str(val: unknown, fallback: string): string {
  return typeof val === "string" && val.trim().length > 0 ? val : fallback;
}

function strArr(val: unknown, fallback: string[]): string[] {
  if (!Array.isArray(val)) return fallback;
  const cleaned = val
    .filter((v): v is string => typeof v === "string" && v.trim().length > 0)
    .map((v) => v.trim());
  return cleaned.length > 0 ? cleaned : fallback;
}

function normalizeHero(
  raw: unknown,
  fallback: CmsPageHeroContent
): CmsPageHeroContent {
  const r = isRecord(raw) ? raw : {};
  return {
    eyebrow: str(r.eyebrow, fallback.eyebrow),
    title: str(r.title, fallback.title),
    description: str(r.description, fallback.description),
    image: str(r.image, fallback.image),
    imageAlt: str(r.imageAlt, fallback.imageAlt),
    ...(fallback.ctaLabel || typeof r.ctaLabel === "string"
      ? { ctaLabel: str(r.ctaLabel, fallback.ctaLabel || "") }
      : {}),
  };
}

export function normalizeSiteFrontendContent(raw: unknown): SiteFrontendContent {
  const root = isRecord(raw) ? raw : {};
  const d = DEFAULT_SITE_FRONTEND_CONTENT;

  const rawBrand = isRecord(root.brand) ? root.brand : {};
  const rawHome = isRecord(root.home) ? root.home : {};
  const rawPages = isRecord(root.pages) ? root.pages : {};

  const rawHero = isRecord(rawHome.hero) ? rawHome.hero : {};
  const rawMotivations = isRecord(rawHome.motivations) ? rawHome.motivations : {};
  const rawPillars = isRecord(rawHome.pillars) ? rawHome.pillars : {};
  const rawFeaturedExp = isRecord(rawHome.featuredExperiences)
    ? rawHome.featuredExperiences
    : {};
  const rawJourneys = isRecord(rawHome.journeys) ? rawHome.journeys : {};
  const rawDestinations = isRecord(rawHome.destinations) ? rawHome.destinations : {};
  const rawAccommodations = isRecord(rawHome.accommodations)
    ? rawHome.accommodations
    : {};
  const rawGallery = isRecord(rawHome.gallery) ? rawHome.gallery : {};
  const rawWhyUs = isRecord(rawHome.whyUs) ? rawHome.whyUs : {};
  const rawDay = isRecord(rawHome.dayInTheWild) ? rawHome.dayInTheWild : {};
  const rawSpecialists = isRecord(rawHome.specialists) ? rawHome.specialists : {};
  const rawReviews = isRecord(rawHome.reviews) ? rawHome.reviews : {};
  const rawFaqs = isRecord(rawHome.faqs) ? rawHome.faqs : {};
  const rawFinalCta = isRecord(rawHome.finalCta) ? rawHome.finalCta : {};
  const rawAbout = isRecord(rawPages.about) ? rawPages.about : {};
  const rawContact = isRecord(rawPages.contact) ? rawPages.contact : {};
  const rawDesign = isRecord(root.design) ? root.design : {};
  const rawHeader = isRecord(root.header) ? root.header : {};
  const rawFooter = isRecord(root.footer) ? root.footer : {};
  const rawVis = isRecord(root.homeVisibility) ? root.homeVisibility : {};

  const numScale = (val: unknown, fb: number) =>
    typeof val === "number" && Number.isFinite(val) && val >= 70 && val <= 150
      ? Math.round(val)
      : fb;
  const hexCol = (val: unknown, fb: string) =>
    typeof val === "string" && /^#[0-9A-Fa-f]{6}$/.test(val.trim())
      ? val.trim()
      : fb;
  const boolVal = (val: unknown, fb: boolean) =>
    typeof val === "boolean" ? val : fb;

  const motivationItems = Array.isArray(rawMotivations.items)
    ? rawMotivations.items
        .map((item, idx) => {
          const fb = d.home.motivations.items[idx] || d.home.motivations.items[0];
          const rec = isRecord(item) ? item : {};
          return {
            key: str(rec.key, fb.key),
            title: str(rec.title, fb.title),
            description: str(rec.description, fb.description),
            href: str(rec.href, fb.href),
          };
        })
        .slice(0, 12)
    : d.home.motivations.items;

  const rawPillarArr = Array.isArray(rawPillars.items) ? rawPillars.items : null;
  const pillarItems = rawPillarArr
    ? d.home.pillars.items.map((fb, idx) => {
        const rec = isRecord(rawPillarArr[idx])
          ? (rawPillarArr[idx] as Record<string, unknown>)
          : {};
        return {
          category: fb.category,
          title: str(rec.title, fb.title),
          copy: str(rec.copy, fb.copy),
          cta: str(rec.cta, fb.cta),
          image: str(rec.image, fb.image),
          href: str(rec.href, fb.href),
        };
      })
    : d.home.pillars.items;

  const rawWhyUsArr = Array.isArray(rawWhyUs.items) ? rawWhyUs.items : null;
  const whyUsItems = rawWhyUsArr
    ? d.home.whyUs.items.map((fb, idx) => {
        const rec = isRecord(rawWhyUsArr[idx])
          ? (rawWhyUsArr[idx] as Record<string, unknown>)
          : {};
        return {
          title: str(rec.title, fb.title),
          body: str(rec.body, fb.body),
        };
      })
    : d.home.whyUs.items;

  const rawChapterArr = Array.isArray(rawDay.chapters) ? rawDay.chapters : null;
  const chapters = rawChapterArr
    ? d.home.dayInTheWild.chapters.map((fb, idx) => {
        const rec = isRecord(rawChapterArr[idx])
          ? (rawChapterArr[idx] as Record<string, unknown>)
          : {};
        return {
          time: str(rec.time, fb.time),
          label: str(rec.label, fb.label),
          title: str(rec.title, fb.title),
          copy: str(rec.copy, fb.copy),
          image: str(rec.image, fb.image),
          alt: str(rec.alt, fb.alt),
        };
      })
    : d.home.dayInTheWild.chapters;

  const faqItems =
    Array.isArray(rawFaqs.items) && rawFaqs.items.length > 0
      ? rawFaqs.items
          .map((item) => {
            const rec = isRecord(item) ? item : {};
            const title = typeof rec.title === "string" ? rec.title.trim() : "";
            const body = typeof rec.body === "string" ? rec.body.trim() : "";
            if (!title || !body) return null;
            return { title, body };
          })
          .filter((x): x is CmsFaqItem => x !== null)
      : d.home.faqs.items;

  return {
    brand: {
      displayName: str(rawBrand.displayName, d.brand.displayName),
      registeredTradingName: str(
        rawBrand.registeredTradingName,
        d.brand.registeredTradingName
      ),
      motto: str(rawBrand.motto, d.brand.motto),
      location: str(rawBrand.location, d.brand.location),
      email: str(rawBrand.email, d.brand.email),
      phones: strArr(rawBrand.phones, d.brand.phones),
      whatsappNumberE164: str(
        rawBrand.whatsappNumberE164,
        d.brand.whatsappNumberE164
      ),
      supportHours: str(rawBrand.supportHours, d.brand.supportHours),
      headerSpecialistLabel: str(
        rawBrand.headerSpecialistLabel,
        d.brand.headerSpecialistLabel
      ),
      headerCtaLabel: str(rawBrand.headerCtaLabel, d.brand.headerCtaLabel),
      footerDescription: str(
        rawBrand.footerDescription,
        d.brand.footerDescription
      ),
      footerPaymentTitle: str(
        rawBrand.footerPaymentTitle,
        d.brand.footerPaymentTitle
      ),
      footerPaymentCopy: str(
        rawBrand.footerPaymentCopy,
        d.brand.footerPaymentCopy
      ),
      footerCopyrightLine: str(
        rawBrand.footerCopyrightLine,
        d.brand.footerCopyrightLine
      ),
      footerRegionsLine: str(
        rawBrand.footerRegionsLine,
        d.brand.footerRegionsLine
      ),
    },
    home: {
      hero: {
        eyebrow: str(rawHero.eyebrow, d.home.hero.eyebrow),
        title: str(rawHero.title, d.home.hero.title),
        description: str(rawHero.description, d.home.hero.description),
        primaryCtaLabel: str(rawHero.primaryCtaLabel, d.home.hero.primaryCtaLabel),
        secondaryCtaLabel: str(
          rawHero.secondaryCtaLabel,
          d.home.hero.secondaryCtaLabel
        ),
        image: str(rawHero.image, d.home.hero.image),
        imageAlt: str(rawHero.imageAlt, d.home.hero.imageAlt),
      },
      motivations: {
        eyebrow: str(rawMotivations.eyebrow, d.home.motivations.eyebrow),
        title: str(rawMotivations.title, d.home.motivations.title),
        description: str(rawMotivations.description, d.home.motivations.description),
        items: motivationItems.length > 0 ? motivationItems : d.home.motivations.items,
      },
      pillars: {
        eyebrow: str(rawPillars.eyebrow, d.home.pillars.eyebrow),
        title: str(rawPillars.title, d.home.pillars.title),
        description: str(rawPillars.description, d.home.pillars.description),
        items: pillarItems,
      },
      featuredExperiences: {
        eyebrow: str(rawFeaturedExp.eyebrow, d.home.featuredExperiences.eyebrow),
        title: str(rawFeaturedExp.title, d.home.featuredExperiences.title),
        description: str(
          rawFeaturedExp.description,
          d.home.featuredExperiences.description
        ),
        ctaLabel: str(rawFeaturedExp.ctaLabel, d.home.featuredExperiences.ctaLabel),
      },
      journeys: {
        eyebrow: str(rawJourneys.eyebrow, d.home.journeys.eyebrow),
        title: str(rawJourneys.title, d.home.journeys.title),
        description: str(rawJourneys.description, d.home.journeys.description),
        ctaLabel: str(rawJourneys.ctaLabel, d.home.journeys.ctaLabel),
      },
      destinations: {
        eyebrow: str(rawDestinations.eyebrow, d.home.destinations.eyebrow),
        title: str(rawDestinations.title, d.home.destinations.title),
        description: str(
          rawDestinations.description,
          d.home.destinations.description
        ),
        ctaLabel: str(rawDestinations.ctaLabel, d.home.destinations.ctaLabel),
      },
      accommodations: {
        eyebrow: str(rawAccommodations.eyebrow, d.home.accommodations.eyebrow),
        title: str(rawAccommodations.title, d.home.accommodations.title),
        description: str(
          rawAccommodations.description,
          d.home.accommodations.description
        ),
        ctaLabel: str(rawAccommodations.ctaLabel, d.home.accommodations.ctaLabel),
      },
      gallery: {
        eyebrow: str(rawGallery.eyebrow, d.home.gallery.eyebrow),
        title: str(rawGallery.title, d.home.gallery.title),
        description: str(rawGallery.description, d.home.gallery.description),
        ctaLabel: str(rawGallery.ctaLabel, d.home.gallery.ctaLabel),
      },
      whyUs: {
        eyebrow: str(rawWhyUs.eyebrow, d.home.whyUs.eyebrow),
        title: str(rawWhyUs.title, d.home.whyUs.title),
        description: str(rawWhyUs.description, d.home.whyUs.description),
        items: whyUsItems,
      },
      dayInTheWild: {
        eyebrow: str(rawDay.eyebrow, d.home.dayInTheWild.eyebrow),
        title: str(rawDay.title, d.home.dayInTheWild.title),
        description: str(rawDay.description, d.home.dayInTheWild.description),
        chapters,
      },
      specialists: {
        eyebrow: str(rawSpecialists.eyebrow, d.home.specialists.eyebrow),
        title: str(rawSpecialists.title, d.home.specialists.title),
        description: str(rawSpecialists.description, d.home.specialists.description),
        ctaLabel: str(rawSpecialists.ctaLabel, d.home.specialists.ctaLabel),
      },
      reviews: {
        eyebrow: str(rawReviews.eyebrow, d.home.reviews.eyebrow),
        title: str(rawReviews.title, d.home.reviews.title),
        description: str(rawReviews.description, d.home.reviews.description),
      },
      faqs: {
        eyebrow: str(rawFaqs.eyebrow, d.home.faqs.eyebrow),
        title: str(rawFaqs.title, d.home.faqs.title),
        description: str(rawFaqs.description, d.home.faqs.description),
        items: faqItems.length > 0 ? faqItems : d.home.faqs.items,
      },
      finalCta: {
        eyebrow: str(rawFinalCta.eyebrow, d.home.finalCta.eyebrow),
        title: str(rawFinalCta.title, d.home.finalCta.title),
        description: str(rawFinalCta.description, d.home.finalCta.description),
        primaryCtaLabel: str(
          rawFinalCta.primaryCtaLabel,
          d.home.finalCta.primaryCtaLabel
        ),
        secondaryCtaLabel: str(
          rawFinalCta.secondaryCtaLabel,
          d.home.finalCta.secondaryCtaLabel
        ),
      },
    },
    pages: {
      about: {
        hero: normalizeHero(rawAbout.hero, d.pages.about.hero),
        heading: str(rawAbout.heading, d.pages.about.heading),
        paragraph1: str(rawAbout.paragraph1, d.pages.about.paragraph1),
        paragraph2: str(rawAbout.paragraph2, d.pages.about.paragraph2),
        calloutTitle: str(rawAbout.calloutTitle, d.pages.about.calloutTitle),
        calloutBody: str(rawAbout.calloutBody, d.pages.about.calloutBody),
        sideImage: str(rawAbout.sideImage, d.pages.about.sideImage),
        sideImageAlt: str(rawAbout.sideImageAlt, d.pages.about.sideImageAlt),
        primaryCtaLabel: str(
          rawAbout.primaryCtaLabel,
          d.pages.about.primaryCtaLabel
        ),
        secondaryCtaLabel: str(
          rawAbout.secondaryCtaLabel,
          d.pages.about.secondaryCtaLabel
        ),
      },
      contact: {
        hero: normalizeHero(rawContact.hero, d.pages.contact.hero),
        whatsappButtonLabel: str(
          rawContact.whatsappButtonLabel,
          d.pages.contact.whatsappButtonLabel
        ),
      },
      experiences: normalizeHero(rawPages.experiences, d.pages.experiences),
      accommodations: normalizeHero(
        rawPages.accommodations,
        d.pages.accommodations
      ),
      destinations: normalizeHero(rawPages.destinations, d.pages.destinations),
      safaris: normalizeHero(rawPages.safaris, d.pages.safaris),
      gallery: normalizeHero(rawPages.gallery, d.pages.gallery),
      journal: normalizeHero(rawPages.journal, d.pages.journal),
      ourGuides: normalizeHero(rawPages.ourGuides, d.pages.ourGuides),
      responsibleTravel: normalizeHero(
        rawPages.responsibleTravel,
        d.pages.responsibleTravel
      ),
      compass: normalizeHero(rawPages.compass, d.pages.compass),
      planMySafari: normalizeHero(rawPages.planMySafari, d.pages.planMySafari),
    },
    design: {
      brandOrange: hexCol(rawDesign.brandOrange, d.design.brandOrange),
      brandOrangeVibrant: hexCol(rawDesign.brandOrangeVibrant, d.design.brandOrangeVibrant),
      brandObsidian: hexCol(rawDesign.brandObsidian, d.design.brandObsidian),
      brandIvory: hexCol(rawDesign.brandIvory, d.design.brandIvory),
      brandCanvas: hexCol(rawDesign.brandCanvas, d.design.brandCanvas),
      heroTitleScale: numScale(rawDesign.heroTitleScale, d.design.heroTitleScale),
      headingScale: numScale(rawDesign.headingScale, d.design.headingScale),
      bodyScale: numScale(rawDesign.bodyScale, d.design.bodyScale),
      eyebrowScale: numScale(rawDesign.eyebrowScale, d.design.eyebrowScale),
      buttonScale: numScale(rawDesign.buttonScale, d.design.buttonScale),
      captionScale: numScale(rawDesign.captionScale, d.design.captionScale),
    },
    header: {
      showAnnouncementBar: boolVal(
        rawHeader.showAnnouncementBar,
        d.header.showAnnouncementBar
      ),
      announcementText: str(rawHeader.announcementText, d.header.announcementText),
      announcementHref: str(rawHeader.announcementHref, d.header.announcementHref),
      searchPlaceholder: str(rawHeader.searchPlaceholder, d.header.searchPlaceholder),
      navItems:
        Array.isArray(rawHeader.navItems) && rawHeader.navItems.length > 0
          ? rawHeader.navItems
              .map((item, idx) => {
                const fb = d.header.navItems[idx] || d.header.navItems[0];
                const rec = isRecord(item) ? item : {};
                return {
                  href: str(rec.href, fb.href),
                  label: str(rec.label, fb.label),
                  showDesktop: boolVal(rec.showDesktop, fb.showDesktop),
                  showMobile: boolVal(rec.showMobile, fb.showMobile),
                };
              })
              .slice(0, 10)
          : d.header.navItems,
    },
    footer: {
      instagramUrl:
        typeof rawFooter.instagramUrl === "string"
          ? rawFooter.instagramUrl.trim()
          : d.footer.instagramUrl,
      facebookUrl:
        typeof rawFooter.facebookUrl === "string"
          ? rawFooter.facebookUrl.trim()
          : d.footer.facebookUrl,
    },
    homeVisibility: {
      hero: boolVal(rawVis.hero, d.homeVisibility.hero),
      motivations: boolVal(rawVis.motivations, d.homeVisibility.motivations),
      pillars: boolVal(rawVis.pillars, d.homeVisibility.pillars),
      featuredExperiences: boolVal(
        rawVis.featuredExperiences,
        d.homeVisibility.featuredExperiences
      ),
      journeys: boolVal(rawVis.journeys, d.homeVisibility.journeys),
      destinations: boolVal(rawVis.destinations, d.homeVisibility.destinations),
      accommodations: boolVal(rawVis.accommodations, d.homeVisibility.accommodations),
      gallery: boolVal(rawVis.gallery, d.homeVisibility.gallery),
      whyUs: boolVal(rawVis.whyUs, d.homeVisibility.whyUs),
      dayInTheWild: boolVal(rawVis.dayInTheWild, d.homeVisibility.dayInTheWild),
      specialists: boolVal(rawVis.specialists, d.homeVisibility.specialists),
      reviews: boolVal(rawVis.reviews, d.homeVisibility.reviews),
      faqs: boolVal(rawVis.faqs, d.homeVisibility.faqs),
      finalCta: boolVal(rawVis.finalCta, d.homeVisibility.finalCta),
    },
  };
}

const pageHeroSchema = z.object({
  eyebrow: z.string().trim().min(1).max(160),
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().min(1).max(600),
  image: z.string().trim().min(1).max(600),
  imageAlt: z.string().trim().min(1).max(300),
  ctaLabel: z.string().trim().max(120).optional(),
});

export const siteFrontendContentSchema = z.object({
  brand: z.object({
    displayName: z.string().trim().min(1).max(120),
    registeredTradingName: z.string().trim().min(1).max(120),
    motto: z.string().trim().min(1).max(160),
    location: z.string().trim().min(1).max(160),
    email: z.string().trim().email().max(160),
    phones: z.array(z.string().trim().min(3).max(40)).min(1).max(4),
    whatsappNumberE164: z.string().trim().min(6).max(24),
    supportHours: z.string().trim().min(3).max(160),
    headerSpecialistLabel: z.string().trim().min(1).max(120),
    headerCtaLabel: z.string().trim().min(1).max(60),
    footerDescription: z.string().trim().min(1).max(500),
    footerPaymentTitle: z.string().trim().min(1).max(100),
    footerPaymentCopy: z.string().trim().min(1).max(400),
    footerCopyrightLine: z.string().trim().min(1).max(200),
    footerRegionsLine: z.string().trim().min(1).max(200),
  }),
  home: z.object({
    hero: z.object({
      eyebrow: z.string().trim().min(1).max(160),
      title: z.string().trim().min(1).max(200),
      description: z.string().trim().min(1).max(600),
      primaryCtaLabel: z.string().trim().min(1).max(80),
      secondaryCtaLabel: z.string().trim().min(1).max(80),
      image: z.string().trim().min(1).max(600),
      imageAlt: z.string().trim().min(1).max(300),
    }),
    motivations: z.object({
      eyebrow: z.string().trim().min(1).max(120),
      title: z.string().trim().min(1).max(180),
      description: z.string().trim().min(1).max(500),
      items: z
        .array(
          z.object({
            key: z.string().trim().min(1).max(40),
            title: z.string().trim().min(1).max(120),
            description: z.string().trim().min(1).max(400),
            href: z.string().trim().min(1).max(200),
          })
        )
        .min(1)
        .max(12),
    }),
    pillars: z.object({
      eyebrow: z.string().trim().min(1).max(120),
      title: z.string().trim().min(1).max(180),
      description: z.string().trim().min(1).max(500),
      items: z
        .array(
          z.object({
            category: z.enum(["AIR", "LAND", "WATER"]),
            title: z.string().trim().min(1).max(120),
            copy: z.string().trim().min(1).max(400),
            cta: z.string().trim().min(1).max(80),
            image: z.string().trim().min(1).max(600),
            href: z.string().trim().min(1).max(200),
          })
        )
        .length(3),
    }),
    featuredExperiences: z.object({
      eyebrow: z.string().trim().min(1).max(120),
      title: z.string().trim().min(1).max(180),
      description: z.string().trim().min(1).max(500),
      ctaLabel: z.string().trim().min(1).max(80),
    }),
    journeys: z.object({
      eyebrow: z.string().trim().min(1).max(120),
      title: z.string().trim().min(1).max(180),
      description: z.string().trim().min(1).max(600),
      ctaLabel: z.string().trim().min(1).max(80),
    }),
    destinations: z.object({
      eyebrow: z.string().trim().min(1).max(120),
      title: z.string().trim().min(1).max(180),
      description: z.string().trim().min(1).max(500),
      ctaLabel: z.string().trim().min(1).max(80),
    }),
    accommodations: z.object({
      eyebrow: z.string().trim().min(1).max(120),
      title: z.string().trim().min(1).max(180),
      description: z.string().trim().min(1).max(500),
      ctaLabel: z.string().trim().min(1).max(80),
    }),
    gallery: z.object({
      eyebrow: z.string().trim().min(1).max(120),
      title: z.string().trim().min(1).max(180),
      description: z.string().trim().min(1).max(500),
      ctaLabel: z.string().trim().min(1).max(80),
    }),
    whyUs: z.object({
      eyebrow: z.string().trim().min(1).max(120),
      title: z.string().trim().min(1).max(200),
      description: z.string().trim().min(1).max(500),
      items: z
        .array(
          z.object({
            title: z.string().trim().min(1).max(120),
            body: z.string().trim().min(1).max(400),
          })
        )
        .length(4),
    }),
    dayInTheWild: z.object({
      eyebrow: z.string().trim().min(1).max(120),
      title: z.string().trim().min(1).max(180),
      description: z.string().trim().min(1).max(500),
      chapters: z
        .array(
          z.object({
            time: z.string().trim().min(1).max(40),
            label: z.string().trim().min(1).max(80),
            title: z.string().trim().min(1).max(120),
            copy: z.string().trim().min(1).max(400),
            image: z.string().trim().min(1).max(600),
            alt: z.string().trim().min(1).max(300),
          })
        )
        .length(4),
    }),
    specialists: z.object({
      eyebrow: z.string().trim().min(1).max(120),
      title: z.string().trim().min(1).max(180),
      description: z.string().trim().min(1).max(500),
      ctaLabel: z.string().trim().min(1).max(80),
    }),
    reviews: z.object({
      eyebrow: z.string().trim().min(1).max(120),
      title: z.string().trim().min(1).max(180),
      description: z.string().trim().min(1).max(500),
    }),
    faqs: z.object({
      eyebrow: z.string().trim().min(1).max(120),
      title: z.string().trim().min(1).max(180),
      description: z.string().trim().min(1).max(500),
      items: z
        .array(
          z.object({
            title: z.string().trim().min(1).max(200),
            body: z.string().trim().min(1).max(800),
          })
        )
        .min(1)
        .max(16),
    }),
    finalCta: z.object({
      eyebrow: z.string().trim().min(1).max(120),
      title: z.string().trim().min(1).max(200),
      description: z.string().trim().min(1).max(500),
      primaryCtaLabel: z.string().trim().min(1).max(80),
      secondaryCtaLabel: z.string().trim().min(1).max(80),
    }),
  }),
  pages: z.object({
    about: z.object({
      hero: pageHeroSchema,
      heading: z.string().trim().min(1).max(220),
      paragraph1: z.string().trim().min(1).max(1200),
      paragraph2: z.string().trim().min(1).max(1200),
      calloutTitle: z.string().trim().min(1).max(200),
      calloutBody: z.string().trim().min(1).max(600),
      sideImage: z.string().trim().min(1).max(600),
      sideImageAlt: z.string().trim().min(1).max(300),
      primaryCtaLabel: z.string().trim().min(1).max(80),
      secondaryCtaLabel: z.string().trim().min(1).max(80),
    }),
    contact: z.object({
      hero: pageHeroSchema,
      whatsappButtonLabel: z.string().trim().min(1).max(80),
    }),
    experiences: pageHeroSchema,
    accommodations: pageHeroSchema,
    destinations: pageHeroSchema,
    safaris: pageHeroSchema,
    gallery: pageHeroSchema,
    journal: pageHeroSchema.optional(),
    ourGuides: pageHeroSchema.optional(),
    responsibleTravel: pageHeroSchema.optional(),
    compass: pageHeroSchema.optional(),
    planMySafari: pageHeroSchema.optional(),
  }),
  design: z
    .object({
      brandOrange: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
      brandOrangeVibrant: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
      brandObsidian: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
      brandIvory: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
      brandCanvas: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
      heroTitleScale: z.number().int().min(70).max(150),
      headingScale: z.number().int().min(70).max(150),
      bodyScale: z.number().int().min(70).max(150),
      eyebrowScale: z.number().int().min(70).max(150),
      buttonScale: z.number().int().min(70).max(150),
      captionScale: z.number().int().min(70).max(150),
    })
    .optional(),
  header: z
    .object({
      showAnnouncementBar: z.boolean(),
      announcementText: z.string().trim().max(240),
      announcementHref: z.string().trim().max(200),
      searchPlaceholder: z.string().trim().max(120),
      navItems: z
        .array(
          z.object({
            href: z.string().trim().min(1).max(200),
            label: z.string().trim().min(1).max(60),
            showDesktop: z.boolean(),
            showMobile: z.boolean(),
          })
        )
        .min(1)
        .max(10),
    })
    .optional(),
  footer: z
    .object({
      instagramUrl: z.string().trim().max(300),
      facebookUrl: z.string().trim().max(300),
    })
    .optional(),
  homeVisibility: z
    .object({
      hero: z.boolean(),
      motivations: z.boolean(),
      pillars: z.boolean(),
      featuredExperiences: z.boolean(),
      journeys: z.boolean(),
      destinations: z.boolean(),
      accommodations: z.boolean(),
      gallery: z.boolean(),
      whyUs: z.boolean(),
      dayInTheWild: z.boolean(),
      specialists: z.boolean(),
      reviews: z.boolean(),
      faqs: z.boolean(),
      finalCta: z.boolean(),
    })
    .optional(),
});
