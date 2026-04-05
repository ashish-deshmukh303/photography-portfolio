"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import MediaTypeToggle from "@/components/MediaTypeToggle";
import CategoryFilter from "@/components/CategoryFilter";
import GalleryVirtualPhotos from "@/components/GalleryVirtualPhotos";
import GalleryVirtualVideos from "@/components/GalleryVirtualVideos";

const PhotoLightbox = dynamic(() => import("@/components/PhotoLightbox"), {
  ssr: false,
});
const VideoLightbox = dynamic(() => import("@/components/VideoLightbox"), {
  ssr: false,
});

const PHOTO_PAGE = 9;
const VIDEO_PAGE = 6;

function filterCategories(mediaMode, categories) {
  if (mediaMode === "photo") {
    return categories.filter((c) => c.type === "photo" || c.type === "both");
  }
  if (mediaMode === "video") {
    return categories.filter((c) => c.type === "video" || c.type === "both");
  }
  return categories;
}

function filterByCategory(items, slug) {
  if (!slug) return items;
  return items.filter((x) => x.category?.slug === slug);
}

export default function GalleryClient({
  initialPhotos,
  initialVideos,
  categories,
}) {
  const [mediaMode, setMediaMode] = useState("all");
  const [categorySlug, setCategorySlug] = useState(null);
  const [photoIdx, setPhotoIdx] = useState(null);
  const [videoIdx, setVideoIdx] = useState(null);
  const [photoLimit, setPhotoLimit] = useState(PHOTO_PAGE);
  const [videoLimit, setVideoLimit] = useState(VIDEO_PAGE);

  const tabsCategories = useMemo(
    () => filterCategories(mediaMode === "all" ? "all" : mediaMode, categories),
    [categories, mediaMode]
  );

  const filteredPhotos = useMemo(() => {
    let list = initialPhotos;
    if (mediaMode === "video") list = [];
    else list = filterByCategory(list, categorySlug);
    return list;
  }, [initialPhotos, mediaMode, categorySlug]);

  const filteredVideos = useMemo(() => {
    let list = initialVideos;
    if (mediaMode === "photo") list = [];
    else list = filterByCategory(list, categorySlug);
    return list;
  }, [initialVideos, mediaMode, categorySlug]);

  useEffect(() => {
    setPhotoLimit(PHOTO_PAGE);
    setVideoLimit(VIDEO_PAGE);
  }, [categorySlug, mediaMode]);

  const visiblePhotos = useMemo(
    () => filteredPhotos.slice(0, photoLimit),
    [filteredPhotos, photoLimit]
  );
  const visibleVideos = useMemo(
    () => filteredVideos.slice(0, videoLimit),
    [filteredVideos, videoLimit]
  );

  const lightboxPhotos = useMemo(() => {
    if (mediaMode === "video") return [];
    return filterByCategory(initialPhotos, categorySlug);
  }, [initialPhotos, mediaMode, categorySlug]);

  const lightboxVideos = useMemo(() => {
    if (mediaMode === "photo") return [];
    return filterByCategory(initialVideos, categorySlug);
  }, [initialVideos, mediaMode, categorySlug]);

  const openPhoto = (photo) => {
    const i = lightboxPhotos.findIndex((p) => p._id === photo._id);
    setPhotoIdx(i >= 0 ? i : 0);
  };

  const openVideo = (video) => {
    const i = lightboxVideos.findIndex((v) => v._id === video._id);
    setVideoIdx(i >= 0 ? i : 0);
  };

  const canLoadMorePhotos = photoLimit < filteredPhotos.length;
  const canLoadMoreVideos = videoLimit < filteredVideos.length;

  return (
    <div className="w-full space-y-10 pb-20 pt-24 sm:pb-24 sm:pt-28">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <h1 className="font-serif text-4xl text-foreground md:text-5xl">
            Gallery
          </h1>
          <MediaTypeToggle value={mediaMode} onChange={setMediaMode} />
        </div>
        <CategoryFilter
          categories={tabsCategories}
          activeSlug={categorySlug}
          onSelect={setCategorySlug}
        />
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {mediaMode !== "video" && filteredPhotos.length > 0 && (
          <section className="mb-16">
            <h2 className="mb-6 font-serif text-2xl text-foreground/90">
              Photography
            </h2>
            <GalleryVirtualPhotos photos={visiblePhotos} onOpen={openPhoto} />
            {canLoadMorePhotos && (
              <div className="mt-10 flex justify-center">
                <button
                  type="button"
                  onClick={() =>
                    setPhotoLimit((n) => n + PHOTO_PAGE)
                  }
                  className="rounded-full border border-white/10 bg-card/40 px-8 py-3 text-xs font-medium uppercase tracking-[0.25em] text-foreground/85 transition-all hover:border-accent/30 hover:bg-card"
                >
                  Load more
                </button>
              </div>
            )}
          </section>
        )}

        {mediaMode !== "photo" && filteredVideos.length > 0 && (
          <section>
            <h2 className="mb-6 font-serif text-2xl text-foreground/90">
              Motion
            </h2>
            <GalleryVirtualVideos
              videos={visibleVideos}
              onOpenVideo={openVideo}
            />
            {canLoadMoreVideos && (
              <div className="mt-10 flex justify-center">
                <button
                  type="button"
                  onClick={() =>
                    setVideoLimit((n) => n + VIDEO_PAGE)
                  }
                  className="rounded-full border border-white/10 bg-card/40 px-8 py-3 text-xs font-medium uppercase tracking-[0.25em] text-foreground/85 transition-all hover:border-accent/30 hover:bg-card"
                >
                  Load more
                </button>
              </div>
            )}
          </section>
        )}

        {filteredPhotos.length === 0 &&
          filteredVideos.length === 0 &&
          mediaMode !== "all" && (
            <p className="py-20 text-center text-foreground/50">
              Nothing to show for this selection.
            </p>
          )}
      </div>

      {photoIdx !== null && lightboxPhotos.length > 0 && (
        <PhotoLightbox
          photos={lightboxPhotos}
          index={photoIdx}
          onClose={() => setPhotoIdx(null)}
          onNavigate={setPhotoIdx}
        />
      )}

      {videoIdx !== null && lightboxVideos.length > 0 && (
        <VideoLightbox
          videos={lightboxVideos}
          index={videoIdx}
          onClose={() => setVideoIdx(null)}
          onNavigate={setVideoIdx}
        />
      )}
    </div>
  );
}
