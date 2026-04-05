"use client";

const options = [
  { id: "photo", label: "Photos" },
  { id: "video", label: "Videos" },
  { id: "all", label: "All" },
];

export default function MediaTypeToggle({ value, onChange }) {
  return (
    <div
      className="inline-flex rounded-full border border-white/10 bg-card/80 p-1 backdrop-blur"
      role="tablist"
    >
      {options.map((opt) => (
        <button
          key={opt.id}
          type="button"
          role="tab"
          aria-selected={value === opt.id}
          onClick={() => onChange(opt.id)}
          className={`rounded-full px-5 py-2 text-sm font-medium transition-all duration-200 ${
            value === opt.id
              ? "bg-accent/20 text-accent"
              : "text-foreground/60 hover:text-foreground"
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
