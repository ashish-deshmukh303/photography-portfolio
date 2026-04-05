import { revalidateTag } from "next/cache";
import {
  TAG_PHOTOS,
  TAG_VIDEOS,
  TAG_CATEGORIES,
} from "@/lib/queries/portfolio";
import { TAG_SITE_SETTINGS } from "@/lib/queries/siteSettings";

export function revalidatePhotosCache() {
  revalidateTag(TAG_PHOTOS);
}

export function revalidateVideosCache() {
  revalidateTag(TAG_VIDEOS);
}

export function revalidateCategoriesCache() {
  revalidateTag(TAG_CATEGORIES);
}

export function revalidateSiteSettingsCache() {
  revalidateTag(TAG_SITE_SETTINGS);
}

/** After likes — counts are denormalized on Photo/Video documents */
export function revalidateMediaCaches() {
  revalidateTag(TAG_PHOTOS);
  revalidateTag(TAG_VIDEOS);
}
