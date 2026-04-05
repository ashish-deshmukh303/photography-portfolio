"use client";

import { useMemo } from "react";
import { useWindowVirtualizer } from "@tanstack/react-virtual";
import PhotoCard from "@/components/PhotoCard";

const COLS = 3;
const EST_ROW = 320;

function chunk(arr, size) {
  const rows = [];
  for (let i = 0; i < arr.length; i += size) {
    rows.push(arr.slice(i, i + size));
  }
  return rows;
}

export default function GalleryVirtualPhotos({ photos, onOpen }) {
  const rows = useMemo(() => chunk(photos, COLS), [photos]);

  const virtualizer = useWindowVirtualizer({
    count: rows.length,
    estimateSize: () => EST_ROW,
    overscan: 4,
  });

  if (photos.length === 0) {
    return (
      <p className="py-16 text-center text-foreground/50">
        No photos match these filters.
      </p>
    );
  }

  if (photos.length <= 24) {
    return (
      <div className="columns-1 gap-4 sm:columns-2 lg:columns-3">
        {photos.map((p) => (
          <PhotoCard key={p._id} photo={p} onOpen={onOpen} />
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
            className="absolute left-0 top-0 w-full px-0"
            style={{
              transform: `translateY(${vi.start}px)`,
              height: vi.size,
            }}
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {row.map((p) => (
                <div key={p._id} className="break-inside-avoid">
                  <PhotoCard photo={p} onOpen={onOpen} noOuterMb />
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
