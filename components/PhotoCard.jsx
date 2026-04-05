"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Heart } from "lucide-react";
import { cloudinaryImageUrl } from "@/lib/cloudinaryUrl";
import { IMG_GRID } from "@/lib/constants";

export default function PhotoCard({
  photo,
  onOpen,
  priority = false,
  noOuterMb = false,
}) {
  const storageKey = `photo_${photo._id}`;
  const [liked, setLiked] = useState(false);
  const [count, setCount] = useState(photo.likeCount ?? 0);
  const [anim, setAnim] = useState(false);

  useEffect(() => {
    setLiked(typeof window !== "undefined" && localStorage.getItem(storageKey) === "true");
  }, [storageKey]);

  useEffect(() => {
    setCount(photo.likeCount ?? 0);
  }, [photo.likeCount]);

  const displayUrl = cloudinaryImageUrl(photo.imageUrl, IMG_GRID);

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
        body: JSON.stringify({ mediaId: photo._id, mediaType: "photo" }),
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
      onClick={() => onOpen?.(photo)}
      className={`group relative w-full break-inside-avoid text-left cursor-crosshair-gallery ${
        noOuterMb ? "" : "mb-4"
      }`}
    >
      <div className="relative overflow-hidden rounded-lg">
        <Image
          src={displayUrl}
          alt={photo.title}
          width={800}
          height={1200}
          quality={78}
          className="h-auto w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]"
          sizes="(max-width: 768px) 100vw, 33vw"
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          placeholder={photo.blurDataUrl ? "blur" : "empty"}
          blurDataURL={photo.blurDataUrl || undefined}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-2 p-4 opacity-0 transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100">
          <p className="font-serif text-lg text-foreground">{photo.title}</p>
          <p className="text-sm text-foreground/80">
            {photo.category?.name}
          </p>
        </div>
        <div className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-black/50 px-2 py-1 backdrop-blur pointer-events-auto">
          <button
            type="button"
            onClick={toggleLike}
            className="flex items-center gap-1 text-sm text-foreground"
            aria-label="Like photo"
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
    </button>
  );
}
