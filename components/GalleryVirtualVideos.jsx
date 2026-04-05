"use client";

import { useMemo } from "react";
import { useWindowVirtualizer } from "@tanstack/react-virtual";
import VideoCard from "@/components/VideoCard";

const COLS = 3;
const EST_ROW = 360;

function chunk(arr, size) {
  const rows = [];
  for (let i = 0; i < arr.length; i += size) {
    rows.push(arr.slice(i, i + size));
  }
  return rows;
}

export default function GalleryVirtualVideos({ videos, onOpenVideo }) {
  const rows = useMemo(() => chunk(videos, COLS), [videos]);

  const virtualizer = useWindowVirtualizer({
    count: rows.length,
    estimateSize: () => EST_ROW,
    overscan: 3,
  });

  if (videos.length === 0) {
    return (
      <p className="py-16 text-center text-foreground/50">
        No videos match these filters.
      </p>
    );
  }

  if (videos.length <= 20) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {videos.map((v) => (
          <VideoCard key={v._id} video={v} onLightbox={onOpenVideo} />
        ))}
      </div>
    );
  }

  const items = virtualizer.getVirtualItems();

  return (
    <div
      className="relative w-full"
      style={{ height: `${virtualizer.getTotalSize()}px` }}
    >
      {items.map((vi) => {
        const row = rows[vi.index];
        return (
          <div
            key={vi.key}
            className="absolute left-0 top-0 w-full"
            style={{
              transform: `translateY(${vi.start}px)`,
              height: vi.size,
            }}
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {row.map((v) => (
                <VideoCard key={v._id} video={v} onLightbox={onOpenVideo} />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
