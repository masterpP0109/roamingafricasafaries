import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/lib/db";
import {
  normalizeSiteFrontendContent,
  type SiteFrontendContent,
} from "@/lib/site-content";

export type SiteWorkflowControls = {
  bookingRequestsEnabled: boolean;
  onlinePaymentsEnabled: boolean;
  defaultDepositPercent: number;
};

export type SiteCmsConfig = {
  mediaOverrides: Record<string, string>;
  workflow: SiteWorkflowControls;
  content: SiteFrontendContent;
};

export type SiteImageSource = {
  url: string;
  label: string;
};

export const DEFAULT_SITE_WORKFLOW_CONTROLS: SiteWorkflowControls = {
  bookingRequestsEnabled: true,
  onlinePaymentsEnabled: true,
  defaultDepositPercent: 30,
};

export const SITE_STATIC_IMAGE_SOURCES: SiteImageSource[] = [
  { url: "/images/day-sunrise-coffee.jpg", label: "Day in the Wild — sunrise coffee" },
  { url: "/images/day-game-drive.jpg", label: "Day in the Wild — game drive" },
  { url: "/images/day-lodge-stillness.jpg", label: "Day in the Wild — lodge" },
  { url: "/images/day-golden-hour.jpg", label: "Day in the Wild — golden hour" },
  { url: "/images/air-helicopter-falls.jpg", label: "Helicopter experience" },
  {
    url: "/images/Experiences/Guided Tour of the Falls_/Tour-of-the-falls-7-scaled.jpg",
    label: "Homepage — guided tour",
  },
  { url: "/images/land-zambezi-wildlife.jpg", label: "Homepage — Zambezi wildlife" },
  { url: "/images/water-zambezi-sunset.jpg", label: "Zambezi sunset" },
  {
    url: "/images/Experiences/Chobe Day Trip_/Chobe-1-1-scaled.jpg",
    label: "Safari journeys page",
  },
  {
    url: "/images/Experiences/Flight of Angels/Heli-8-scaled.jpg",
    label: "Destinations page",
  },
  {
    url: "/images/Experiences/White Water Rafting_/whitewater-rafting-images-2.jpg",
    label: "Experiences page",
  },
  {
    url: "/images/Experiences/Rhino Tracking Safari/White-Rhino-Tracking-1.jpg",
    label: "Responsible travel page",
  },
  {
    url: "/images/Experiences/Game Drive/Game-Drive-2-scaled.jpg",
    label: "Our guides page",
  },
  {
    url: "/images/accomodation/Victoria Falls Safari Lodge/sunset-from-victoria-falls-safari-lodge.jpg",
    label: "About page",
  },
  {
    url: "/images/accomodation/Victoria Falls Hotel/the-grande-dame-of-victoria.jpg",
    label: "Accommodations page",
  },
  {
    url: "/images/gallery/WhatsApp Image 2026-12-01 at 19.53.40.jpeg",
    label: "Gallery page",
  },
  {
    url: "/images/gallery/WhatsApp Image 2026-12-01 at 19.53.40 (1).jpeg",
    label: "Safari planner page",
  },
  { url: "/images/hero-victoria-falls.jpg", label: "Default content image" },
  { url: "/images/logo/roamingAfricaLogo.jpeg", label: "Brand logo" },
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function normalizeWorkflow(value: unknown): SiteWorkflowControls {
  const raw = isRecord(value) ? value : {};
  const depositPercent = raw.defaultDepositPercent;
  return {
    bookingRequestsEnabled:
      typeof raw.bookingRequestsEnabled === "boolean"
        ? raw.bookingRequestsEnabled
        : DEFAULT_SITE_WORKFLOW_CONTROLS.bookingRequestsEnabled,
    onlinePaymentsEnabled:
      typeof raw.onlinePaymentsEnabled === "boolean"
        ? raw.onlinePaymentsEnabled
        : DEFAULT_SITE_WORKFLOW_CONTROLS.onlinePaymentsEnabled,
    defaultDepositPercent:
      typeof depositPercent === "number" &&
      Number.isInteger(depositPercent) &&
      depositPercent >= 0 &&
      depositPercent <= 100
        ? depositPercent
        : DEFAULT_SITE_WORKFLOW_CONTROLS.defaultDepositPercent,
  };
}

function normalizeMediaOverrides(value: unknown): Record<string, string> {
  if (!isRecord(value)) return {};
  return Object.fromEntries(
    Object.entries(value).filter(
      ([source, target]) =>
        source.length <= 600 &&
        typeof target === "string" &&
        target.length <= 600
    )
  ) as Record<string, string>;
}

export async function getSiteCmsConfig(): Promise<SiteCmsConfig> {
  "use cache";
  cacheLife("hours");
  cacheTag("site-cms");

  const settings = await db.siteSetting.findMany({
    where: {
      key: {
        in: ["frontend_media_overrides", "workflow_controls", "frontend_content"],
      },
    },
    select: { key: true, value: true },
  });
  const byKey = new Map(settings.map((setting) => [setting.key, setting.value]));

  return {
    mediaOverrides: normalizeMediaOverrides(
      byKey.get("frontend_media_overrides")
    ),
    workflow: normalizeWorkflow(byKey.get("workflow_controls")),
    content: normalizeSiteFrontendContent(byKey.get("frontend_content")),
  };
}

export async function getDraftSiteCmsState(): Promise<{
  hasDraft: boolean;
  draftMediaOverrides: Record<string, string> | null;
  draftWorkflow: SiteWorkflowControls | null;
  draftContent: SiteFrontendContent | null;
}> {
  const settings = await db.siteSetting.findMany({
    where: {
      key: {
        in: [
          "frontend_media_overrides_draft",
          "workflow_controls_draft",
          "frontend_content_draft",
        ],
      },
    },
    select: { key: true, value: true },
  });
  const byKey = new Map(settings.map((s) => [s.key, s.value]));
  const hasDraft = byKey.size > 0;
  return {
    hasDraft,
    draftMediaOverrides: byKey.has("frontend_media_overrides_draft")
      ? normalizeMediaOverrides(byKey.get("frontend_media_overrides_draft"))
      : null,
    draftWorkflow: byKey.has("workflow_controls_draft")
      ? normalizeWorkflow(byKey.get("workflow_controls_draft"))
      : null,
    draftContent: byKey.has("frontend_content_draft")
      ? normalizeSiteFrontendContent(byKey.get("frontend_content_draft"))
      : null,
  };
}

export async function getSiteWorkflowControls(): Promise<SiteWorkflowControls> {
  const [workflowSetting, commercialSetting] = await Promise.all([
    db.siteSetting.findUnique({
      where: { key: "workflow_controls" },
      select: { value: true },
    }),
    db.siteSetting.findUnique({
      where: { key: "commercial_policy" },
      select: { value: true },
    }),
  ]);
  const workflow = normalizeWorkflow(workflowSetting?.value);
  const workflowValue = isRecord(workflowSetting?.value)
    ? workflowSetting.value
    : {};
  const commercial = isRecord(commercialSetting?.value)
    ? commercialSetting.value
    : {};
  const configuredDeposit =
    typeof workflowValue.defaultDepositPercent === "number"
      ? workflowValue.defaultDepositPercent
      : commercial.defaultDepositPercent;

  return {
    ...workflow,
    defaultDepositPercent:
      typeof configuredDeposit === "number" &&
      Number.isInteger(configuredDeposit) &&
      configuredDeposit >= 0 &&
      configuredDeposit <= 100
        ? configuredDeposit
        : workflow.defaultDepositPercent,
  };
}

export async function getSiteImageSourceInventory(): Promise<SiteImageSource[]> {
  const [destinations, experiences, accommodations, journeys, articles, assets] =
    await Promise.all([
      db.destination.findMany({
        select: { name: true, featuredImage: true, galleryImages: true, ogImage: true },
      }),
      db.experience.findMany({
        select: { title: true, featuredImage: true, galleryImages: true, ogImage: true },
      }),
      db.accommodation.findMany({
        select: {
          name: true,
          featuredImage: true,
          galleryImages: true,
          ogImage: true,
          rooms: { select: { name: true, featuredImage: true, galleryImages: true } },
        },
      }),
      db.safariJourney.findMany({
        select: { title: true, featuredImage: true, galleryImages: true, ogImage: true },
      }),
      db.journalArticle.findMany({
        select: { title: true, featuredImage: true, ogImage: true },
      }),
      db.mediaAsset.findMany({
        where: { mediaType: "IMAGE", isPublished: true },
        select: { url: true, title: true, mediaType: true },
      }),
    ]);

  const sources = new Map<string, Set<string>>();
  function add(url: string | null | undefined, label: string) {
    if (!url?.trim()) return;
    const labels = sources.get(url) ?? new Set<string>();
    labels.add(label);
    sources.set(url, labels);
  }
  function addMany(urls: string[], label: string) {
    for (const url of urls) add(url, label);
  }

  for (const item of SITE_STATIC_IMAGE_SOURCES) add(item.url, item.label);
  for (const destination of destinations) {
    add(destination.featuredImage, `${destination.name} — featured`);
    addMany(destination.galleryImages, `${destination.name} — gallery`);
    add(destination.ogImage, `${destination.name} — social image`);
  }
  for (const experience of experiences) {
    add(experience.featuredImage, `${experience.title} — featured`);
    addMany(experience.galleryImages, `${experience.title} — gallery`);
    add(experience.ogImage, `${experience.title} — social image`);
  }
  for (const accommodation of accommodations) {
    add(accommodation.featuredImage, `${accommodation.name} — featured`);
    addMany(accommodation.galleryImages, `${accommodation.name} — gallery`);
    add(accommodation.ogImage, `${accommodation.name} — social image`);
    for (const room of accommodation.rooms) {
      add(room.featuredImage, `${accommodation.name} / ${room.name} — featured`);
      addMany(room.galleryImages, `${accommodation.name} / ${room.name} — gallery`);
    }
  }
  for (const journey of journeys) {
    add(journey.featuredImage, `${journey.title} — featured`);
    addMany(journey.galleryImages, `${journey.title} — gallery`);
    add(journey.ogImage, `${journey.title} — social image`);
  }
  for (const article of articles) {
    add(article.featuredImage, `${article.title} — journal image`);
    add(article.ogImage, `${article.title} — social image`);
  }
  for (const asset of assets) add(asset.url, asset.title || "Media library image");

  return Array.from(sources, ([url, labels]) => ({
    url,
    label: Array.from(labels).join(" · "),
  })).sort((a, b) => a.label.localeCompare(b.label));
}
