"use client";

export default function CategoryFilter({
  categories,
  activeSlug,
  onSelect,
}) {
  return (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        onClick={() => onSelect(null)}
        className={`rounded-full border px-4 py-1.5 text-xs uppercase tracking-[0.12em] transition-all duration-200 ${
          activeSlug == null
            ? "border-accent bg-accent/15 text-accent"
            : "border-white/10 bg-card/50 text-foreground/70 hover:border-accent/50"
        }`}
      >
        All
      </button>
      {categories.map((c) => (
        <button
          key={c._id}
          type="button"
          onClick={() => onSelect(c.slug)}
          className={`rounded-full border px-4 py-1.5 text-xs uppercase tracking-[0.12em] transition-all duration-200 ${
            activeSlug === c.slug
              ? "border-accent bg-accent/15 text-accent"
              : "border-white/10 bg-card/50 text-foreground/70 hover:border-accent/50"
          }`}
        >
          {c.name}
        </button>
      ))}
    </div>
  );
}
