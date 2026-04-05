"use client";

import { useEffect, useCallback } from "react";
import Image from "next/image";
import { X, ChevronLeft, ChevronRight, Heart } from "lucide-react";
import { cloudinaryImageUrl } from "@/lib/cloudinaryUrl";
import { IMG_LIGHTBOX } from "@/lib/constants";

export default function PhotoLightbox({
  photos,
  index,
  onClose,
  onNavigate,
}) {
  const photo = photos[index];

  const go = useCallback(
    (dir) => {
      const next = index + dir;
      if (next >= 0 && next < photos.length) onNavigate(next);
    },
    [index, photos.length, onNavigate]
  );

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "ArrowRight") go(1);
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [go, onClose]);

  if (!photo) return null;

  const src = cloudinaryImageUrl(photo.imageUrl, IMG_LIGHTBOX);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 backdrop-blur-sm">
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="absolute right-4 top-4 z-[110] rounded-full border border-white/10 p-2 text-foreground hover:bg-white/10"
      >
        <X size={22} />
      </button>
      {index > 0 && (
        <button
          type="button"
          aria-label="Previous"
          onClick={() => go(-1)}
          className="absolute left-2 z-[110] rounded-full border border-white/10 p-2 text-foreground hover:bg-white/10 md:left-6"
        >
          <ChevronLeft size={28} />
        </button>
      )}
      {index < photos.length - 1 && (
        <button
          type="button"
          aria-label="Next"
          onClick={() => go(1)}
          className="absolute right-2 z-[110] rounded-full border border-white/10 p-2 text-foreground hover:bg-white/10 md:right-6"
        >
          <ChevronRight size={28} />
        </button>
      )}

      <div className="relative mx-auto flex max-h-[90vh] max-w-6xl flex-col px-4 pt-14">
        <div className="relative max-h-[78vh] min-h-[40vh] w-full flex-1">
          <Image
            src={src}
            alt={photo.title}
            fill
            className="object-contain"
            sizes="100vw"
            priority
            quality={95}
            placeholder={photo.blurDataUrl ? "blur" : "empty"}
            blurDataURL={photo.blurDataUrl || undefined}
          />
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-foreground">
          <div>
            <h2 className="font-serif text-2xl">{photo.title}</h2>
            <p className="text-sm text-foreground/70">
              {photo.category?.name}
            </p>
          </div>
          <div className="flex items-center gap-2 text-sm text-foreground/80">
            <Heart className="h-4 w-4 text-accent" />
            <span>{photo.likeCount ?? 0}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
