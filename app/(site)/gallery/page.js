import GalleryClient from "@/components/GalleryClient";
import { cloudinaryImageUrl } from "@/lib/cloudinaryUrl";
import { IMG_GRID } from "@/lib/constants";
import {
  getPhotosPublic,
  getVideosPublic,
  getCategoriesPublic,
} from "@/lib/queries/portfolio";

export const revalidate = 60;

export async function generateMetadata() {
  try {
    const photos = await getPhotosPublic({ featuredOnly: true });
    const first = Array.isArray(photos) && photos[0];
    const ogImage = first
      ? cloudinaryImageUrl(first.imageUrl, IMG_GRID)
      : undefined;
    return {
      title: "Gallery",
      description: "Photography and videography portfolio gallery.",
      openGraph: {
        title: "Gallery",
        ...(ogImage ? { images: [{ url: ogImage }] } : {}),
      },
    };
  } catch {
    return { title: "Gallery" };
  }
}

export default async function GalleryPage() {
  const [photos, videos, categories] = await Promise.all([
    getPhotosPublic({}),
    getVideosPublic({}),
    getCategoriesPublic({}),
  ]);

  return (
    <GalleryClient
      initialPhotos={Array.isArray(photos) ? photos : []}
      initialVideos={Array.isArray(videos) ? videos : []}
      categories={Array.isArray(categories) ? categories : []}
    />
  );
}
