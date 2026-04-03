"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import CategoryFilter from "@/components/CategoryFilter";
import PhotoCard from "@/components/PhotoCard";

const INITIAL_COUNT = 8;
const STEP = 8;

function filterPhotoCategories(categories) {
  return (categories || []).filter((c) => c.type === "photo" || c.type === "both");
}

export default function HomeGalleryPreview({ photos, categories }) {
  const router = useRouter();
  const photoCategories = useMemo(
    () => filterPhotoCategories(categories),
    [categories]
  );
  const [categorySlug, setCategorySlug] = useState(null);
  const [limit, setLimit] = useState(INITIAL_COUNT);

  const filtered = useMemo(() => {
    const list = Array.isArray(photos) ? photos : [];
    if (!categorySlug) return list;
    return list.filter((p) => p.category?.slug === categorySlug);
  }, [photos, categorySlug]);

  const visible = filtered.slice(0, limit);
  const canLoadMore = visible.length < filtered.length;

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
        <CategoryFilter
          categories={photoCategories}
          activeSlug={categorySlug}
          onSelect={(slug) => {
            setCategorySlug(slug);
            setLimit(INITIAL_COUNT);
          }}
        />
        <Link
          href="/gallery"
          className="link-underline text-sm uppercase tracking-[0.18em] text-foreground/80 hover:text-foreground"
        >
          View full gallery
        </Link>
      </div>

      <div className="columns-1 gap-4 sm:columns-2 lg:columns-3">
        {visible.map((p, i) => (
          <PhotoCard
            key={p._id}
            photo={p}
            priority={i < 2}
            onOpen={() => router.push("/gallery")}
          />
        ))}
      </div>

      <div className="flex items-center justify-center pt-2">
        {canLoadMore ? (
          <button
            type="button"
            onClick={() => setLimit((n) => n + STEP)}
            className="rounded-full border border-white/10 bg-card/40 px-8 py-3 text-xs font-medium uppercase tracking-[0.25em] text-foreground/85 transition-colors hover:border-accent/30 hover:bg-card"
          >
            Load more
          </button>
        ) : (
          filtered.length > 0 && (
            <p className="text-xs uppercase tracking-[0.25em] text-foreground/45">
              You&apos;re all caught up
            </p>
          )
        )}
      </div>
    </div>
  );
}

