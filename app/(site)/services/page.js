import {
  Camera,
  Clapperboard,
  Flower2,
  Sparkles,
  Video,
  Plane,
  PartyPopper,
  Palette,
} from "lucide-react";
import ServiceCard from "@/components/ServiceCard";
import { SERVICES_BY_SLUG } from "@/lib/servicesPricing";
import { SITE } from "@/lib/constants";
import { getCategoriesPublic } from "@/lib/queries/portfolio";

export const revalidate = 60;

export const metadata = {
  title: "Services",
  description: `Photography and videography packages by ${SITE.name}.`,
  openGraph: { title: "Services" },
};

const iconBySlug = {
  "pre-wedding": Flower2,
  wedding: Sparkles,
  "candid-photography": Camera,
  "traditional-photography": Camera,
  "makeup-photography": Palette,
  "fashion-photography": Sparkles,
  "birthday-photography": PartyPopper,
  "traditional-video": Video,
  "cinematic-video": Clapperboard,
  "drone-shoot": Plane,
  "indoor-outdoor-photography": Camera,
};

export default async function ServicesPage() {
  const raw = await getCategoriesPublic({});
  const sorted = Array.isArray(raw)
    ? [...raw].sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    : [];

  const items = sorted
    .map((c) => {
      const meta = SERVICES_BY_SLUG[c.slug];
      if (!meta) return null;
      const Icon = iconBySlug[c.slug] || Camera;
      return {
        ...c,
        Icon,
        price: meta.price,
        description: meta.description,
      };
    })
    .filter(Boolean);

  return (
    <div className="page-transition mx-auto max-w-7xl px-4 pb-24 pt-28 sm:px-6 lg:px-8">
      <h1 className="font-serif text-4xl text-foreground md:text-5xl">
        Services
      </h1>
      <p className="mt-4 max-w-2xl text-foreground/65">
        Every commission begins with listening. Pricing reflects starting
        retainers—final proposals are tailored to timeline, team size, and
        deliverables.
      </p>
      <div className="mt-14 grid gap-8 md:grid-cols-2">
        {items.map((item) => (
          <ServiceCard
            key={item._id}
            Icon={item.Icon}
            title={item.name}
            description={item.description}
            price={item.price}
          />
        ))}
      </div>
    </div>
  );
}
