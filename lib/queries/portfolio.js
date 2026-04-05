import { unstable_cache } from "next/cache";
import { connectDB } from "@/lib/mongodb";
import Photo from "@/models/Photo";
import Video from "@/models/Video";
import Category from "@/models/Category";

/** Next.js cache tags — use with revalidateTag() after admin / like mutations */
export const TAG_PHOTOS = "portfolio-photos";
export const TAG_VIDEOS = "portfolio-videos";
export const TAG_CATEGORIES = "portfolio-categories";

const POPULATE_CATEGORY = {
  path: "category",
  select: "name slug type order",
};

const REVALIDATE_SEC = 60;

async function queryPhotos(categorySlug, featuredOnly) {
  await connectDB();
  const filter = {};
  if (categorySlug) {
    const cat = await Category.findOne({ slug: categorySlug })
      .select("_id")
      .lean();
    if (cat) filter.category = cat._id;
  }
  if (featuredOnly === true) filter.featured = true;

  return Photo.find(filter)
    .populate(POPULATE_CATEGORY)
    .sort({ createdAt: -1 })
    .lean();
}

async function queryVideos(categorySlug, featuredOnly) {
  await connectDB();
  const filter = {};
  if (categorySlug) {
    const cat = await Category.findOne({ slug: categorySlug })
      .select("_id")
      .lean();
    if (cat) filter.category = cat._id;
  }
  if (featuredOnly === true) filter.featured = true;

  return Video.find(filter)
    .populate(POPULATE_CATEGORY)
    .sort({ createdAt: -1 })
    .lean();
}

async function queryCategories(type) {
  await connectDB();
  const filter =
    type && ["photo", "video", "both"].includes(type) ? { type } : {};
  return Category.find(filter).sort({ order: 1, createdAt: 1 }).lean();
}

function normalizeCategoryType(type) {
  return type && ["photo", "video", "both"].includes(type) ? type : null;
}

/**
 * Cached photos list (public GET /api/photos and server pages).
 * @param {{ categorySlug?: string | null, featuredOnly?: boolean }} opts
 */
export function getPhotosPublic(opts = {}) {
  const categorySlug = opts.categorySlug ?? null;
  const featuredOnly = opts.featuredOnly === true;
  return unstable_cache(
    () => queryPhotos(categorySlug, featuredOnly),
    [
      "portfolio-photos",
      categorySlug ?? "all",
      featuredOnly ? "featured" : "all",
    ],
    { revalidate: REVALIDATE_SEC, tags: [TAG_PHOTOS] }
  )();
}

export function getVideosPublic(opts = {}) {
  const categorySlug = opts.categorySlug ?? null;
  const featuredOnly = opts.featuredOnly === true;
  return unstable_cache(
    () => queryVideos(categorySlug, featuredOnly),
    [
      "portfolio-videos",
      categorySlug ?? "all",
      featuredOnly ? "featured" : "all",
    ],
    { revalidate: REVALIDATE_SEC, tags: [TAG_VIDEOS] }
  )();
}

export function getCategoriesPublic(opts = {}) {
  const type = normalizeCategoryType(opts.type);
  return unstable_cache(
    () => queryCategories(type),
    ["portfolio-categories", type ?? "all"],
    { revalidate: REVALIDATE_SEC, tags: [TAG_CATEGORIES] }
  )();
}
