import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import {
  ActivityIntensity,
  BookingMode,
  BookingStatus,
  EnquiryStage,
  ExperienceCategory,
  PaymentAttemptStatus,
  PaymentProvider,
  PaymentRequestStatus,
  PaymentStatus,
  PrismaClient,
  PublishStatus,
  QuotationStatus,
  UserRole,
} from "@prisma/client";
import { ACCOMMODATION_SEED_DATA } from "../lib/accommodation-catalog";
import {
  EXPERIENCE_PRICING_CATALOG,
  SUPPLIER_SEED_CATALOG,
} from "../lib/experience-pricing-catalog";
import { EXTRA_EXPERIENCES_SEED } from "../lib/extra-experiences-catalog";
import {
  EXPERIENCE_MEDIA_MAP,
  GALLERY_SEED_ITEMS,
} from "../lib/media-catalog";
import { formatUsdWithPrefix } from "../lib/money";
import { encryptPaymentToken } from "../lib/payment-requests";
import { calculateJourneyPackageTotals } from "../lib/pricing";

const prisma = new PrismaClient();

function sha256(value: string): string {
  return crypto.createHash("sha256").update(value).digest("hex");
}

async function main() {
  console.log("Seeding Roaming Africa Safaris database (non-destructive)...");

  // 1. Staff accounts (create only if absent; never overwrite existing passwords/profiles)
  const adminPass = await bcrypt.hash("Admin!Roaming2026", 10);
  const specialistPass = await bcrypt.hash("Specialist!Roaming2026", 10);
  const financePass = await bcrypt.hash("Finance!Roaming2026", 10);

  const adminUser = await prisma.user.upsert({
    where: { email: "admin@roamingafricansafaris.co.zw" },
    update: {},
    create: {
      email: "admin@roamingafricansafaris.co.zw",
      name: "Operations Administrator",
      role: UserRole.ADMIN,
      title: "Platform & Operations Lead",
      bio: "Victoria Falls operations oversight. Staff profile details pending confirmation.",
      passwordHash: adminPass,
      isActive: true,
      isPublicGuide: false,
    },
  });

  const specialistUser = await prisma.user.upsert({
    where: { email: "specialist@roamingafricansafaris.co.zw" },
    update: {},
    create: {
      email: "specialist@roamingafricansafaris.co.zw",
      name: "Victoria Falls Safari Desk",
      role: UserRole.SPECIALIST,
      title: "Senior Safari Specialist",
      bio: "Dedicated Victoria Falls, Zambezi National Park, and Chobe itinerary planning desk.",
      passwordHash: specialistPass,
      isActive: true,
      isPublicGuide: false,
    },
  });

  await prisma.user.upsert({
    where: { email: "finance@roamingafricansafaris.co.zw" },
    update: {},
    create: {
      email: "finance@roamingafricansafaris.co.zw",
      name: "Finance & Reconciliation Desk",
      role: UserRole.FINANCE,
      title: "Payments & Settlement Officer",
      passwordHash: financePass,
      isActive: true,
      isPublicGuide: false,
    },
  });

  // 2. Site Settings
  const settingsData: Array<{ key: string; value: unknown; description: string }> = [
    {
      key: "company",
      value: {
        displayName: "Roaming Africa Safaris",
        registeredTradingName: "Roaming African Safaris",
        websiteUrl: "https://roamingafricansafaris.co.zw/",
        location: "Victoria Falls, Zimbabwe",
        email: "bookings@roamingafricansafaris.co.zw",
        phones: ["+263 71 755 9739", "+263 77 273 2580"],
        whatsappPrimary: "+263717559739",
        whatsappSecondary: "+263772732580",
        supportHours: "Daily 07:00 – 19:00 CAT (Central Africa Time)",
        ztaRegistrationStatus: "Verification pending company confirmation",
      },
      description: "Core verified company contact and operational settings",
    },
    {
      key: "commercial_policy",
      value: {
        defaultDepositPercent: 30,
        balanceDueDaysBeforeTravel: 30,
        currency: "USD",
        quotationValidityDays: 7,
        cancellationSummary:
          "Cancellation terms depend on third-party lodge, aviation, and park operator policies and are confirmed explicitly on every quotation.",
      },
      description: "Deposit, currency, and commercial booking policy defaults",
    },
    {
      key: "design_tokens",
      value: {
        brandOrange: "#D96B16",
        brandOrangeVibrant: "#EA7D19",
        brandObsidian: "#161412",
        brandIvory: "#FAF6EE",
        brandCanvas: "#F3ECE0",
        brandCharcoal: "#231F1C",
      },
      description: "Official Roaming Africa Safaris logo-derived colour tokens",
    },
  ];

  for (const s of settingsData) {
    await prisma.siteSetting.upsert({
      where: { key: s.key },
      update: s.key === "design_tokens" ? { value: s.value as object, description: s.description } : {},
      create: {
        key: s.key,
        value: s.value as object,
        description: s.description,
      },
    });
  }

  // 3. Destinations (3 verified destinations directly aligned with catalogue)
  const victoriaFalls = await prisma.destination.upsert({
    where: { slug: "victoria-falls" },
    update: {
      shortDescription:
        "Discover one of the world's most spectacular natural wonders, where breathtaking scenery, adventure and African hospitality come together.",
      featuredImage: "/images/hero-victoria-falls.jpg",
      galleryImages: [
        "/images/hero-victoria-falls.jpg",
        "/images/air-helicopter-falls.jpg",
        "/images/exp-gorge-adrenaline.jpg",
      ],
    },
    create: {
      slug: "victoria-falls",
      name: "Victoria Falls",
      country: "Zimbabwe",
      subtitle: "Mosi-oa-Tunya — The Smoke That Thunders",
      shortDescription:
        "Discover one of the world's most spectacular natural wonders, where breathtaking scenery, adventure and African hospitality come together.",
      editorialOverview:
        "Known locally as Mosi-oa-Tunya, Victoria Falls forms a dramatic 1.7-kilometre curtain of falling Zambezi water plunging into the narrow basalt Batoka Gorge. Beyond the rainforest viewing trails, the town serves as the operational gateway for scenic helicopter flights, upper-Zambezi sunset cruises, adrenaline gorge adventures, and cross-border wildlife excursions.",
      reasonsToVisit: [
        "Direct walking access to the Victoria Falls Rainforest mist trails",
        "Scenic helicopter flights revealing the full horseshoe and Batoka Gorge",
        "Tranquil upper-Zambezi cruises alongside high-adrenaline gorge rafting",
        "Seamless hub for Zambezi National Park and Chobe day safaris",
      ],
      geographyAndLocation:
        "Situated in Matabeleland North on the southern bank of the Zambezi River, directly bordering Livingstone, Zambia and roughly 70 km east of Kazungula and Botswana's Chobe National Park.",
      bestTravelPeriods:
        "February to May brings peak waterfall volume and towering spray; June to August pairs crisp dry winter mornings with strong water flow; September to December offers clearer gorge views, lower-water rafting conditions, and prime wildlife sightings.",
      seasonalConsiderations:
        "During peak flood (March–May), dense spray inside the rainforest requires rain protection and limits clear canyon photography. Low-water months (August–December) expose the basalt rock face and open full-gorge white-water rafting stretches.",
      wildlifeAndAttractions:
        "Victoria Falls Rainforest micro-ecosystem, Batoka Gorge basalt cliffs, Zambezi River hippos and Nile crocodiles, vervet monkeys, bushbuck, and over 400 bird species in the wider river corridor.",
      transportAndAccess:
        "Served directly by Victoria Falls International Airport (VFA) with regional connections from Johannesburg, Harare, Windhoek, and Nairobi, plus cross-border road transfers to Livingstone (Zambia) and Kasane (Botswana).",
      practicalGuidance:
        "Carry US Dollars in clean, post-2013 notes for park entrance fees and optional gratuities. Light breathable layers, a waterproof jacket in high-water months, and comfortable closed walking shoes are recommended.",
      featuredImage: "/images/hero-victoria-falls.jpg",
      galleryImages: [
        "/images/hero-victoria-falls.jpg",
        "/images/air-helicopter-falls.jpg",
        "/images/exp-gorge-adrenaline.jpg",
      ],
      faqs: [
        {
          question: "When is the best time to see Victoria Falls?",
          answer:
            "Victoria Falls flows year-round. March to May offers maximum spray and power, while June to October provides clear views and ideal weather for combining river cruises with wildlife safaris.",
        },
        {
          question: "Are park entrance fees included in activities?",
          answer:
            "Inclusion of National Parks conservation and river usage fees varies by operator and is clearly itemized before you confirm any experience or quotation.",
        },
      ],
      relatedSlugs: ["zambezi-national-park", "chobe-national-park"],
      seoTitle: "Victoria Falls Experiences & Travel Guide | Roaming Africa Safaris",
      seoDescription:
        "Explore Victoria Falls, Zimbabwe — helicopter flights, rainforest tours, Zambezi cruises, rafting, and safari planning from our local Victoria Falls specialists.",
      status: PublishStatus.PUBLISHED,
      sortOrder: 1,
    },
  });

  const zambeziPark = await prisma.destination.upsert({
    where: { slug: "zambezi-national-park" },
    update: {
      shortDescription:
        "Explore unspoilt wilderness along the Zambezi River, home to remarkable wildlife, beautiful landscapes and memorable safari experiences.",
      featuredImage: "/images/land-zambezi-wildlife.jpg",
      galleryImages: [
        "/images/land-zambezi-wildlife.jpg",
        "/images/day-game-drive.jpg",
        "/images/water-zambezi-sunset.jpg",
      ],
    },
    create: {
      slug: "zambezi-national-park",
      name: "Zambezi National Park",
      country: "Zimbabwe",
      subtitle: "Unspoilt riverine wilderness minutes upstream of the Falls",
      shortDescription:
        "Explore unspoilt wilderness along the Zambezi River, home to remarkable wildlife, beautiful landscapes and memorable safari experiences.",
      editorialOverview:
        "Stretching upstream along the southern bank of the Zambezi River from just outside Victoria Falls town, Zambezi National Park offers immediate wilderness immersion without long transit times. Early-morning and late-afternoon 4x4 drives trace riverine tracks shaded by ilala palms and mahogany trees.",
      reasonsToVisit: [
        "Wilderness game drives within 15 minutes of Victoria Falls town",
        "Strong populations of elephant, Cape buffalo, giraffe, zebra, and sable antelope",
        "Exceptional riverine and woodland birding along the Zambezi",
        "Quiet contrast to the energy of the Victoria Falls town centre",
      ],
      geographyAndLocation:
        "Located immediately west of Victoria Falls along 40 km of Zambezi River frontage in north-western Zimbabwe.",
      bestTravelPeriods:
        "May through October (dry season) concentrates wildlife along the permanent waters of the Zambezi River. November through April transforms the woodland into lush green calving season with migratory birds.",
      seasonalConsiderations:
        "Early-morning winter drives (June–August) can be brisk before sunrise, so warm fleece layers are useful. Summer rains (December–March) create lush scenery and vibrant birdlife.",
      wildlifeAndAttractions:
        "African elephant, lion, leopard, buffalo, hippo, crocodile, kudu, waterbuck, impala, and sought-after African skimmers and Pel's fishing owls.",
      transportAndAccess:
        "Accessible directly via 4x4 safari transfer from Victoria Falls town and lodges, with pickups coordinated according to morning or afternoon drive schedules.",
      practicalGuidance:
        "Bring binoculars, neutral earth-toned clothing, sun protection, and a light windbreaker for open-sided 4x4 safari vehicles.",
      featuredImage: "/images/land-zambezi-wildlife.jpg",
      galleryImages: [
        "/images/land-zambezi-wildlife.jpg",
        "/images/day-game-drive.jpg",
        "/images/water-zambezi-sunset.jpg",
      ],
      faqs: [
        {
          question: "How long is a game drive in Zambezi National Park?",
          answer:
            "Standard guided game drives run approximately 3 to 3.5 hours in the early morning or late afternoon, including refreshments.",
        },
      ],
      relatedSlugs: ["victoria-falls", "chobe-national-park"],
      seoTitle: "Zambezi National Park Game Drives & Birding | Roaming Africa Safaris",
      seoDescription:
        "Discover Zambezi National Park game drives, bird watching, and riverine wildlife just minutes from Victoria Falls, Zimbabwe.",
      status: PublishStatus.PUBLISHED,
      sortOrder: 2,
    },
  });

  const chobePark = await prisma.destination.upsert({
    where: { slug: "chobe-national-park" },
    update: {
      shortDescription:
        "Journey into Botswana's extraordinary wildlife paradise, renowned for its elephants, river safaris and abundant wildlife.",
      featuredImage: "/images/dest-chobe-botswana.jpg",
      galleryImages: [
        "/images/dest-chobe-botswana.jpg",
        "/images/land-zambezi-wildlife.jpg",
        "/images/day-game-drive.jpg",
      ],
    },
    create: {
      slug: "chobe-national-park",
      name: "Chobe National Park",
      country: "Botswana",
      subtitle: "Iconic riverfront elephant sanctuary across the border",
      shortDescription:
        "Journey into Botswana's extraordinary wildlife paradise, renowned for its elephants, river safaris and abundant wildlife.",
      editorialOverview:
        "Just over an hour's road transfer from Victoria Falls across the Kazungula border lies northern Botswana's Chobe National Park. Famous for vast herds of elephant gathering along the Chobe Riverfront, a full-day excursion pairs intimate water-level wildlife viewing with an afternoon land safari.",
      reasonsToVisit: [
        "Unmatched elephant and buffalo concentrations along the Chobe Riverfront",
        "Dual safari perspective: morning river boat cruise and afternoon 4x4 drive",
        "Easy cross-border day trip directly from Victoria Falls",
        "Frequent sightings of lion, hippo, puku, and crowned cranes",
      ],
      geographyAndLocation:
        "Situated in northern Botswana near the town of Kasane, where the Chobe River meets the Zambezi floodplains approximately 85 km west of Victoria Falls.",
      bestTravelPeriods:
        "May to October delivers peak dry-season elephant herds along the riverbanks. December to April brings emerald floodplains and abundant birdlife.",
      seasonalConsiderations:
        "Cross-border entry requires a valid passport and adherence to Botswana visa requirements for your nationality. Transfers depart Victoria Falls early morning (~07:00) and return late afternoon.",
      wildlifeAndAttractions:
        "Kalahari elephants, Cape buffalo, lions, leopards, spotted hyena, puku, red lechwe, Nile crocodiles, and over 450 recorded bird species.",
      transportAndAccess:
        "Return road transfer from Victoria Falls hotels via the Kazungula border post, seamlessly handed over to licensed Botswana safari guides and boats in Kasane.",
      practicalGuidance:
        "Always travel with your original passport (with at least 6 months validity and blank pages), sunscreen, a wide-brimmed hat, and light binoculars.",
      featuredImage: "/images/dest-chobe-botswana.jpg",
      galleryImages: [
        "/images/dest-chobe-botswana.jpg",
        "/images/land-zambezi-wildlife.jpg",
        "/images/day-game-drive.jpg",
      ],
      faqs: [
        {
          question: "Do I need my passport for the Chobe day trip?",
          answer:
            "Yes. Chobe National Park is in Botswana, so all guests must carry their physical passport and verify Zimbabwe re-entry and Botswana visa rules prior to departure.",
        },
      ],
      relatedSlugs: ["victoria-falls", "zambezi-national-park"],
      seoTitle: "Chobe National Park Full-Day Safari from Victoria Falls | Roaming Africa Safaris",
      seoDescription:
        "Experience Chobe National Park, Botswana on a full-day river boat and 4x4 safari from Victoria Falls.",
      status: PublishStatus.PUBLISHED,
      sortOrder: 3,
    },
  });

  // 4. Suppliers (kept private from public projections)
  const localOpsSupplier = await prisma.supplier.upsert({
    where: { id: "sup-vicfalls-partners" },
    update: {},
    create: {
      id: "sup-vicfalls-partners",
      name: "Victoria Falls Approved Activity Operators",
      contactName: "Partner Reservations Desk",
      contactEmail: "bookings@roamingafricansafaris.co.zw",
      verificationStatus: "PENDING_CONTRACT_UPLOAD",
      cancellationPolicy: "Operator standard terms; 48-hour notice required for activity rescheduling where applicable.",
      internalNotes:
        "Placeholder supplier record representing contracted Victoria Falls air, land, and water operators. Confirm individual supplier net rates and contracts in CMS.",
    },
  });

  // 4b. Official Verified Supplier Reference Records (Baseline: 4 December 2026)
  for (const sup of SUPPLIER_SEED_CATALOG) {
    await prisma.supplier.upsert({
      where: { id: sup.id },
      update: {
        name: sup.name,
        websiteUrl: sup.websiteUrl,
        verificationStatus: sup.verificationStatus,
        cancellationPolicy: sup.cancellationPolicy,
        internalNotes: sup.internalNotes,
      },
      create: {
        id: sup.id,
        name: sup.name,
        websiteUrl: sup.websiteUrl,
        verificationStatus: sup.verificationStatus,
        cancellationPolicy: sup.cancellationPolicy,
        internalNotes: sup.internalNotes,
      },
    });
  }

  // 5. All 17 Verified Experiences from roamingafricansafaris.co.zw
  const experiencesSeed = [
    {
      slug: "12-13-min-helicopter-flight",
      title: "12–13 min Helicopter Flight",
      subtitle: "The classic 'Flight of Angels' panoramic arc over Victoria Falls",
      category: ExperienceCategory.AIR,
      destinationId: victoriaFalls.id,
      priceCents: 21000,
      durationLabel: "12–13 minutes flight (~1 hr door-to-door)",
      durationHours: 1,
      intensity: ActivityIntensity.RELAXED,
      familySuitable: true,
      accessibleFriendly: true,
      minAge: 0,
      departureSchedule: "Multiple morning and afternoon departures daily (weather permitting)",
      seasonalAvailability: "Year-round",
      shortDescription:
        "Soar above the full 1.7 km width of Victoria Falls, the Zambezi islands, and the dramatic zigzag of Batoka Gorge.",
      overview:
        "Experience Victoria Falls from the perspective that inspired David Livingstone's famed 'Flight of Angels' description. Over 12 to 13 unforgettable minutes in the air, your pilot orbits both left and right over the main cascade so every passenger enjoys unobstructed panoramic views and photography opportunities.",
      whySpecial:
        "Reveals the sheer geological scale of the Zambezi dropping into the first gorge—a vantage impossible to grasp from ground level.",
      highlights: [
        "Guaranteed window-view seating in bubble-canopy sightseeing helicopters",
        "Figures-of-eight orbits over both Zimbabwean and Zambian sides of the Falls",
        "Return hotel transfers within Victoria Falls town included",
      ],
      timeline: [
        { time: "T-30 min", detail: "Hotel pickup and transfer to the helipad" },
        { time: "T-10 min", detail: "Safety briefing and weight-balance check" },
        { time: "Flight", detail: "12–13 minute panoramic flight over Victoria Falls & upper gorge" },
        { time: "T+20 min", detail: "Return transfer to your Victoria Falls accommodation" },
      ],
      inclusions: [
        "12–13 minute scenic helicopter flight",
        "Return transfers from Victoria Falls town hotels",
        "Pre-flight safety briefing",
      ],
      exclusions: [
        "Aviation & National Parks fee (confirmed at booking)",
        "Optional in-flight video/photo package",
      ],
      practicalInfo:
        "Weight restrictions may apply per seat for aircraft balance. Wear dark clothing to reduce window glare when photographing.",
      motivations: ["wildlife", "adventure", "romance", "family", "luxury"],
      featuredImage: "/images/air-helicopter-falls.jpg",
      isFeatured: true,
      sortOrder: 1,
    },
    {
      slug: "25-min-helicopter-flight",
      title: "25 min Helicopter Flight",
      subtitle: "Extended Zambezi River, Batoka Gorge, and Victoria Falls aerial expedition",
      category: ExperienceCategory.AIR,
      destinationId: victoriaFalls.id,
      priceCents: 37000,
      durationLabel: "25 minutes flight (~1.5 hrs door-to-door)",
      durationHours: 1.5,
      intensity: ActivityIntensity.RELAXED,
      familySuitable: true,
      accessibleFriendly: true,
      minAge: 0,
      departureSchedule: "Morning and late-afternoon flights daily (weather permitting)",
      seasonalAvailability: "Year-round",
      shortDescription:
        "Double your time aloft—combining the iconic Victoria Falls orbits with a sweeping flight deep down Batoka Gorge and over Zambezi National Park.",
      overview:
        "Designed for photographers and travellers who want the complete aerial story of the Zambezi, this 25-minute extended flight sweeps over Victoria Falls before tracing the twisting basalt walls of Batoka Gorge and skimming across wildlife-rich islands of Zambezi National Park.",
      whySpecial:
        "Combines waterfall grandeur, deep gorge geology, and aerial wildlife spotting in one unhurried flight.",
      highlights: [
        "Extended scenic loop down the Batoka Gorge rapids",
        "Low-level wildlife viewing flight over Zambezi National Park islands",
        "Dual-direction orbits over Victoria Falls for every seat",
      ],
      timeline: [
        { time: "T-30 min", detail: "Transfer from Victoria Falls hotel to helipad" },
        { time: "Flight (25 min)", detail: "Victoria Falls orbits, Batoka Gorge sweep, and Zambezi Park loop" },
        { time: "T+20 min", detail: "Return hotel transfer" },
      ],
      inclusions: [
        "25-minute extended helicopter flight",
        "Return transfers from Victoria Falls town hotels",
        "Pilot commentary and safety briefing",
      ],
      exclusions: [
        "Aviation & National Parks surcharge (confirmed on quotation)",
        "Optional personal media USB",
      ],
      practicalInfo:
        "Cameras and phones must have wrist straps or remain secure inside the cabin. Subject to weather and Civil Aviation safety minimums.",
      motivations: ["wildlife", "adventure", "romance", "luxury"],
      featuredImage: "/images/air-helicopter-falls.jpg",
      isFeatured: true,
      sortOrder: 2,
    },
    {
      slug: "white-water-rafting",
      title: "White Water Rafting",
      subtitle: "World-class Grade IV–V rapids through the basalt Batoka Gorge",
      category: ExperienceCategory.WATER,
      destinationId: victoriaFalls.id,
      priceCents: 21000,
      durationLabel: "Full day (~07:30 – 15:30)",
      durationHours: 7.5,
      intensity: ActivityIntensity.ADVENTUROUS,
      familySuitable: false,
      accessibleFriendly: false,
      minAge: 15,
      departureSchedule: "Morning departure (~07:30) subject to Zambezi river water levels",
      seasonalAvailability: "Low water (Aug–Dec) & High water (Jan–Feb, Jun–Jul); closed at peak flood (~Mar–May)",
      shortDescription:
        "Tackle legendary Zambezi rapids inside towering basalt canyon walls with seasoned river guides and safety kayakers.",
      overview:
        "Below Victoria Falls, the Zambezi funnels into the narrow Batoka Gorge, creating one of the most thrilling commercially rafted stretches on Earth. Led by certified river guides and accompanied by safety kayakers, you'll navigate big-volume drops, calm canyon pools, and enjoy a cliff-top lunch overlooking the river.",
      whySpecial:
        "Warm river water, dramatic 200-metre basalt cliffs, and iconic named rapids immediately downstream of a Natural Wonder.",
      highlights: [
        "Guided navigation of iconic Batoka Gorge rapids",
        "Dedicated safety kayakers accompanying every raft",
        "Riverside refreshments and post-rafting lunch included",
      ],
      timeline: [
        { time: "07:30", detail: "Victoria Falls pickup and safety gear fitting" },
        { time: "08:30", detail: "Steep gorge trail descent to the launch eddy" },
        { time: "09:15 – 14:00", detail: "Guided rafting run through Batoka Gorge rapids" },
        { time: "14:30", detail: "Gorge hike out, warm lunch, and return transfer" },
      ],
      inclusions: [
        "Certified river guide, helmet, life jacket, and paddle",
        "Return transfers from Victoria Falls",
        "Light lunch and refreshments after the hike out",
      ],
      exclusions: [
        "National Parks river usage fee (confirmed at booking)",
        "Action photo/video package",
      ],
      practicalInfo:
        "Minimum age 15 (standard operator rule). Requires good physical fitness for paddling and the steep gorge climb-out. Wear secure river sandals or trainers.",
      motivations: ["adventure"],
      featuredImage: "/images/exp-rafting-gorge.jpg",
      isFeatured: true,
      sortOrder: 3,
    },
    {
      slug: "jetboat",
      title: "Jetboat",
      subtitle: "High-speed twists and spray through the Zambezi canyon",
      category: ExperienceCategory.WATER,
      destinationId: victoriaFalls.id,
      priceCents: 17000,
      durationLabel: "Half day (~2.5 hours total)",
      durationHours: 2.5,
      intensity: ActivityIntensity.ADVENTUROUS,
      familySuitable: false,
      accessibleFriendly: false,
      minAge: 12,
      departureSchedule: "Morning and afternoon slots (river level dependent)",
      seasonalAvailability: "Seasonal based on Zambezi gorge water levels",
      shortDescription:
        "Carve through Batoka Gorge rapids aboard a twin-engine aluminum jetboat piloted by specialist canyon captains.",
      overview:
        "Feel the raw pulse of the Zambezi without lifting a paddle. Purpose-built twin-jet boats skim over boulders and surge through churning canyon bends inside Batoka Gorge, pairing high-speed 360-degree spins with moments drifting beneath towering cliff faces.",
      whySpecial:
        "Delivers fast-paced Batoka Gorge river thrills in a shorter half-day window.",
      highlights: [
        "Purpose-built high-thrust canyon jetboat",
        "360-degree spins and rapid runs beneath Batoka cliffs",
        "Ideal half-day adrenaline option",
      ],
      timeline: [
        { time: "Pickup", detail: "Hotel transfer to Batoka Gorge rim" },
        { time: "Descent & Briefing", detail: "Trail descent to river jetty and safety briefing" },
        { time: "Jetboat Run", detail: "Guided high-speed canyon runs and photo stops" },
        { time: "Return", detail: "Ascent and return transfer to hotel" },
      ],
      inclusions: [
        "Guided jetboat expedition",
        "Life jacket, helmet, and waterproof splash gear",
        "Return Victoria Falls transfers",
      ],
      exclusions: ["National Parks river fee", "Personal photography package"],
      practicalInfo:
        "Minimum age guidelines apply (typically 12+); guests must be comfortable walking steep gorge paths or using available gorge access.",
      motivations: ["adventure"],
      featuredImage: "/images/exp-rafting-gorge.jpg",
      isFeatured: false,
      sortOrder: 4,
    },
    {
      slug: "sunset-cruise",
      title: "Sunset Cruise",
      subtitle: "Unwind on the calm upper Zambezi as Africa's sky turns amber",
      category: ExperienceCategory.WATER,
      destinationId: victoriaFalls.id,
      priceCents: 7000,
      durationLabel: "2.5 hours (late afternoon)",
      durationHours: 2.5,
      intensity: ActivityIntensity.RELAXED,
      familySuitable: true,
      accessibleFriendly: true,
      minAge: 0,
      departureSchedule: "Daily ~16:00 (winter) / 16:30 (summer)",
      seasonalAvailability: "Year-round",
      shortDescription:
        "Drift above the lip of the Falls with cool drinks, light snacks, hippo sightings, and sunset reflections over the Zambezi.",
      overview:
        "A timeless Victoria Falls ritual. Boarding upstream of the rapids, your riverboat glides past palm-fringed islands where elephants swim between banks, hippos surface in gilded channels, and fish eagles call from overhanging figs while the sun dips behind the Zambezi horizon.",
      whySpecial:
        "Effortless, atmospheric, and suitable for every age—capturing the calm majesty of the upper river before it reaches the Falls.",
      highlights: [
        "Scenic upper-Zambezi river navigation above the Falls",
        "Frequent hippo, crocodile, elephant, and bird sightings",
        "Included sunset drinks and finger snacks on board",
      ],
      timeline: [
        { time: "15:45", detail: "Hotel pickup in Victoria Falls" },
        { time: "16:15", detail: "Boarding and departure into upper Zambezi channels" },
        { time: "17:45", detail: "Golden-hour drift with sundowners" },
        { time: "18:30", detail: "Disembark and return transfer" },
      ],
      inclusions: [
        "2-hour upper Zambezi sunset cruise",
        "Selection of local beverages and light snacks",
        "Return Victoria Falls hotel transfers",
      ],
      exclusions: [
        "Zambezi National Park river usage fee (confirmed at booking)",
        "Premium imported spirits",
      ],
      practicalInfo:
        "Bring a light jacket in winter months (May–August) as river breezes cool down quickly after sunset.",
      motivations: ["wildlife", "romance", "family", "luxury"],
      featuredImage: "/images/water-zambezi-sunset.jpg",
      isFeatured: true,
      sortOrder: 5,
    },
    {
      slug: "luxury-cruise",
      title: "Luxury Cruise",
      subtitle: "Spacious upper-deck cruising with elevated hospitality and drinks",
      category: ExperienceCategory.WATER,
      destinationId: victoriaFalls.id,
      priceCents: 12000,
      durationLabel: "2.5 hours (late afternoon)",
      durationHours: 2.5,
      intensity: ActivityIntensity.RELAXED,
      familySuitable: true,
      accessibleFriendly: true,
      minAge: 0,
      departureSchedule: "Daily late-afternoon departure",
      seasonalAvailability: "Year-round",
      shortDescription:
        "Settle into cushioned lounge decks for an intimate, service-led Zambezi sunset with curated canapés and premium refreshments.",
      overview:
        "Designed for travellers seeking unhurried comfort, the Luxury Cruise offers fewer guests, refined lounge seating, attentive deck service, and thoughtful gourmet bites as your captain navigates quiet wildlife channels along Zambezi National Park.",
      whySpecial:
        "Generous deck space and elevated table service turn a classic river cruise into a boutique floating lounge.",
      highlights: [
        "Spacious luxury lounge deck with limited passenger capacity",
        "Curated hot and cold gourmet canapés",
        "Premium local wines, cocktails, and soft drinks",
      ],
      timeline: [
        { time: "15:45", detail: "Complimentary Victoria Falls hotel transfer" },
        { time: "16:15", detail: "Welcome drink and departure onto upper Zambezi" },
        { time: "17:30", detail: "Canapé service during sunset wildlife drift" },
        { time: "18:45", detail: "Return to jetty and hotel transfer" },
      ],
      inclusions: [
        "Luxury deck sunset cruise",
        "Gourmet canapés and premium local bar selection",
        "Return transfers within Victoria Falls",
      ],
      exclusions: ["National Parks river usage fee"],
      practicalInfo:
        "Ideal for honeymoons, celebrations, and photography enthusiasts wanting extra elbow room.",
      motivations: ["romance", "luxury", "wildlife"],
      featuredImage: "/images/water-zambezi-sunset.jpg",
      isFeatured: false,
      sortOrder: 6,
    },
    {
      slug: "dinner-cruise",
      title: "Dinner Cruise",
      subtitle: "Multi-course freshly prepared dining beneath starlit Zambezi skies",
      category: ExperienceCategory.WATER,
      destinationId: victoriaFalls.id,
      priceCents: 13500,
      durationLabel: "3 hours (sunset into evening)",
      durationHours: 3,
      intensity: ActivityIntensity.RELAXED,
      familySuitable: true,
      accessibleFriendly: true,
      minAge: 0,
      departureSchedule: "Evening departure ~16:30 returning ~20:00",
      seasonalAvailability: "Year-round",
      shortDescription:
        "Transition from golden-hour wildlife viewing to a freshly plated multi-course dinner on the tranquil waters of the Zambezi.",
      overview:
        "Combine the magic of a Zambezi sunset cruise with an atmospheric evening meal on the water. After watching the sky fade over Zambezi National Park, soft lanterns illuminate your table for a freshly prepared multi-course dinner accompanied by the sounds of the river at night.",
      whySpecial:
        "Two signature Victoria Falls evening rituals—sundowner wildlife drifting and relaxed riverside dining—woven seamlessly into one.",
      highlights: [
        "Sunset wildlife cruise followed by sit-down evening dinner",
        "Freshly prepared multi-course menu with dietary options",
        "Lantern-lit upper-Zambezi dining atmosphere",
      ],
      timeline: [
        { time: "16:00", detail: "Hotel pickup and jetty transfer" },
        { time: "16:30", detail: "Sunset cruise segment with welcome drinks" },
        { time: "18:15", detail: "Seated multi-course dinner under the stars" },
        { time: "20:00", detail: "Return transfer to hotel" },
      ],
      inclusions: [
        "3-hour sunset & dinner river cruise",
        "Multi-course dinner and selected beverages",
        "Return Victoria Falls transfers",
      ],
      exclusions: ["National Parks river fee", "Specialty cellar wines"],
      practicalInfo: "Please note dietary requirements (vegetarian, vegan, allergies) at least 24 hours in advance.",
      motivations: ["romance", "luxury", "culture"],
      featuredImage: "/images/water-zambezi-sunset.jpg",
      isFeatured: false,
      sortOrder: 7,
    },
    {
      slug: "full-day-chobe-trip",
      title: "Full Day Chobe Trip",
      subtitle: "Cross-border Chobe River boat safari and afternoon 4x4 game drive in Botswana",
      category: ExperienceCategory.LAND,
      destinationId: chobePark.id,
      priceCents: 21000,
      durationLabel: "Full day (~07:00 – 17:30)",
      durationHours: 10.5,
      intensity: ActivityIntensity.MODERATE,
      familySuitable: true,
      accessibleFriendly: false,
      minAge: 4,
      departureSchedule: "Daily departure ~07:00 from Victoria Falls",
      seasonalAvailability: "Year-round (peak elephant herds May–Oct)",
      shortDescription:
        "Cross into Botswana for one of southern Africa's richest wildlife days—combining a Chobe River cruise, riverside lunch, and afternoon 4x4 safari.",
      overview:
        "Widely celebrated as a highlight of any Victoria Falls stay, our Full Day Chobe Trip takes you across the Kazungula border into Botswana's famed Chobe National Park. Spend the morning cruising the Chobe River right beside swimming elephants and basking crocodiles, enjoy a relaxed lodge lunch, and head into the park by open 4x4 for afternoon big-game viewing.",
      whySpecial:
        "Lets you experience Africa's largest elephant sanctuary from both water and land in a single seamless cross-border day.",
      highlights: [
        "Morning Chobe River boat safari along elephant-lined banks",
        "Buffet lunch at a riverside lodge in Kasane",
        "Afternoon 4x4 game drive through Chobe National Park",
        "Assisted Kazungula border crossing from Victoria Falls",
      ],
      timeline: [
        { time: "07:00", detail: "Victoria Falls pickup and transfer to Kazungula border" },
        { time: "09:30", detail: "Morning Chobe River boat cruise" },
        { time: "12:30", detail: "Lunch at a Kasane riverfront lodge" },
        { time: "13:45", detail: "Afternoon open 4x4 game drive in Chobe NP" },
        { time: "16:30 – 17:30", detail: "Border crossing and return to Victoria Falls" },
      ],
      inclusions: [
        "Return road transfers between Victoria Falls and Kazungula/Kasane",
        "Morning Chobe River boat cruise & afternoon 4x4 game drive",
        "Lunch and local non-alcoholic refreshments",
        "Chobe National Park entrance fees",
      ],
      exclusions: [
        "Passport/visa fees for Zimbabwe re-entry or Botswana entry if applicable",
        "Personal gratuities",
      ],
      practicalInfo:
        "Original valid passport is mandatory. Check visa eligibility for both Botswana and Zimbabwe (multi-entry or KAZA UNIVISA where applicable) before travel.",
      motivations: ["wildlife", "family", "culture"],
      featuredImage: "/images/dest-chobe-botswana.jpg",
      isFeatured: true,
      sortOrder: 8,
    },
    {
      slug: "cheetah-walk",
      title: "Cheetah Walk",
      subtitle: "Guided bush walk observing semi-habituated cheetahs on foot",
      category: ExperienceCategory.LAND,
      destinationId: victoriaFalls.id,
      priceCents: 20000,
      durationLabel: "Half day (~2.5 hours)",
      durationHours: 2.5,
      intensity: ActivityIntensity.MODERATE,
      familySuitable: false,
      accessibleFriendly: false,
      minAge: 14,
      departureSchedule: "Early morning or late afternoon departures",
      seasonalAvailability: "Year-round",
      shortDescription:
        "Walk quietly alongside experienced wildlife handlers to observe cheetahs in natural bushland and learn about conservation challenges.",
      overview:
        "Accompanied by knowledgeable handlers in a private Victoria Falls wildlife reserve, this walking experience brings you into natural savannah habitat to watch cheetahs move, scan the horizon, and exhibit natural behaviour up close—paired with detailed ecological insight.",
      whySpecial:
        "Rare close-range appreciation of the world's fastest land mammal in open bushland.",
      highlights: [
        "Guided bush walk led by specialist wildlife handlers",
        "Educational briefing on cheetah biology and conservation",
        "Refreshments and return Victoria Falls transfers",
      ],
      timeline: [
        { time: "Pickup", detail: "Hotel pickup and transfer to reserve" },
        { time: "Briefing", detail: "Detailed safety rules and walking etiquette" },
        { time: "Bush Walk", detail: "Guided observation walk in natural terrain" },
        { time: "Return", detail: "Light refreshments and hotel drop-off" },
      ],
      inclusions: [
        "Guided cheetah walk with specialist handlers",
        "Safety briefing and refreshments",
        "Return Victoria Falls transfers",
      ],
      exclusions: ["Conservation/park surcharge where applicable", "Personal tips"],
      practicalInfo:
        "Minimum age and height guidelines enforced strictly for safety (confirmed at enquiry). Closed walking shoes and neutral clothing required.",
      motivations: ["wildlife", "adventure"],
      featuredImage: "/images/land-zambezi-wildlife.jpg",
      isFeatured: false,
      sortOrder: 9,
    },
    {
      slug: "lion-walk",
      title: "Lion Walk",
      subtitle: "Specialist-led walking encounter in a private wildlife sanctuary",
      category: ExperienceCategory.LAND,
      destinationId: victoriaFalls.id,
      priceCents: 20000,
      durationLabel: "Half day (~3 hours)",
      durationHours: 3,
      intensity: ActivityIntensity.MODERATE,
      familySuitable: false,
      accessibleFriendly: false,
      minAge: 15,
      departureSchedule: "Morning (~06:30) and afternoon (~15:00) sessions",
      seasonalAvailability: "Year-round",
      shortDescription:
        "Venture into a private sanctuary with trained handlers to observe young lions roaming through natural Zimbabwean woodland.",
      overview:
        "Led by experienced guides and lion handlers, guests follow strict safety protocols on foot through a private Victoria Falls reserve while observing lion behaviour, pride dynamics, and predator ecology at close quarters.",
      whySpecial:
        "Offers an unforgettable ground-level perspective on Africa's apex feline under close handler supervision.",
      highlights: [
        "Comprehensive pre-walk safety and behaviour briefing",
        "Guided sanctuary walk with experienced handlers",
        "Light refreshments and return Victoria Falls transfers",
      ],
      timeline: [
        { time: "T-30 min", detail: "Transfer from Victoria Falls hotel to sanctuary" },
        { time: "Briefing", detail: "Safety rules and walking stick instruction" },
        { time: "Walk", detail: "Guided lion walk through private bush reserve" },
        { time: "Finish", detail: "Refreshments and hotel return" },
      ],
      inclusions: [
        "Guided lion walk experience",
        "Safety briefing and light refreshments",
        "Return transfers within Victoria Falls",
      ],
      exclusions: ["Reserve/conservation fee if separate", "Optional photo package"],
      practicalInfo:
        "Strict minimum age (15+) and minimum height (1.5m) safety requirements apply; confirmed prior to booking.",
      motivations: ["wildlife", "adventure"],
      featuredImage: "/images/day-game-drive.jpg",
      isFeatured: false,
      sortOrder: 10,
    },
    {
      slug: "elephant-encounter",
      title: "Elephant Encounter",
      subtitle: "Respectful interaction and educational time with rescued sanctuary elephants",
      category: ExperienceCategory.LAND,
      destinationId: victoriaFalls.id,
      priceCents: 21000,
      durationLabel: "Half day (~2.5–3 hours)",
      durationHours: 2.5,
      intensity: ActivityIntensity.RELAXED,
      familySuitable: true,
      accessibleFriendly: true,
      minAge: 4,
      departureSchedule: "Morning and mid-afternoon sanctuary sessions",
      seasonalAvailability: "Year-round",
      shortDescription:
        "Meet rescued elephants in a peaceful sanctuary setting, learning about their care, physiology, and conservation stories.",
      overview:
        "Spend meaningful, unhurried time alongside experienced sanctuary caregivers learning how orphaned and rescued elephants are rehabilitated and cared for in Victoria Falls. Observe the herd up close, learn individual elephant stories, and share refreshments overlooking the bush.",
      whySpecial:
        "Deeply personal, educational, and non-riding—centred on elephant welfare and human connection.",
      highlights: [
        "Educational presentation on elephant biology and rescue work",
        "Close-range respectful observation and photography",
        "Refreshments and return transfers included",
      ],
      timeline: [
        { time: "Pickup", detail: "Victoria Falls hotel pickup" },
        { time: "Introduction", detail: "Meet sanctuary handlers and learn herd history" },
        { time: "Encounter", detail: "Close-range educational elephant observation" },
        { time: "Refreshments", detail: "Tea/coffee or sundowners before hotel return" },
      ],
      inclusions: [
        "Guided elephant sanctuary encounter",
        "Light refreshments",
        "Return transfers in Victoria Falls",
      ],
      exclusions: ["Optional donation or sanctuary photo print"],
      practicalInfo: "Children must remain supervised by a parent or guardian at all times.",
      motivations: ["wildlife", "family", "culture"],
      featuredImage: "/images/land-zambezi-wildlife.jpg",
      isFeatured: false,
      sortOrder: 11,
    },
    {
      slug: "game-drive-zambezi-np",
      title: "Game Drive (Zambezi National Park)",
      subtitle: "Open 4x4 wildlife exploration along the Zambezi Riverfront and bush tracks",
      category: ExperienceCategory.LAND,
      destinationId: zambeziPark.id,
      priceCents: 10500,
      durationLabel: "3.5 hours (morning or afternoon)",
      durationHours: 3.5,
      intensity: ActivityIntensity.RELAXED,
      familySuitable: true,
      accessibleFriendly: false,
      minAge: 0,
      departureSchedule: "Morning (~06:00) and afternoon (~15:00) drives daily",
      seasonalAvailability: "Year-round",
      shortDescription:
        "Venture into Zambezi National Park by open 4x4 safari vehicle with a licensed local guide tracking elephant, buffalo, sable, and lion.",
      overview:
        "Only minutes upstream from Victoria Falls town, Zambezi National Park opens into palm-fringed riverbanks and mopane woodland. Your licensed Zimbabwean guide interprets fresh tracks, bird calls, and herd movements while stopping beside quiet waterholes and river bends for coffee or sundowners.",
      whySpecial:
        "True big-game safari territory right on Victoria Falls' doorstep—ideal when time is short or as part of a multi-day itinerary.",
      highlights: [
        "Open-sided 4x4 safari vehicle with elevated viewing",
        "Licensed professional Zimbabwean safari guide",
        "Morning coffee/tea or afternoon sundowner refreshments",
      ],
      timeline: [
        { time: "06:00 / 15:00", detail: "Hotel pickup and transfer into Zambezi National Park" },
        { time: "Game Drive", detail: "3 hours exploring riverine loops and interior vleis" },
        { time: "Bush Stop", detail: "Tea/coffee or sundowners along the Zambezi" },
        { time: "09:30 / 18:30", detail: "Return transfer to Victoria Falls hotel" },
      ],
      inclusions: [
        "Open 4x4 guided game drive",
        "Refreshments and light snacks",
        "Return Victoria Falls transfers",
      ],
      exclusions: ["Zambezi National Park conservation entry fee (confirmed at booking)"],
      practicalInfo: "Early mornings from May to August can be chilly in an open vehicle; pack a warm layer.",
      motivations: ["wildlife", "family", "romance"],
      featuredImage: "/images/day-game-drive.jpg",
      isFeatured: true,
      sortOrder: 12,
    },
    {
      slug: "guided-victoria-falls-tour",
      title: "Guided Victoria Falls Tour",
      subtitle: "Expert walking journey through all sixteen viewpoints of the Falls Rainforest",
      category: ExperienceCategory.LAND,
      destinationId: victoriaFalls.id,
      priceCents: 7000,
      durationLabel: "2–2.5 hours",
      durationHours: 2.5,
      intensity: ActivityIntensity.RELAXED,
      familySuitable: true,
      accessibleFriendly: true,
      minAge: 0,
      departureSchedule: "Morning (~08:00) and afternoon (~14:30) daily",
      seasonalAvailability: "Year-round",
      shortDescription:
        "Walk the mist-shrouded rainforest trails with a knowledgeable local guide uncovering the geology, history, and living ecology of Mosi-oa-Tunya.",
      overview:
        "Seeing Victoria Falls with a dedicated local guide transforms a walk into a story. Tracing the paved pathways along the Zimbabwean edge of the gorge, your guide shares the geological forces shaping the eight gorges, local Tonga heritage, Livingstone's arrival, and rare flora thriving in perpetual spray.",
      whySpecial:
        "Essential orientation to Victoria Falls—combining deep local storytelling with the best seasonal photography angles.",
      highlights: [
        "Guided walk across the iconic rainforest viewpoints",
        "Rich geological, cultural, and historical interpretation",
        "Rain ponchos provided during high-water spray season",
      ],
      timeline: [
        { time: "Pickup", detail: "Victoria Falls hotel pickup" },
        { time: "Rainforest Walk", detail: "2 hours exploring Devil's Cataract to Danger Point" },
        { time: "Craft Stop (opt.)", detail: "Optional visit to local craft market or Falls Bridge viewpoint" },
        { time: "Return", detail: "Return transfer to hotel" },
      ],
      inclusions: [
        "Licensed local Victoria Falls walking guide",
        "Raincoat/poncho during high-water months",
        "Return Victoria Falls hotel transfers",
      ],
      exclusions: ["Victoria Falls National Park entrance fee (payable at gate or quoted on request)"],
      practicalInfo:
        "Paths can be slick with spray between February and June; wear gripped walking shoes and waterproof phone pouches.",
      motivations: ["culture", "family", "wildlife", "romance"],
      featuredImage: "/images/hero-victoria-falls.jpg",
      isFeatured: true,
      sortOrder: 13,
    },
    {
      slug: "bird-watching",
      title: "Bird Watching",
      subtitle: "Peaceful guided bird watching along the Zambezi riverbed and scenic riverbanks",
      category: ExperienceCategory.LAND,
      destinationId: zambeziPark.id,
      priceCents: 12500,
      durationLabel: "3.5–4 hours (early morning)",
      durationHours: 3.5,
      intensity: ActivityIntensity.RELAXED,
      familySuitable: true,
      accessibleFriendly: false,
      minAge: 8,
      departureSchedule: "Early morning (~06:00) for peak avian activity",
      seasonalAvailability: "Year-round (migrants Nov–Apr)",
      shortDescription:
        "Discover diverse bird species in their natural habitat along the peaceful Zambezi riverbed, surrounded by tranquil wilderness and scenic river views.",
      overview:
        "Unwind along the tranquil Zambezi riverbed on a guided bird watching excursion designed for nature lovers and avid birders alike. Accompanied by a specialist local guide, you will discover a rich variety of resident and migratory bird species thriving in their natural riverine habitat—from African Fish Eagles and vivid bee-eaters to waterbirds gliding across calm shallows—while enjoying peaceful surroundings and sweeping, scenic river views.",
      whySpecial:
        "Combines rich riverbed birdlife in its natural habitat with unhurried stillness and panoramic Zambezi river scenery.",
      highlights: [
        "Guided bird watching along the Zambezi riverbed and tranquil riverbanks",
        "Discover diverse resident and migratory bird species in their natural habitat",
        "Peaceful wilderness surroundings paired with scenic river views",
        "Morning refreshments and expert local ornithological interpretation",
      ],
      timeline: [
        { time: "06:00", detail: "Early hotel pickup for the peaceful dawn chorus along the river" },
        { time: "06:30 – 09:00", detail: "Guided bird watching along the Zambezi riverbed and scenic riverbanks" },
        { time: "09:15", detail: "Return transfer to your Victoria Falls accommodation" },
      ],
      inclusions: [
        "Specialist birding guide",
        "Tea, coffee, and bottled water",
        "Return Victoria Falls transfers",
      ],
      exclusions: ["National Parks conservation fee if entering park", "Personal binoculars"],
      practicalInfo: "Bring personal binoculars (8x42 or 10x42 recommended) and neutral clothing.",
      motivations: ["wildlife", "culture"],
      featuredImage: "/images/Experiences/Bird Watching/Birdwatching-Cruise-1.jpg",
      isFeatured: true,
      sortOrder: 0,
    },
    {
      slug: "gorge-swing",
      title: "Gorge Swing",
      subtitle: "70-metre freefall and giant pendulum arc over Batoka Gorge",
      category: ExperienceCategory.LAND,
      destinationId: victoriaFalls.id,
      priceCents: 16000,
      durationLabel: "Half day (~2 hours)",
      durationHours: 2,
      intensity: ActivityIntensity.ADVENTUROUS,
      familySuitable: false,
      accessibleFriendly: false,
      minAge: 10,
      departureSchedule: "Morning and afternoon adventure sessions",
      seasonalAvailability: "Year-round",
      shortDescription:
        "Step off the Batoka Gorge rim into a heart-stopping 70-metre freefall before arcing across the canyon high above the Zambezi.",
      overview:
        "Suspended above the roaring rapids of the Batoka Gorge, the Gorge Swing pairs an upright jump with a breathtaking pendulum swing across the chasm. Engineered to international safety standards with dual redundant harnesses, solo and tandem options are available.",
      whySpecial:
        "Pure vertical exhilaration framed by 120-metre basalt cliffs—an iconic Victoria Falls milestone.",
      highlights: [
        "70-metre freefall transitioning into a 95-metre canyon pendulum",
        "Solo or tandem swing configurations",
        "Spectacular Batoka Gorge lookout deck",
      ],
      timeline: [
        { time: "T-30 min", detail: "Transfer to Batoka Gorge adventure base" },
        { time: "Briefing", detail: "Harness fitting and jump safety check" },
        { time: "Jump", detail: "Gorge swing leap and recovery winch back to rim" },
        { time: "Return", detail: "Return hotel transfer" },
      ],
      inclusions: [
        "Single gorge swing experience",
        "Certified jump crew and full safety harness",
        "Return Victoria Falls hotel transfers",
      ],
      exclusions: ["Action video/photo package", "Park access fee if applicable"],
      practicalInfo: "Closed shoes required. Weight limits (min ~35 kg, max ~130 kg) apply for harness safety.",
      motivations: ["adventure"],
      featuredImage: "/images/exp-gorge-adrenaline.jpg",
      isFeatured: false,
      sortOrder: 15,
    },
    {
      slug: "zipline",
      title: "Zipline",
      subtitle: "Glide 425 metres across Batoka Gorge at speeds up to 106 km/h",
      category: ExperienceCategory.LAND,
      destinationId: victoriaFalls.id,
      priceCents: 12000,
      durationLabel: "Half day (~2 hours)",
      durationHours: 2,
      intensity: ActivityIntensity.ADVENTUROUS,
      familySuitable: true,
      accessibleFriendly: false,
      minAge: 10,
      departureSchedule: "Multiple daily sessions",
      seasonalAvailability: "Year-round",
      shortDescription:
        "Soar horizontally across the Batoka Gorge suspended 120 metres above the winding Zambezi River.",
      overview:
        "Offering the thrill of flight without a vertical bungee plunge, the Victoria Falls Zipline launches you smoothly across a 425-metre steel cable spanning the Batoka Gorge. Watch the turquoise Zambezi rush below as you glide toward the opposite cliff face.",
      whySpecial:
        "Accessible adrenaline that delivers sweeping canyon views with a smooth cable launch.",
      highlights: [
        "425-metre cable span high above the Zambezi River",
        "Solo or tandem flight options",
        "Professional safety rigging and gorge deck access",
      ],
      timeline: [
        { time: "T-30 min", detail: "Transfer from Victoria Falls hotel to gorge platform" },
        { time: "Rigging", detail: "Harness fitting and launch briefing" },
        { time: "Flight", detail: "High-speed zipline glide across Batoka Gorge" },
        { time: "Return", detail: "Walk back to deck and hotel transfer" },
      ],
      inclusions: [
        "Zipline flight across Batoka Gorge",
        "Safety gear and certified crew",
        "Return Victoria Falls transfers",
      ],
      exclusions: ["Photo/video keepsake package"],
      practicalInfo: "Wear comfortable shorts or trousers suitable for a seated harness and closed shoes.",
      motivations: ["adventure", "family"],
      featuredImage: "/images/exp-gorge-adrenaline.jpg",
      isFeatured: false,
      sortOrder: 16,
    },
    {
      slug: "boma-dinner",
      title: "Boma Dinner",
      subtitle: "Vibrant Zimbabwean cultural feast, traditional storytelling, and interactive drumming",
      category: ExperienceCategory.LAND,
      destinationId: victoriaFalls.id,
      priceCents: 8000,
      durationLabel: "Evening (~19:00 – 22:00)",
      durationHours: 3,
      intensity: ActivityIntensity.RELAXED,
      familySuitable: true,
      accessibleFriendly: true,
      minAge: 0,
      departureSchedule: "Nightly from 19:00",
      seasonalAvailability: "Year-round",
      shortDescription:
        "Celebrate Zimbabwean hospitality with a four-course traditional feast, local dance, face painting, and a joyful communal drum circle.",
      overview:
        "More than a meal, The Boma Dinner is an energetic celebration of Zimbabwean culture. Upon arrival you are greeted with traditional ceremonial hand-washing, sample local specialities from wood-fired braais and potjie cauldrons, and join drummers around the open fire beneath a canopy of stars.",
      whySpecial:
        "Brings music, culinary heritage, and infectious warmth together for couples, families, and groups alike.",
      highlights: [
        "Four-course feast blending Zimbabwean dishes and international grill favourites",
        "Live traditional dance performances and interactive djembe drumming",
        "Warm open-air courtyard ambiance with return transfers",
      ],
      timeline: [
        { time: "18:45", detail: "Hotel pickup in Victoria Falls" },
        { time: "19:15", detail: "Traditional welcome, chitenge wrap, and starters" },
        { time: "20:00", detail: "Braai feast and cultural dance performance" },
        { time: "21:00", detail: "Interactive communal drumming session" },
        { time: "22:00", detail: "Return hotel transfer" },
      ],
      inclusions: [
        "Four-course cultural dinner",
        "Interactive drumming & live cultural entertainment",
        "Return Victoria Falls hotel transfers",
      ],
      exclusions: ["Beverages (cash/card bar available)", "Personal gratuities"],
      practicalInfo: "Vegetarian and dietary alternatives are readily available; notify us on booking.",
      motivations: ["culture", "family"],
      featuredImage: "/images/exp-boma-culture.jpg",
      isFeatured: true,
      sortOrder: 17,
    },
  ];

  const experienceMap = new Map<string, string>();
  const destinationSlugMap = new Map<string, string>([
    ["victoria-falls", victoriaFalls.id],
    ["zambezi-national-park", zambeziPark.id],
    ["chobe-national-park", chobePark.id],
  ]);

  const legacyPlaceholderImages = new Set([
    "/images/air-helicopter-falls.jpg",
    "/images/exp-rafting-gorge.jpg",
    "/images/water-zambezi-sunset.jpg",
    "/images/dest-chobe-botswana.jpg",
    "/images/land-zambezi-wildlife.jpg",
    "/images/day-game-drive.jpg",
    "/images/hero-victoria-falls.jpg",
    "/images/exp-gorge-adrenaline.jpg",
  ]);

  for (const exp of experiencesSeed) {
    const media = EXPERIENCE_MEDIA_MAP[exp.slug];
    const pricing = EXPERIENCE_PRICING_CATALOG[exp.slug];
    const featuredImage = media?.featuredImage || exp.featuredImage;
    const galleryImages = media?.galleryImages || [exp.featuredImage];
    const destId =
      pricing?.destinationSlugOverride
        ? destinationSlugMap.get(pricing.destinationSlugOverride) || exp.destinationId
        : exp.destinationId;

    const commonPricingData = pricing
      ? {
          destinationId: destId,
          supplierId: pricing.supplierId,
          supplierProductCode: pricing.supplierProductCode,
          operatorName: pricing.operatorName,
          sourceUrl: pricing.sourceUrl,
          priceCents: pricing.priceCents,
          rackRateCents: pricing.rackRateCents,
          approvedSellingPriceCents: pricing.approvedSellingPriceCents,
          priceDisplayMode: pricing.priceDisplayMode,
          priceRangeMaxCents: pricing.priceRangeMaxCents ?? null,
          pricingModel: pricing.pricingModel,
          statutoryFeeCents: pricing.statutoryFeeCents,
          compulsoryFeesConfirmed: pricing.compulsoryFeesConfirmed,
          feeBreakdownNote: pricing.feeBreakdownNote,
          optionalChargesNote: pricing.optionalChargesNote ?? null,
          pricingNote: pricing.pricingNote,
          residencyPricing: pricing.residencyPricing ?? undefined,
          promoPriceCents: pricing.promoPriceCents ?? null,
          promoValidFrom: pricing.promoValidFrom ? new Date(pricing.promoValidFrom) : null,
          promoValidTo: pricing.promoValidTo ? new Date(pricing.promoValidTo) : null,
          promoLabel: pricing.promoLabel ?? null,
          rateValidFrom: new Date(pricing.rateValidFrom),
          rateValidTo: new Date(pricing.rateValidTo),
          pricingVerifiedAt: new Date(pricing.pricingVerifiedAt),
          pricingApprovalStatus: pricing.pricingApprovalStatus,
          verificationStatus: pricing.verificationStatus,
          internalNotes: pricing.internalNotes,
          bookingMode: BookingMode.ASSISTED,
          ...(typeof pricing.minGroupSize === "number"
            ? { minGroupSize: pricing.minGroupSize }
            : {}),
          ...(typeof pricing.minAge === "number" ? { minAge: pricing.minAge } : {}),
          ...(pricing.durationLabel ? { durationLabel: pricing.durationLabel } : {}),
          ...(typeof pricing.durationHours === "number"
            ? { durationHours: pricing.durationHours }
            : {}),
          ...(pricing.subtitleOverride ? { subtitle: pricing.subtitleOverride } : {}),
          ...(pricing.shortDescriptionOverride
            ? { shortDescription: pricing.shortDescriptionOverride }
            : {}),
          ...(pricing.overviewOverride ? { overview: pricing.overviewOverride } : {}),
          ...(pricing.practicalInfoOverride
            ? { practicalInfo: pricing.practicalInfoOverride }
            : {}),
          ...(pricing.inclusionsOverride ? { inclusions: pricing.inclusionsOverride } : {}),
          ...(pricing.exclusionsOverride ? { exclusions: pricing.exclusionsOverride } : {}),
        }
      : {};

    const existing = await prisma.experience.findUnique({
      where: { slug: exp.slug },
      select: {
        id: true,
        featuredImage: true,
      },
    });

    let experienceId: string;
    if (existing) {
      const needsMediaUpgrade =
        legacyPlaceholderImages.has(existing.featuredImage) ||
        (exp.slug === "dinner-cruise" &&
          existing.featuredImage ===
            "/images/Experiences/Standard Cruise_/Standard-2-scaled.jpg");
      const updated = await prisma.experience.update({
        where: { id: existing.id },
        data: {
          ...commonPricingData,
          ...(needsMediaUpgrade ? { featuredImage, galleryImages } : {}),
          ...(exp.slug === "bird-watching"
            ? {
                isFeatured: true,
                sortOrder: 0,
                featuredImage,
                galleryImages,
                whySpecial: exp.whySpecial,
                highlights: exp.highlights,
                timeline: exp.timeline,
              }
            : {}),
        },
        select: { id: true },
      });
      experienceId = updated.id;
    } else {
      const record = await prisma.experience.create({
        data: {
          ...exp,
          featuredImage,
          galleryImages,
          operatorName: pricing?.operatorName || media?.operatorName,
          sourceUrl: pricing?.sourceUrl || media?.sourceUrl,
          verificationStatus:
            pricing?.verificationStatus ||
            media?.verificationStatus ||
            "NEEDS_OPERATOR_CONFIRMATION",
          verifiedAt:
            (pricing?.verificationStatus || media?.verificationStatus) === "VERIFIED"
              ? new Date()
              : null,
          supplierId: pricing?.supplierId || localOpsSupplier.id,
          bookingMode: BookingMode.ASSISTED,
          pricingModel: pricing?.pricingModel || "PER_PERSON",
          pricingNote:
            pricing?.pricingNote ||
            "Published USD per-person activity rate; statutory park/aviation fees and bespoke transfer arrangements confirmed on quotation.",
          status: PublishStatus.PUBLISHED,
          relatedSlugs: [],
          ...commonPricingData,
        },
        select: { id: true },
      });
      experienceId = record.id;
    }

    if (pricing?.ageBands) {
      await prisma.ageBand.deleteMany({ where: { experienceId } });
      await prisma.ageBand.createMany({
        data: pricing.ageBands.map((b) => ({
          experienceId,
          label: b.label,
          minAge: b.minAge,
          maxAge: b.maxAge,
          percentOfAdult: b.percentOfAdult,
          fixedPriceCents: b.fixedPriceCents,
          requiresConfirmation: b.requiresConfirmation,
          note: b.note,
        })),
      });
    }

    if (pricing?.variants) {
      await prisma.productVariant.deleteMany({ where: { experienceId } });
      await prisma.productVariant.createMany({
        data: pricing.variants.map((v) => ({
          experienceId,
          name: v.name,
          description: v.description,
          durationLabel: v.durationLabel,
          priceCents: v.priceCents,
          statutoryFeeCents: v.statutoryFeeCents ?? 0,
          minParticipants: v.minParticipants ?? null,
          sortOrder: v.sortOrder,
          isDefault: Boolean(v.isDefault),
          isActive: true,
        })),
      });
    }

    experienceMap.set(exp.slug, experienceId);
  }

  // 5b. Additional catalogued experiences discovered in local /public/images/Experiences
  for (const extra of EXTRA_EXPERIENCES_SEED) {
    const pricing = EXPERIENCE_PRICING_CATALOG[extra.slug];
    const destId =
      destinationSlugMap.get(pricing?.destinationSlugOverride || extra.destinationSlug) ||
      victoriaFalls.id;

    const record = await prisma.experience.upsert({
      where: { slug: extra.slug },
      update: {
        destinationId: destId,
        featuredImage: extra.featuredImage,
        galleryImages: extra.galleryImages,
        ...(pricing
          ? {
              supplierId: pricing.supplierId,
              supplierProductCode: pricing.supplierProductCode,
              operatorName: pricing.operatorName,
              sourceUrl: pricing.sourceUrl,
              priceCents: pricing.priceCents,
              rackRateCents: pricing.rackRateCents,
              approvedSellingPriceCents: pricing.approvedSellingPriceCents,
              priceDisplayMode: pricing.priceDisplayMode,
              priceRangeMaxCents: pricing.priceRangeMaxCents ?? null,
              pricingModel: pricing.pricingModel,
              statutoryFeeCents: pricing.statutoryFeeCents,
              compulsoryFeesConfirmed: pricing.compulsoryFeesConfirmed,
              feeBreakdownNote: pricing.feeBreakdownNote,
              optionalChargesNote: pricing.optionalChargesNote ?? null,
              pricingNote: pricing.pricingNote,
              promoPriceCents: pricing.promoPriceCents ?? null,
              promoValidFrom: pricing.promoValidFrom
                ? new Date(pricing.promoValidFrom)
                : null,
              promoValidTo: pricing.promoValidTo ? new Date(pricing.promoValidTo) : null,
              promoLabel: pricing.promoLabel ?? null,
              rateValidFrom: new Date(pricing.rateValidFrom),
              rateValidTo: new Date(pricing.rateValidTo),
              pricingVerifiedAt: new Date(pricing.pricingVerifiedAt),
              pricingApprovalStatus: pricing.pricingApprovalStatus,
              verificationStatus: pricing.verificationStatus,
              internalNotes: pricing.internalNotes,
              bookingMode: BookingMode.ASSISTED,
              ...(typeof pricing.minGroupSize === "number"
                ? { minGroupSize: pricing.minGroupSize }
                : {}),
              ...(typeof pricing.minAge === "number" ? { minAge: pricing.minAge } : {}),
              ...(pricing.durationLabel ? { durationLabel: pricing.durationLabel } : {}),
              ...(typeof pricing.durationHours === "number"
                ? { durationHours: pricing.durationHours }
                : {}),
              ...(pricing.subtitleOverride ? { subtitle: pricing.subtitleOverride } : {}),
              ...(pricing.shortDescriptionOverride
                ? { shortDescription: pricing.shortDescriptionOverride }
                : {}),
              ...(pricing.overviewOverride ? { overview: pricing.overviewOverride } : {}),
              ...(pricing.practicalInfoOverride
                ? { practicalInfo: pricing.practicalInfoOverride }
                : {}),
              ...(pricing.inclusionsOverride
                ? { inclusions: pricing.inclusionsOverride }
                : {}),
              ...(pricing.exclusionsOverride
                ? { exclusions: pricing.exclusionsOverride }
                : {}),
            }
          : {
              pricingNote:
                "Price on request — retail USD pricing confirmed with operator prior to booking.",
            }),
      },
      create: {
        slug: extra.slug,
        title: extra.title,
        subtitle: pricing?.subtitleOverride || extra.subtitle,
        category: extra.category,
        destinationId: destId,
        supplierId: pricing?.supplierId || localOpsSupplier.id,
        supplierProductCode: pricing?.supplierProductCode,
        shortDescription: pricing?.shortDescriptionOverride || extra.shortDescription,
        overview: pricing?.overviewOverride || extra.overview,
        whySpecial: extra.whySpecial,
        durationLabel: pricing?.durationLabel || extra.durationLabel,
        durationHours: pricing?.durationHours ?? extra.durationHours,
        priceCents: pricing ? pricing.priceCents : extra.priceCents,
        rackRateCents: pricing?.rackRateCents ?? null,
        approvedSellingPriceCents: pricing?.approvedSellingPriceCents ?? null,
        priceDisplayMode: pricing?.priceDisplayMode ?? "ON_REQUEST",
        priceRangeMaxCents: pricing?.priceRangeMaxCents ?? null,
        currency: "USD",
        pricingModel: pricing?.pricingModel || "PER_PERSON",
        statutoryFeeCents: pricing?.statutoryFeeCents ?? 0,
        compulsoryFeesConfirmed: pricing?.compulsoryFeesConfirmed ?? false,
        feeBreakdownNote: pricing?.feeBreakdownNote ?? null,
        optionalChargesNote: pricing?.optionalChargesNote ?? null,
        pricingNote:
          pricing?.pricingNote ||
          "Price on request — retail USD pricing confirmed with operator prior to booking.",
        rateValidFrom: pricing ? new Date(pricing.rateValidFrom) : null,
        rateValidTo: pricing ? new Date(pricing.rateValidTo) : null,
        pricingVerifiedAt: pricing ? new Date(pricing.pricingVerifiedAt) : null,
        pricingApprovalStatus: pricing?.pricingApprovalStatus ?? "PENDING_APPROVAL",
        bookingMode: BookingMode.ASSISTED,
        intensity: extra.intensity,
        familySuitable: extra.familySuitable,
        accessibleFriendly: extra.accessibleFriendly,
        minAge: pricing?.minAge ?? extra.minAge,
        minGroupSize: pricing?.minGroupSize ?? 1,
        departureSchedule: extra.departureSchedule,
        seasonalAvailability: extra.seasonalAvailability,
        highlights: extra.highlights,
        timeline: extra.timeline,
        inclusions: pricing?.inclusionsOverride || extra.inclusions,
        exclusions: pricing?.exclusionsOverride || extra.exclusions,
        practicalInfo: pricing?.practicalInfoOverride || extra.practicalInfo,
        motivations: extra.motivations,
        featuredImage: extra.featuredImage,
        galleryImages: extra.galleryImages,
        relatedSlugs: [],
        operatorName: pricing?.operatorName || extra.operatorName,
        sourceUrl: pricing?.sourceUrl || extra.sourceUrl,
        verificationStatus: pricing?.verificationStatus || extra.verificationStatus,
        internalNotes: pricing?.internalNotes || extra.internalNotes,
        status: PublishStatus.PUBLISHED,
        isFeatured: false,
        sortOrder: extra.sortOrder,
      },
    });

    if (pricing?.ageBands) {
      await prisma.ageBand.deleteMany({ where: { experienceId: record.id } });
      await prisma.ageBand.createMany({
        data: pricing.ageBands.map((b) => ({
          experienceId: record.id,
          label: b.label,
          minAge: b.minAge,
          maxAge: b.maxAge,
          percentOfAdult: b.percentOfAdult,
          fixedPriceCents: b.fixedPriceCents,
          requiresConfirmation: b.requiresConfirmation,
          note: b.note,
        })),
      });
    }

    if (pricing?.variants) {
      await prisma.productVariant.deleteMany({ where: { experienceId: record.id } });
      await prisma.productVariant.createMany({
        data: pricing.variants.map((v) => ({
          experienceId: record.id,
          name: v.name,
          description: v.description,
          durationLabel: v.durationLabel,
          priceCents: v.priceCents,
          statutoryFeeCents: v.statutoryFeeCents ?? 0,
          minParticipants: v.minParticipants ?? null,
          sortOrder: v.sortOrder,
          isDefault: Boolean(v.isDefault),
          isActive: true,
        })),
      });
    }

    experienceMap.set(extra.slug, record.id);
  }

  // Non-destructive safeguard: archive/unpublish any historical Canoe Tour experiences or media
  // without deleting historical bookings or transaction records.
  const canoeExperiences = await prisma.experience.findMany({
    where: {
      OR: [
        { slug: { contains: "canoe", mode: "insensitive" } },
        { title: { contains: "canoe", mode: "insensitive" } },
      ],
    },
    select: { id: true, slug: true, title: true },
  });
  if (canoeExperiences.length > 0) {
    await prisma.experience.updateMany({
      where: { id: { in: canoeExperiences.map((c) => c.id) } },
      data: { status: PublishStatus.ARCHIVED, isFeatured: false },
    });
    const flaggedItems = await prisma.itineraryItem.findMany({
      where: { experienceId: { in: canoeExperiences.map((c) => c.id) } },
      select: {
        id: true,
        title: true,
        day: { select: { journey: { select: { slug: true, title: true } } } },
      },
    });
    if (flaggedItems.length > 0) {
      console.warn(
        "Review required: itinerary items reference archived canoe tours:",
        flaggedItems.map((i) => `${i.day.journey.slug} -> ${i.title}`)
      );
    }
  }

  await prisma.mediaAsset.updateMany({
    where: {
      OR: [
        { url: { contains: "canoe", mode: "insensitive" } },
        { title: { contains: "canoe", mode: "insensitive" } },
        { altText: { contains: "canoe", mode: "insensitive" } },
        { caption: { contains: "canoe", mode: "insensitive" } },
        { experienceSlug: { contains: "canoe", mode: "insensitive" } },
      ],
    },
    data: { isPublished: false, isFeatured: false },
  });

  // 5c. Verified Victoria Falls Accommodations & Distinct Room Categories
  for (const acc of ACCOMMODATION_SEED_DATA) {
    const destId = destinationSlugMap.get(acc.destinationSlug) || victoriaFalls.id;
    const accommodation = await prisma.accommodation.upsert({
      where: { slug: acc.slug },
      update: {
        startingPriceCents: acc.startingPriceCents,
        priceUnitLabel: acc.priceUnitLabel,
        priceSourceUrl: acc.priceSourceUrl,
        priceGuideNote: acc.priceGuideNote,
      },
      create: {
        slug: acc.slug,
        name: acc.name,
        destinationId: destId,
        style: acc.style,
        tagline: acc.tagline,
        locationLabel: acc.locationLabel,
        starRatingLabel: acc.starRatingLabel,
        description: acc.description,
        startingPriceCents: acc.startingPriceCents,
        priceUnitLabel: acc.priceUnitLabel,
        priceSourceUrl: acc.priceSourceUrl,
        priceGuideNote: acc.priceGuideNote,
        facilities: acc.facilities,
        diningSummary: acc.diningSummary,
        amenities: acc.amenities,
        nearbyAttractions: acc.nearbyAttractions,
        checkInOutPolicy: acc.checkInOutPolicy,
        cancellationPolicy: acc.cancellationPolicy,
        featuredImage: acc.featuredImage,
        galleryImages: acc.galleryImages,
        operatorName: acc.operatorName,
        sourceUrl: acc.sourceUrl,
        verifiedAt: acc.verificationStatus === "VERIFIED" ? new Date() : null,
        verificationStatus: acc.verificationStatus,
        status: PublishStatus.PUBLISHED,
        isFeatured: acc.isFeatured,
        sortOrder: acc.sortOrder,
      },
    });

    for (const room of acc.rooms) {
      await prisma.accommodationRoom.upsert({
        where: {
          accommodationId_slug: {
            accommodationId: accommodation.id,
            slug: room.slug,
          },
        },
        update: {
          priceCents: room.priceCents,
          indicativePriceNote: room.indicativePriceNote,
        },
        create: {
          accommodationId: accommodation.id,
          slug: room.slug,
          name: room.name,
          categoryLabel: room.categoryLabel,
          description: room.description,
          bedConfiguration: room.bedConfiguration,
          maxOccupancy: room.maxOccupancy,
          occupancyNote: room.occupancyNote,
          roomSizeNote: room.roomSizeNote,
          amenities: room.amenities,
          featuredImage: room.featuredImage,
          galleryImages: room.galleryImages,
          priceCents: room.priceCents,
          indicativePriceNote: room.indicativePriceNote,
          sortOrder: room.sortOrder,
        },
      });
    }
  }

  // 5d. Dedicated Photography & Video Gallery Media Assets
  for (const item of GALLERY_SEED_ITEMS) {
    const resolvedMediaType = item.mediaType ?? "IMAGE";
    await prisma.mediaAsset.upsert({
      where: { url: item.url },
      update: {
        title: item.title,
        altText: item.altText,
        caption: item.caption,
        category: item.category,
        mediaType: resolvedMediaType,
        destinationSlug: item.destinationSlug,
        experienceSlug: item.experienceSlug,
        accommodationSlug: item.accommodationSlug,
        sortOrder: item.sortOrder,
        isPublished: true,
        isFeatured: Boolean(item.isFeatured),
      },
      create: {
        url: item.url,
        title: item.title,
        altText: item.altText,
        caption: item.caption,
        category: item.category,
        mediaType: resolvedMediaType,
        destinationSlug: item.destinationSlug,
        experienceSlug: item.experienceSlug,
        accommodationSlug: item.accommodationSlug,
        imageSource: item.imageSource,
        licenseInfo: item.licenseInfo,
        sortOrder: item.sortOrder,
        isPublished: true,
        isFeatured: Boolean(item.isFeatured),
      },
    });
  }

  // 6. Curated Safari Journeys (recalculated dynamically from updated experience & confirmed fee benchmarks)
  const calcJourneyPackage = (slugs: string[]) =>
    calculateJourneyPackageTotals(
      slugs.map((slug) => {
        const p = EXPERIENCE_PRICING_CATALOG[slug];
        return {
          slug,
          title: slug,
          priceCents: p?.priceCents ?? 0,
          approvedSellingPriceCents: p?.approvedSellingPriceCents ?? null,
          pricingApprovalStatus: p?.pricingApprovalStatus ?? null,
          statutoryFeeCents: p?.statutoryFeeCents ?? 0,
          compulsoryFeesConfirmed: p?.compulsoryFeesConfirmed ?? false,
          isOptional: false,
        };
      })
    );

  const journey1Totals = calcJourneyPackage([
    "guided-victoria-falls-tour",
    "sunset-cruise",
    "game-drive-zambezi-np",
    "12-13-min-helicopter-flight",
    "boma-dinner",
  ]);
  const journey1Formatted = formatUsdWithPrefix(journey1Totals.indicativePackageTotalCents);

  const journey1 = await prisma.safariJourney.upsert({
    where: { slug: "victoria-falls-zambezi-escape" },
    update: {
      indicativePriceCents: journey1Totals.indicativePackageTotalCents,
      exclusions: [
        "Accommodation (tailored & quoted to your preferred lodge style)",
        "International/regional flights, travel insurance & Victoria Falls Rainforest entrance fee (by residency)",
        "Optional Day 3 gorge activities and Boma return transfers unless itemized on quotation",
      ],
      pricingNote: `Indicative activity package from ${journey1Formatted} per adult (includes ${formatUsdWithPrefix(
        journey1Totals.confirmedFeesTotalCents
      )} confirmed park/aviation fees; excludes accommodation, Boma dinner transfers, and residency-based Victoria Falls Rainforest entry).`,
      bookingConditions:
        "Sample curated itinerary. Final availability, accommodation, residency park fees, and approved pricing are issued in your personalised safari quotation.",
      faqs: [
        {
          question: `Is accommodation included in the ${journey1Formatted} activity package price?`,
          answer:
            "No—the indicative package total covers the core Day 1–2 safari experiences and confirmed park/aviation fees so you can pair your preferred Victoria Falls hotel or river lodge on quotation.",
        },
      ],
      featuredImage: "/images/water-zambezi-sunset.jpg",
      galleryImages: [
        "/images/hero-victoria-falls.jpg",
        "/images/day-game-drive.jpg",
        "/images/air-helicopter-falls.jpg",
        "/images/water-zambezi-sunset.jpg",
      ],
    },
    create: {
      slug: "victoria-falls-zambezi-escape",
      title: "The Victoria Falls & Zambezi Escape",
      subtitle: "Air, Land & Water across Zimbabwe's iconic waterfall and river wilderness",
      durationDays: 3,
      durationNights: 2,
      travelStyle: "Tailor-made Private / Small-Group Experiences",
      suitableFor: ["Couples", "First-time visitors", "Short breaks", "Families"],
      startLocation: "Victoria Falls International Airport (VFA) / Victoria Falls Town",
      endLocation: "Victoria Falls International Airport (VFA) / Victoria Falls Town",
      overview:
        "An unhurried 3-day immersion bringing together Roaming Africa Safaris' signature Air, Land, and Water perspectives—from the rainforest mist and an open 4x4 Zambezi National Park game drive to a sunset river cruise and scenic helicopter flight.",
      highlights: [
        "Guided walking tour of the Victoria Falls Rainforest",
        "Upper Zambezi sunset cruise with sundowners",
        "Open 4x4 game drive in Zambezi National Park",
        "12–13 min Flight of Angels helicopter flight & Boma cultural dinner",
      ],
      routeOverview: "Victoria Falls Town → Victoria Falls Rainforest → Upper Zambezi River → Zambezi National Park",
      inclusions: [
        "All featured verified experiences listed in the day-by-day itinerary",
        "Coordinated activity pickup and return transfers where included",
        "Dedicated Victoria Falls Safari Specialist support",
      ],
      exclusions: [
        "Accommodation (tailored & quoted to your preferred lodge style)",
        "International/regional flights, travel insurance & Victoria Falls Rainforest entrance fee (by residency)",
        "Optional Day 3 gorge activities and Boma return transfers unless itemized on quotation",
      ],
      seasonalNotes:
        "Operates year-round. High-water spray (Feb–May) brings dramatic rainforest mist; dry winter (Jun–Oct) pairs crisp mornings with prime Zambezi riverfront wildlife viewing.",
      indicativePriceCents: journey1Totals.indicativePackageTotalCents,
      pricingNote: `Indicative activity package from ${journey1Formatted} per adult (includes ${formatUsdWithPrefix(
        journey1Totals.confirmedFeesTotalCents
      )} confirmed park/aviation fees; excludes accommodation, Boma dinner transfers, and residency-based Victoria Falls Rainforest entry).`,
      isIndicativeOnly: true,
      bookingConditions:
        "Sample curated itinerary. Final availability, accommodation, residency park fees, and approved pricing are issued in your personalised safari quotation.",
      faqs: [
        {
          question: `Is accommodation included in the ${journey1Formatted} activity package price?`,
          answer:
            "No—the indicative package total covers the core Day 1–2 safari experiences and confirmed park/aviation fees so you can pair your preferred Victoria Falls hotel or river lodge on quotation.",
        },
      ],
      motivations: ["wildlife", "romance", "family", "culture"],
      featuredImage: "/images/water-zambezi-sunset.jpg",
      galleryImages: [
        "/images/hero-victoria-falls.jpg",
        "/images/day-game-drive.jpg",
        "/images/air-helicopter-falls.jpg",
        "/images/water-zambezi-sunset.jpg",
      ],
      relatedSlugs: ["falls-river-chobe-discovery"],
      seoTitle: "3-Day Victoria Falls & Zambezi Escape | Roaming Africa Safaris",
      seoDescription:
        "Explore an indicative 3-day Victoria Falls itinerary combining helicopter flights, rainforest tour, Zambezi game drive, and sunset river cruise.",
      status: PublishStatus.PUBLISHED,
      isFeatured: true,
      sortOrder: 1,
    },
  });

  await prisma.safariJourneyDestination.upsert({
    where: { journeyId_destinationId: { journeyId: journey1.id, destinationId: victoriaFalls.id } },
    update: {},
    create: { journeyId: journey1.id, destinationId: victoriaFalls.id, sortOrder: 1 },
  });
  await prisma.safariJourneyDestination.upsert({
    where: { journeyId_destinationId: { journeyId: journey1.id, destinationId: zambeziPark.id } },
    update: {},
    create: { journeyId: journey1.id, destinationId: zambeziPark.id, sortOrder: 2 },
  });

  const j1Days = [
    {
      dayNumber: 1,
      title: "Arrival, Rainforest Mist & Sunset on the Zambezi",
      destinationName: "Victoria Falls",
      editorialDescription:
        "Ease into the rhythm of Mosi-oa-Tunya with an afternoon rainforest walk followed by golden hour drifting upstream of the Falls.",
      morningActivities: "Airport welcome or hotel check-in and unhurried settling in.",
      afternoonActivities: "Guided Victoria Falls Tour through the mist rainforest trails, followed by a late-afternoon Sunset Cruise.",
      eveningActivities: "Relaxed evening at leisure in Victoria Falls.",
      accommodationNote: "Choice of Victoria Falls town hotel or riverfront lodge (quoted to preference).",
      meals: "Sundowner drinks & light cruise snacks included",
      transport: "Coordinated Victoria Falls local road transfers",
      estimatedTravelDuration: "15–25 min local transfers",
      imageUrl: "/images/hero-victoria-falls.jpg",
      expSlugs: ["guided-victoria-falls-tour", "sunset-cruise"],
    },
    {
      dayNumber: 2,
      title: "Dawn in Zambezi National Park & Flight of Angels",
      destinationName: "Zambezi National Park & Victoria Falls",
      editorialDescription:
        "Trace fresh elephant tracks at first light along the Zambezi before rising into the morning sky for a panoramic helicopter circuit.",
      morningActivities: "Early-morning open 4x4 Game Drive in Zambezi National Park with bush coffee.",
      afternoonActivities: "12–13 min Helicopter Flight over Victoria Falls and Batoka Gorge.",
      eveningActivities: "Vibrant traditional Boma Dinner with drumming and Zimbabwean hospitality.",
      accommodationNote: "Second night in Victoria Falls.",
      meals: "Morning game drive refreshments & Boma four-course dinner included",
      transport: "Open 4x4 safari vehicle & hotel transfers",
      estimatedTravelDuration: "15–20 min to Zambezi NP gate",
      imageUrl: "/images/day-game-drive.jpg",
      expSlugs: ["game-drive-zambezi-np", "12-13-min-helicopter-flight", "boma-dinner"],
    },
    {
      dayNumber: 3,
      title: "Morning Stillness & Optional Gorge Adventure",
      destinationName: "Victoria Falls",
      editorialDescription:
        "Savour a slow Zambezi morning before departure—or add Batoka Gorge adrenaline if your flight schedule allows.",
      morningActivities: "Unhurried morning; optional Zipline or Bird Watching excursion depending on departure time.",
      afternoonActivities: "Transfer to Victoria Falls International Airport or onward connection.",
      eveningActivities: "Onward travel",
      accommodationNote: "Checkout / onward journey",
      meals: "Breakfast per lodge arrangement",
      transport: "Airport transfer",
      estimatedTravelDuration: "25 min to VFA Airport",
      imageUrl: "/images/day-lodge-stillness.jpg",
      expSlugs: ["zipline"],
    },
  ];

  for (const d of j1Days) {
    const existingDay = await prisma.itineraryDay.findUnique({
      where: { journeyId_dayNumber: { journeyId: journey1.id, dayNumber: d.dayNumber } },
    });
    if (!existingDay) {
      const createdDay = await prisma.itineraryDay.create({
        data: {
          journeyId: journey1.id,
          dayNumber: d.dayNumber,
          title: d.title,
          destinationName: d.destinationName,
          editorialDescription: d.editorialDescription,
          morningActivities: d.morningActivities,
          afternoonActivities: d.afternoonActivities,
          eveningActivities: d.eveningActivities,
          accommodationNote: d.accommodationNote,
          meals: d.meals,
          transport: d.transport,
          estimatedTravelDuration: d.estimatedTravelDuration,
          imageUrl: d.imageUrl,
        },
      });
      for (let idx = 0; idx < d.expSlugs.length; idx++) {
        const expId = experienceMap.get(d.expSlugs[idx]);
        if (expId) {
          await prisma.itineraryItem.create({
            data: {
              itineraryDayId: createdDay.id,
              experienceId: expId,
              title: experiencesSeed.find((e) => e.slug === d.expSlugs[idx])?.title || d.expSlugs[idx],
              isOptional: d.dayNumber === 3,
              sortOrder: idx + 1,
            },
          });
        }
      }
    }
  }

  const journey2Totals = calcJourneyPackage([
    "guided-victoria-falls-tour",
    "luxury-cruise",
    "full-day-chobe-trip",
    "25-min-helicopter-flight",
    "dinner-cruise",
    "game-drive-zambezi-np",
  ]);
  const journey2Formatted = formatUsdWithPrefix(journey2Totals.indicativePackageTotalCents);

  const journey2 = await prisma.safariJourney.upsert({
    where: { slug: "falls-river-chobe-discovery" },
    update: {
      indicativePriceCents: journey2Totals.indicativePackageTotalCents,
      pricingNote: `Indicative activity package from ${journey2Formatted} per adult (includes ${formatUsdWithPrefix(
        journey2Totals.confirmedFeesTotalCents
      )} confirmed river/park fees; excludes accommodation, 25-min helicopter levies TBC, visas, and residency-based rainforest entry).`,
      bookingConditions:
        "Valid passport required for Botswana cross-border day trip. Final itinerary & pricing confirmed in your personalised safari quotation.",
      featuredImage: "/images/dest-chobe-botswana.jpg",
      galleryImages: [
        "/images/dest-chobe-botswana.jpg",
        "/images/air-helicopter-falls.jpg",
        "/images/water-zambezi-sunset.jpg",
      ],
    },
    create: {
      slug: "falls-river-chobe-discovery",
      title: "Beyond the Zambezi: Falls & Chobe Discovery",
      subtitle: "Two countries, three ecosystems — Victoria Falls, Zambezi NP & Botswana's Chobe",
      durationDays: 4,
      durationNights: 3,
      travelStyle: "Wildlife & River Discovery",
      suitableFor: ["Wildlife lovers", "Couples", "Families (4+)", "Photographers"],
      startLocation: "Victoria Falls, Zimbabwe",
      endLocation: "Victoria Falls, Zimbabwe",
      overview:
        "Designed for travellers who want both the awe of Victoria Falls and serious southern African wildlife immersion. Spend three nights based in Victoria Falls while exploring the rainforest, Batoka Gorge from the air, Zambezi National Park, and a full cross-border day along Botswana's elephant-rich Chobe Riverfront.",
      highlights: [
        "Cross-border Full Day Chobe Trip (boat safari + 4x4 drive in Botswana)",
        "25 min extended Helicopter Flight over the Falls, Gorge, and Zambezi Park",
        "Luxury Sunset Cruise or Dinner Cruise on the upper Zambezi",
        "Guided Victoria Falls Rainforest tour & Zambezi game drive",
      ],
      routeOverview: "Victoria Falls (Zimbabwe) → Zambezi National Park → Kazungula Border → Chobe National Park (Botswana) → Victoria Falls",
      inclusions: [
        "All core verified experiences in the 4-day itinerary",
        "Return Kazungula cross-border road transfers for Chobe",
        "Dedicated specialist coordination",
      ],
      exclusions: [
        "Accommodation (quoted to your chosen style)",
        "Passport visas and National Parks conservation fees unless itemized",
      ],
      seasonalNotes:
        "May–October brings extraordinary dry-season elephant concentrations in Chobe and clear skies over the gorge.",
      indicativePriceCents: journey2Totals.indicativePackageTotalCents,
      pricingNote: `Indicative activity package from ${journey2Formatted} per adult (includes ${formatUsdWithPrefix(
        journey2Totals.confirmedFeesTotalCents
      )} confirmed river/park fees; excludes accommodation, 25-min helicopter levies TBC, visas, and residency-based rainforest entry).`,
      isIndicativeOnly: true,
      bookingConditions:
        "Valid passport required for Botswana cross-border day trip. Final itinerary & pricing confirmed in your personalised safari quotation.",
      faqs: [
        {
          question: "Is this suitable for families with young children?",
          answer:
            "Yes, for children aged 4 and above. Younger guests will love the Chobe river boat and helicopter views; adrenaline gorge activities remain optional.",
        },
      ],
      motivations: ["wildlife", "luxury", "family", "romance"],
      featuredImage: "/images/dest-chobe-botswana.jpg",
      galleryImages: [
        "/images/dest-chobe-botswana.jpg",
        "/images/air-helicopter-falls.jpg",
        "/images/water-zambezi-sunset.jpg",
      ],
      relatedSlugs: ["victoria-falls-zambezi-escape"],
      seoTitle: "4-Day Victoria Falls & Chobe Safari Discovery | Roaming Africa Safaris",
      seoDescription:
        "Combine Victoria Falls, Zambezi National Park, and a full-day Botswana Chobe safari in one thoughtfully paced 4-day journey.",
      status: PublishStatus.PUBLISHED,
      isFeatured: true,
      sortOrder: 2,
    },
  });

  await prisma.safariJourneyDestination.upsert({
    where: { journeyId_destinationId: { journeyId: journey2.id, destinationId: victoriaFalls.id } },
    update: {},
    create: { journeyId: journey2.id, destinationId: victoriaFalls.id, sortOrder: 1 },
  });
  await prisma.safariJourneyDestination.upsert({
    where: { journeyId_destinationId: { journeyId: journey2.id, destinationId: zambeziPark.id } },
    update: {},
    create: { journeyId: journey2.id, destinationId: zambeziPark.id, sortOrder: 2 },
  });
  await prisma.safariJourneyDestination.upsert({
    where: { journeyId_destinationId: { journeyId: journey2.id, destinationId: chobePark.id } },
    update: {},
    create: { journeyId: journey2.id, destinationId: chobePark.id, sortOrder: 3 },
  });

  const j2Days = [
    {
      dayNumber: 1,
      title: "Rainforest Walk & Luxury Zambezi Cruise",
      destinationName: "Victoria Falls",
      editorialDescription: "Meet the spray of Mosi-oa-Tunya on foot before settling onto the calm upper river at sunset.",
      morningActivities: "Arrival and check-in.",
      afternoonActivities: "Guided Victoria Falls Tour followed by the Luxury Cruise.",
      eveningActivities: "Evening at leisure.",
      accommodationNote: "Victoria Falls accommodation (price on request).",
      meals: "Canapés and cruise beverages included",
      transport: "Local transfers",
      estimatedTravelDuration: "15–20 min",
      imageUrl: "/images/water-zambezi-sunset.jpg",
      expSlugs: ["guided-victoria-falls-tour", "luxury-cruise"],
    },
    {
      dayNumber: 2,
      title: "Botswana's Elephant River: Full Day in Chobe",
      destinationName: "Chobe National Park, Botswana",
      editorialDescription: "Cross into northern Botswana for a boat safari beside swimming herds and an afternoon 4x4 drive.",
      morningActivities: "07:00 departure to Kazungula border and morning Chobe River boat safari.",
      afternoonActivities: "Riverside lunch and afternoon Chobe 4x4 game drive.",
      eveningActivities: "Return across the border to Victoria Falls.",
      accommodationNote: "Victoria Falls accommodation.",
      meals: "Lunch included during Chobe excursion",
      transport: "Cross-border safari vehicle & river boat",
      estimatedTravelDuration: "~1 hr 15 min each way + border formalities",
      imageUrl: "/images/dest-chobe-botswana.jpg",
      expSlugs: ["full-day-chobe-trip"],
    },
    {
      dayNumber: 3,
      title: "Extended Aerial Gorge Flight & Zambezi Wildlife",
      destinationName: "Victoria Falls & Zambezi National Park",
      editorialDescription: "Take the 25-minute helicopter route down Batoka Gorge and finish with an evening Dinner Cruise.",
      morningActivities: "25 min Helicopter Flight over the Falls, Gorge, and Zambezi Park.",
      afternoonActivities: "Midday rest followed by Dinner Cruise or Game Drive.",
      eveningActivities: "Multi-course Dinner Cruise on the Zambezi.",
      accommodationNote: "Victoria Falls accommodation.",
      meals: "Multi-course dinner cruise included",
      transport: "Local transfers",
      estimatedTravelDuration: "15–25 min",
      imageUrl: "/images/air-helicopter-falls.jpg",
      expSlugs: ["25-min-helicopter-flight", "dinner-cruise"],
    },
    {
      dayNumber: 4,
      title: "Dawn Safari & Onward Departure",
      destinationName: "Zambezi National Park",
      editorialDescription: "One final morning game drive in Zambezi National Park before transferring to the airport.",
      morningActivities: "Early morning Game Drive (Zambezi National Park).",
      afternoonActivities: "Airport transfer for onward flight.",
      eveningActivities: "End of journey",
      accommodationNote: "Checkout",
      meals: "Morning game drive refreshments",
      transport: "4x4 vehicle & airport transfer",
      estimatedTravelDuration: "25 min to VFA Airport",
      imageUrl: "/images/land-zambezi-wildlife.jpg",
      expSlugs: ["game-drive-zambezi-np"],
    },
  ];

  for (const d of j2Days) {
    const existingDay = await prisma.itineraryDay.findUnique({
      where: { journeyId_dayNumber: { journeyId: journey2.id, dayNumber: d.dayNumber } },
    });
    if (!existingDay) {
      const createdDay = await prisma.itineraryDay.create({
        data: {
          journeyId: journey2.id,
          dayNumber: d.dayNumber,
          title: d.title,
          destinationName: d.destinationName,
          editorialDescription: d.editorialDescription,
          morningActivities: d.morningActivities,
          afternoonActivities: d.afternoonActivities,
          eveningActivities: d.eveningActivities,
          accommodationNote: d.accommodationNote,
          meals: d.meals,
          transport: d.transport,
          estimatedTravelDuration: d.estimatedTravelDuration,
          imageUrl: d.imageUrl,
        },
      });
      for (let idx = 0; idx < d.expSlugs.length; idx++) {
        const expId = experienceMap.get(d.expSlugs[idx]);
        if (expId) {
          await prisma.itineraryItem.create({
            data: {
              itineraryDayId: createdDay.id,
              experienceId: expId,
              title: experiencesSeed.find((e) => e.slug === d.expSlugs[idx])?.title || d.expSlugs[idx],
              isOptional: false,
              sortOrder: idx + 1,
            },
          });
        }
      }
    } else if (
      existingDay.accommodationNote?.toLowerCase().includes("tailored on request")
    ) {
      await prisma.itineraryDay.update({
        where: { id: existingDay.id },
        data: { accommodationNote: d.accommodationNote },
      });
    }
  }

  // 7. Safari Intelligence Hub (3 authoritative editorial guides)
  const articles = [
    {
      slug: "when-to-visit-victoria-falls",
      title: "When to Visit Victoria Falls: High Water vs Low Water Seasons",
      category: "When to travel",
      excerpt:
        "How Zambezi flood cycles transform the rainforest spray, helicopter visibility, and Batoka Gorge white-water rafting from month to month.",
      content:
        "Victoria Falls is dramatic in every month, yet the river's seasonal rhythm changes what each experience feels like.\n\n**February to May (High Water):** Summer rains across Angola and western Zambia swell the Zambezi to peak volume. Towering plumes of mist rise hundreds of metres above the gorge, drenching the rainforest paths—bring waterproof protection for cameras and expect mist during ground tours, while helicopter flights rise above the spray for unforgettable rainbow views.\n\n**June to August (Mid-Water Winter):** Crisp dry mornings and pleasant daytime temperatures create balanced conditions. The Falls remain powerful while spray begins thinning enough for clearer viewpoint photography, and wildlife concentrates along the Zambezi and Chobe riverfronts.\n\n**September to December (Low Water):** As river volume drops, the exposed basalt wall of the gorge reveals dramatic rock geometry on the Zimbabwean side (which retains flow year-round) and opens peak white-water rafting conditions through Batoka Gorge.",
      featuredImage: "/images/hero-victoria-falls.jpg",
      destinationId: victoriaFalls.id,
      authorId: specialistUser.id,
      authorName: "Victoria Falls Safari Desk",
      sourceNotes: "Zambezi seasonal hydrological pattern & Victoria Falls local operator guidance.",
    },
    {
      slug: "planning-chobe-day-trip-from-victoria-falls",
      title: "Border & Practical Guide: Doing a Full-Day Chobe Safari from Victoria Falls",
      category: "Border & transport information",
      excerpt:
        "Everything to prepare before crossing Kazungula into Botswana—passport checks, KAZA UNIVISA notes, timing, and what to pack.",
      content:
        "A full-day Chobe excursion is one of the easiest cross-border safaris in southern Africa, provided your travel documents are in order.\n\n**Documents & Visas:** You must carry your original physical passport with at least six months validity and sufficient blank pages. Travellers planning to visit Botswana for the day from Zimbabwe should check whether they require a double-entry Zimbabwe visa or the KAZA UNIVISA (available to eligible nationalities for Zimbabwe, Zambia, and day trips into Kazungula/Chobe).\n\n**What the Day Looks Like:** Transfers depart Victoria Falls early (~07:00) for the ~70 km drive to Kazungula border. After immigration clearance, you board a Chobe River boat for water-level elephant and hippo viewing, break for lunch in Kasane, and head out in an open 4x4 vehicle until late afternoon.",
      featuredImage: "/images/dest-chobe-botswana.jpg",
      destinationId: chobePark.id,
      authorId: specialistUser.id,
      authorName: "Victoria Falls Safari Desk",
      sourceNotes: "Kazungula cross-border safari logistics guidance; confirm current visa rules with official immigration before departure.",
    },
    {
      slug: "preparing-for-victoria-falls-safari",
      title: "Packing & Practical Preparation for Air, Land & Water Adventures",
      category: "Travel preparation",
      excerpt:
        "Currency tips, clothing choices for open 4x4 drives, camera glare tips for helicopter flights, and river safety essentials.",
      content:
        "Packing thoughtfully for Victoria Falls means balancing early-morning open-vehicle safaris with warm afternoons and spray-filled rainforest walks.\n\n**Currency & Park Fees:** Clean US Dollar bills (printed 2013 or later, crisp and untorn) remain the most practical currency for park entrance fees, optional gratuities, and craft markets.\n\n**Clothing by Element:**\n- **Air (Helicopter Flights):** Wear darker shirts or jackets to minimize reflection against the curved canopy windows.\n- **Land (Game Drives):** Neutral olive, khaki, or stone tones paired with a warm fleece for dawn drives between May and August.\n- **Water (Rafting & Cruises):** Secure strap sandals or old trainers for Batoka Gorge rafting, plus a light windbreaker for sunset cruises.",
      featuredImage: "/images/day-sunrise-coffee.jpg",
      destinationId: zambeziPark.id,
      authorId: adminUser.id,
      authorName: "Operations Desk — Victoria Falls",
      sourceNotes: "Local guest preparation advisory.",
    },
  ];

  for (const art of articles) {
    await prisma.journalArticle.upsert({
      where: { slug: art.slug },
      update: {},
      create: {
        ...art,
        status: PublishStatus.PUBLISHED,
      },
    });
  }

  // 8. Demo Customer, Enquiry, Quotation Storybook & Booking Passport (labelled clearly as Demo Preview records)
  const demoCustomer = await prisma.customer.upsert({
    where: { email: "preview.guest@example.com" },
    update: {},
    create: {
      email: "preview.guest@example.com",
      fullName: "Demo Preview Traveller",
      phone: "+263 71 000 0000",
      country: "United Kingdom",
      notes: "Sample demonstration customer record for previewing Safari Storybook and Journey Passport.",
    },
  });

  const demoEnquiry = await prisma.enquiry.upsert({
    where: { referenceCode: "RAS-E-DEMO01" },
    update: {},
    create: {
      referenceCode: "RAS-E-DEMO01",
      customerId: demoCustomer.id,
      assignedUserId: specialistUser.id,
      fullName: "Demo Preview Traveller",
      email: "preview.guest@example.com",
      contactChannel: "WEB",
      leadSource: "DEMO_PREVIEW",
      stage: EnquiryStage.PROPOSAL_SENT,
      motivation: "wildlife",
      travellerType: "couple",
      adultsCount: 2,
      childrenCount: 0,
      travelDateMode: "FLEXIBLE",
      preferredMonth: "August 2027",
      durationDays: 3,
      budgetTier: "COMFORT",
      selectedSlugs: [
        "12-13-min-helicopter-flight",
        "sunset-cruise",
        "game-drive-zambezi-np",
        "guided-victoria-falls-tour",
      ],
      message: "Demonstration enquiry record for testing the CRM, Safari Storybook, and Checkout flow.",
      estimatedValueCents: 91000,
      resumeTokenHash: sha256("demo-resume-token-2026"),
    },
  });

  const storybookToken = "demo-storybook-preview-token-2026";
  const existingQuote = await prisma.quotation.findUnique({ where: { referenceCode: "RAS-Q-DEMO01" } });
  if (!existingQuote) {
    const q = await prisma.quotation.create({
      data: {
        referenceCode: "RAS-Q-DEMO01",
        enquiryId: demoEnquiry.id,
        customerId: demoCustomer.id,
        assignedUserId: specialistUser.id,
        title: "Demo Preview — Victoria Falls & Zambezi Escape (2 Adults)",
        travellerName: "Demo Preview Traveller",
        travelDateLabel: "August 2027 (Flexible 3-Day Window)",
        adultsCount: 2,
        childrenCount: 0,
        status: QuotationStatus.SENT,
        accessTokenHash: sha256(storybookToken),
        tokenExpiresAt: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000),
        validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      },
    });

    await prisma.quotationVersion.create({
      data: {
        quotationId: q.id,
        versionNumber: 1,
        welcomeMessage:
          "Welcome to your sample Safari Storybook. This demonstration proposal illustrates how Roaming Africa Safaris presents tailored Victoria Falls itineraries with transparent itemised USD pricing before you accept and pay.",
        routeSummary: "Victoria Falls Rainforest → Upper Zambezi River → Zambezi National Park",
        dayByDaySnapshot: [
          {
            day: 1,
            title: "Arrival, Rainforest Mist & Sunset Cruise",
            details: "Guided Victoria Falls Tour in the afternoon followed by our 2.5-hour Sunset Cruise on the upper Zambezi.",
          },
          {
            day: 2,
            title: "Zambezi Dawn Game Drive & Flight of Angels",
            details: "06:00 open 4x4 Game Drive in Zambezi National Park and a 12–13 min Helicopter Flight over the Falls.",
          },
        ],
        accommodationNotes: "Activity-only demonstration proposal; accommodation tier can be added on revision.",
        transportNotes: "Includes return activity transfers within Victoria Falls town.",
        inclusions: [
          "Guided Victoria Falls Tour (2 adults)",
          "Sunset Cruise with beverages & light snacks (2 adults)",
          "Zambezi National Park Game Drive (2 adults)",
          "12–13 min Helicopter Flight (2 adults)",
        ],
        exclusions: [
          "National Parks & aviation statutory entrance fees (itemised separately at confirmation)",
          "Flights, travel insurance, and accommodation",
        ],
        cancellationTerms:
          "Demonstration terms: Free modification up to 14 days prior where operator availability allows; operator cancellation rules apply upon supplier confirmation.",
        paymentSchedule: "30% deposit on acceptance, remaining 70% balance due 30 days prior to travel.",
        depositPercent: 30,
        subtotalCents: 91000,
        feesCents: 0,
        discountCents: 0,
        totalCents: 91000,
        currency: "USD",
        items: {
          create: [
            {
              itemType: "EXPERIENCE",
              title: "Guided Victoria Falls Tour (2 × $70)",
              quantity: 2,
              unitPriceCents: 7000,
              totalCents: 14000,
              sortOrder: 1,
            },
            {
              itemType: "EXPERIENCE",
              title: "Sunset Cruise (2 × $70)",
              quantity: 2,
              unitPriceCents: 7000,
              totalCents: 14000,
              sortOrder: 2,
            },
            {
              itemType: "EXPERIENCE",
              title: "Game Drive — Zambezi National Park (2 × $105)",
              quantity: 2,
              unitPriceCents: 10500,
              totalCents: 21000,
              sortOrder: 3,
            },
            {
              itemType: "EXPERIENCE",
              title: "12–13 min Helicopter Flight (2 × $210)",
              quantity: 2,
              unitPriceCents: 21000,
              totalCents: 42000,
              sortOrder: 4,
            },
          ],
        },
      },
    });
  }

  const passportToken = "demo-passport-preview-token-2026";
  const existingBooking = await prisma.booking.findUnique({ where: { referenceCode: "RAS-B-DEMO01" } });
  if (!existingBooking) {
    const demoBooking = await prisma.booking.create({
      data: {
        referenceCode: "RAS-B-DEMO01",
        customerId: demoCustomer.id,
        assignedUserId: specialistUser.id,
        bookingMode: BookingMode.ASSISTED,
        bookingStatus: BookingStatus.CONFIRMED,
        paymentStatus: PaymentStatus.DEPOSIT_RECEIVED,
        title: "Demo Preview — Zambezi & Chobe Highlights (2 Adults)",
        travelDateLabel: "14 – 16 September 2027",
        adultsCount: 2,
        childrenCount: 0,
        currency: "USD",
        subtotalCents: 56000,
        feesCents: 0,
        discountCents: 0,
        totalCents: 56000,
        depositPercent: 30,
        depositRequiredCents: 16800,
        paidCents: 16800,
        balanceDueDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
        cancellationTerms:
          "Demonstration booking: standard operator cancellation terms apply. Remaining balance due 30 days prior to travel.",
        pickupDetails: "07:00 Hotel Lobby Pickup (Victoria Falls Town) for Chobe Transfer; 16:00 Jetty Transfer for Sunset Cruise.",
        supplierRef: "DEMO-CONF-2027",
        itinerarySnapshot: [
          {
            day: 1,
            title: "Upper Zambezi Sunset Cruise",
            pickup: "16:00 Hotel Reception",
            notes: "Bring light evening layer and camera.",
          },
          {
            day: 2,
            title: "Full Day Chobe Safari (Botswana)",
            pickup: "07:00 Hotel Reception",
            notes: "Original valid passport mandatory for Kazungula border crossing.",
          },
        ],
        passportTokenHash: sha256(passportToken),
        passportExpiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        confirmedAt: new Date(),
        items: {
          create: [
            {
              title: "Sunset Cruise (2 Adults × $70)",
              quantity: 2,
              unitPriceCents: 7000,
              totalCents: 14000,
              supplierStatus: "CONFIRMED",
            },
            {
              title: "Full Day Chobe Trip (2 Adults × $210)",
              quantity: 2,
              unitPriceCents: 21000,
              totalCents: 42000,
              supplierStatus: "CONFIRMED",
            },
          ],
        },
        payments: {
          create: [
            {
              provider: "BANK_TRANSFER",
              providerRef: "DEMO-EFT-16800",
              amountCents: 16800,
              currency: "USD",
              paymentType: "DEPOSIT",
              receiptNumber: "RCP-DEMO-0001",
              reconciledBy: "Finance & Reconciliation Desk",
              notes: "Sample reconciled 30% deposit for Journey Passport preview.",
            },
          ],
        },
        invoices: {
          create: [
            {
              invoiceNumber: "RCP-DEMO-0001",
              kind: "RECEIPT",
              amountCents: 16800,
              currency: "USD",
              lineItems: [
                {
                  description: "30% Deposit — Demo Preview Zambezi & Chobe Highlights",
                  amountCents: 16800,
                },
              ],
            },
          ],
        },
      },
    });
    console.log(`Seeded Demo Booking Passport: ${demoBooking.referenceCode}`);
  }

  // 9. Demo Standalone Custom Payment Link (/pay/demo-payment-link-token-2026)
  // Illustrates $2,000 itinerary with $500 deposit received and $1,500 outstanding balance.
  const demoPayToken = "demo-payment-link-token-2026";
  const existingPayReq = await prisma.paymentRequest.findUnique({
    where: { referenceCode: "RAS-PR-DEMO01" },
  });
  if (!existingPayReq) {
    await prisma.paymentRequest.create({
      data: {
        referenceCode: "RAS-PR-DEMO01",
        tokenHash: sha256(demoPayToken),
        encryptedToken: encryptPaymentToken(demoPayToken),
        createdById: adminUser.id,
        customerId: demoCustomer.id,
        clientName: "Demo Preview Traveller",
        clientEmail: "preview.guest@example.com",
        clientPhone: "+263 71 000 0000",
        clientCountry: "United Kingdom",
        title: "Demo Preview — Bespoke 5-Day Victoria Falls & Chobe Quotation",
        description:
          "Demonstration standalone payment request showing deposit settled ($500) and remaining balance payable ($1,500) independent of cart checkout.",
        serviceDateLabel: "September 2027",
        notesToClient:
          "Thank you for choosing Roaming Africa Safaris. Your US$500 deposit has been reconciled; the remaining balance of US$1,500 is due 30 days before travel.",
        paymentMode: "BALANCE",
        currency: "USD",
        subtotalCents: 200000,
        discountCents: 0,
        taxCents: 0,
        totalCents: 200000,
        amountDueCents: 150000,
        paidCents: 50000,
        refundedCents: 0,
        allowPartialPayment: false,
        status: PaymentRequestStatus.PARTIALLY_PAID,
        paymentDeadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        expiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
        items: {
          create: [
            {
              title: "Victoria Falls Riverfront Lodge (4 Nights, 2 Adults)",
              description: "Tailored bed & breakfast accommodation arrangement",
              quantity: 1,
              unitPriceCents: 124000,
              totalCents: 124000,
              sortOrder: 1,
            },
            {
              title: "Full Day Chobe Safari & Sunset Cruise Package",
              description: "2 Adults — boat safari, 4x4 drive & upper Zambezi cruise",
              quantity: 2,
              unitPriceCents: 28000,
              totalCents: 56000,
              sortOrder: 2,
            },
            {
              title: "Victoria Falls Airport & Local Transfers",
              description: "Private return VFA airport & activity transfers",
              quantity: 1,
              unitPriceCents: 20000,
              totalCents: 20000,
              sortOrder: 3,
            },
          ],
        },
        allocations: {
          create: [
            {
              merchantReference: "RAS-PR-DEMO01-DEP",
              idempotencyKey: "demo-seed-deposit-500",
              provider: PaymentProvider.BANK_TRANSFER,
              channel: "OFFLINE_BANK",
              amountCents: 50000,
              currency: "USD",
              status: PaymentAttemptStatus.VERIFIED,
              gatewayRef: "DEMO-EFT-50000",
              receiptNumber: "RCP-PR-DEMO01",
              recordedBy: "Finance & Reconciliation Desk",
              notes: "Initial US$500 deposit reconciled.",
              paidAt: new Date(),
            },
          ],
        },
      },
    });
    console.log("Seeded Demo Standalone Payment Link: RAS-PR-DEMO01");
  }

  console.log("Seed completed successfully.");
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
