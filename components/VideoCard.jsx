"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Heart, Play } from "lucide-react";
import { cloudinaryVideoThumbnail } from "@/lib/cloudinaryUrl";
import { formatDuration } from "@/lib/formatDuration";

export default function VideoCard({ video, onOpen, onLightbox }) {
  const storageKey = `video_${video._id}`;
  const [liked, setLiked] = useState(false);
  const [count, setCount] = useState(video.likeCount ?? 0);
  const [anim, setAnim] = useState(false);

  useEffect(() => {
    setLiked(typeof window !== "undefined" && localStorage.getItem(storageKey) === "true");
  }, [storageKey]);

  useEffect(() => {
    setCount(video.likeCount ?? 0);
  }, [video.likeCount]);

  const thumb =
    video.thumbnailUrl?.length > 0
      ? video.thumbnailUrl
      : cloudinaryVideoThumbnail(video.videoUrl);

  const open = () => {
    onLightbox?.(video);
    onOpen?.(video);
  };

  const toggleLike = async (e) => {
    e.stopPropagation();
    const prevLiked = liked;
    const prevCount = count;
    setLiked(!prevLiked);
    setCount((c) => Math.max(0, c + (prevLiked ? -1 : 1)));
    setAnim(true);
    setTimeout(() => setAnim(false), 400);
    try {
      const res = await fetch("/api/like", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mediaId: video._id, mediaType: "video" }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setLiked(data.liked);
      setCount(data.likeCount);
      localStorage.setItem(storageKey, data.liked ? "true" : "false");
    } catch {
      setLiked(prevLiked);
      setCount(prevCount);
    }
  };

  return (
    <button
      type="button"
      onClick={open}
      className="group relative overflow-hidden rounded-lg border border-white/5 bg-card text-left transition-shadow duration-200 hover:border-accent/30 hover:shadow-lg hover:shadow-black/40"
    >
      <div className="relative aspect-video w-full overflow-hidden">
        <Image
          src={thumb}
          alt={video.title}
          width={800}
          height={450}
          quality={78}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]"
          sizes="(max-width: 640px) 100vw, 400px"
          loading="lazy"
          decoding="async"
        />
        <div className="absolute inset-0 flex items-center justify-center bg-black/25 transition-colors group-hover:bg-black/35">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-black/55 text-foreground ring-2 ring-accent/60 backdrop-blur-sm">
            <Play className="ml-1 h-7 w-7 fill-foreground" />
          </span>
        </div>
        <span className="absolute bottom-2 right-2 rounded bg-black/70 px-2 py-0.5 text-xs tabular-nums text-foreground">
          {formatDuration(video.duration)}
        </span>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-2 bg-gradient-to-t from-black/90 to-transparent p-4 opacity-0 transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100">
          <p className="font-serif text-lg text-foreground">{video.title}</p>
          <p className="text-sm text-foreground/85">
            {video.category?.name}
          </p>
        </div>
        <div className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-black/50 px-2 py-1 backdrop-blur pointer-events-auto">
          <button
            type="button"
            onClick={toggleLike}
            className="flex items-center gap-1 text-sm text-foreground"
            aria-label="Like video"
          >
            <Heart
              size={18}
              className={`transition-transform ${
                anim ? "animate-heart-pop" : ""
              } ${liked ? "fill-accent text-accent" : "text-foreground"}`}
            />
            <span className="tabular-nums">{count}</span>
          </button>
        </div>
      </div>
      <div className="p-3 md:hidden">
        <p className="font-serif text-base text-foreground">{video.title}</p>
        <p className="text-xs text-foreground/60">
          {video.category?.name}
        </p>
      </div>
    </button>
  );
}
