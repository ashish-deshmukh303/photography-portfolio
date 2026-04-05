"use client";

export function SkeletonPhotoCard() {
  return (
    <div className="mb-4 break-inside-avoid">
      <div className="relative aspect-[3/4] animate-pulse overflow-hidden rounded-lg bg-card">
        <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.5s_infinite] bg-gradient-to-r from-transparent via-white/10 to-transparent" />
      </div>
    </div>
  );
}

export function SkeletonVideoCard() {
  return (
    <div className="animate-pulse overflow-hidden rounded-lg border border-white/5 bg-card">
      <div className="aspect-video bg-white/5" />
      <div className="space-y-2 p-3">
        <div className="h-4 w-3/4 rounded bg-white/10" />
        <div className="h-3 w-1/2 rounded bg-white/5" />
      </div>
    </div>
  );
}

export default function SkeletonGrid({ type = "photo", count = 9 }) {
  if (type === "video") {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: count }).map((_, i) => (
          <SkeletonVideoCard key={i} />
        ))}
      </div>
    );
  }
  return (
    <div className="columns-1 gap-4 sm:columns-2 lg:columns-3">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonPhotoCard key={i} />
      ))}
    </div>
  );
}
