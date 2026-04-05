import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export default function ServiceCard({
  Icon,
  title,
  description,
  price,
}) {
  return (
    <article className="group flex flex-col rounded-2xl border border-white/10 bg-card/60 p-8 transition-all duration-200 hover:border-accent/40 hover:bg-card">
      <div className="mb-6 flex items-center gap-3">
        {Icon && (
          <Icon
            className="h-6 w-6 text-accent/80 transition-colors group-hover:text-accent"
            strokeWidth={1.5}
          />
        )}
      </div>
      <h3 className="font-serif text-2xl text-foreground">{title}</h3>
      <p className="mt-3 flex-1 text-sm leading-relaxed text-foreground/65">
        {description}
      </p>
      <p className="mt-6 font-medium tracking-wide text-accent">{price}</p>
      <Link
        href="/contact"
        className="mt-6 inline-flex items-center gap-2 text-sm uppercase tracking-[0.2em] text-foreground/80 transition-colors hover:text-accent"
      >
        Book Now
        <ArrowUpRight size={16} className="text-accent" />
      </Link>
    </article>
  );
}
