"use client";

import { useEffect, useCallback } from "react";
import { X, ChevronLeft, ChevronRight, Heart } from "lucide-react";
import VideoPlayer from "@/components/VideoPlayer";

export default function VideoLightbox({
  videos,
  index,
  onClose,
  onNavigate,
}) {
  const video = videos[index];

  const go = useCallback(
    (dir) => {
      const next = index + dir;
      if (next >= 0 && next < videos.length) onNavigate(next);
    },
    [index, videos.length, onNavigate]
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

  if (!video) return null;

  return (
    <div className="fixed inset-0 z-[100] flex flex-col bg-black/95 backdrop-blur-md">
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
          aria-label="Previous video"
          onClick={() => go(-1)}
          className="absolute left-2 top-1/2 z-[110] -translate-y-1/2 rounded-full border border-white/10 p-2 text-foreground hover:bg-white/10 md:left-6"
        >
          <ChevronLeft size={28} />
        </button>
      )}
      {index < videos.length - 1 && (
        <button
          type="button"
          aria-label="Next video"
          onClick={() => go(1)}
          className="absolute right-2 top-1/2 z-[110] -translate-y-1/2 rounded-full border border-white/10 p-2 text-foreground hover:bg-white/10 md:right-6"
        >
          <ChevronRight size={28} />
        </button>
      )}

      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-4 pb-8 pt-16">
        <VideoPlayer
          key={video._id}
          videoUrl={video.videoUrl}
          autoPlay
          title={video.title}
          className="w-full"
        />
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-foreground">
          <div>
            <h2 className="font-serif text-2xl">{video.title}</h2>
            <p className="text-sm text-foreground/70">
              {video.category?.name}
            </p>
          </div>
          <div className="flex items-center gap-2 text-sm text-foreground/80">
            <Heart className="h-4 w-4 text-accent" />
            <span>{video.likeCount ?? 0}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
