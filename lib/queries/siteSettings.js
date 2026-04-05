import { unstable_cache } from "next/cache";
import { connectDB } from "@/lib/mongodb";
import SiteSettings from "@/models/SiteSettings";
import { mergeSiteSettings } from "@/lib/mergeSiteSettings";

export const TAG_SITE_SETTINGS = "site-settings";

const REVALIDATE_SEC = 60;

const POPULATE_HERO = [
  {
    path: "heroPhoto",
    select: "title imageUrl publicId blurDataUrl category createdAt",
    populate: { path: "category", select: "name slug type order" },
  },
  {
    path: "heroSliderPhotos",
    select: "title imageUrl publicId blurDataUrl category createdAt",
    populate: { path: "category", select: "name slug type order" },
  },
];

async function querySiteSettingsDoc() {
  await connectDB();
  const doc = await SiteSettings.findOne({ key: "main" })
    .populate(POPULATE_HERO)
    .lean();
  return doc || null;
}

export function getSiteSettingsPublic() {
  return unstable_cache(
    async () => {
      const raw = await querySiteSettingsDoc();
      return mergeSiteSettings(raw);
    },
    ["site-settings", "main", "v2"],
    { revalidate: REVALIDATE_SEC, tags: [TAG_SITE_SETTINGS] }
  )();
}
