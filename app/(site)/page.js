import Image from "next/image";
import Link from "next/link";
import { Camera, Film, Sparkles } from "lucide-react";
import { SITE } from "@/lib/constants";
import { cloudinaryImageUrl } from "@/lib/cloudinaryUrl";
import { IMG_GRID, IMG_HERO } from "@/lib/constants";
import HomeGalleryPreview from "@/components/HomeGalleryPreview";
import HomeFeaturedVideos from "@/components/HomeFeaturedVideos";
import {
  getPhotosPublic,
  getVideosPublic,
  getCategoriesPublic,
} from "@/lib/queries/portfolio";
import { getHeroSettingsPublic } from "@/lib/queries/siteSettings";

const FALLBACK_HERO =
  "https://res.cloudinary.com/demo/image/upload/sample.jpg";

export const revalidate = 60;

const serviceIcons = [Camera, Film, Sparkles];

export const metadata = {
  title: "Home",
  description: SITE.tagline,
  openGraph: {
    title: `${SITE.name} — Home`,
    description: SITE.tagline,
  },
};

export default async function HomePage() {
  const [featuredPhotos, featuredVideos, categories, heroSettings] = await Promise.all([
    getPhotosPublic({ featuredOnly: true }),
    getVideosPublic({ featuredOnly: true }),
    getCategoriesPublic({}),
    getHeroSettingsPublic(),
  ]);

  const heroPhoto = heroSettings?.heroPhoto || null;
  const heroSrc = heroPhoto
    ? cloudinaryImageUrl(heroPhoto.imageUrl, IMG_HERO)
    : cloudinaryImageUrl(FALLBACK_HERO, IMG_HERO);

  const serviceCats = Array.isArray(categories)
    ? categories.sort((a, b) => (a.order ?? 0) - (b.order ?? 0)).slice(0, 3)
    : [];

  const videoRow = Array.isArray(featuredVideos)
    ? featuredVideos.slice(0, 4)
    : [];

  return (
    <div className="page-transition">
      <section className="relative flex min-h-screen items-end">
        <Image
          src={heroSrc}
          alt={heroPhoto?.title || "Hero"}
          fill
          priority
          className="hero-kenburns object-cover"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent" />
        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-24 pt-32 sm:px-6 lg:px-8">
          <p className="max-w-xl animate-fadeUp text-sm uppercase tracking-[0.35em] text-accent opacity-0">
            Photography &amp; Videography
          </p>
          <h1 className="mt-4 max-w-3xl animate-fadeUp font-serif text-5xl leading-tight text-foreground opacity-0 [animation-delay:0.12s] md:text-7xl">
            {SITE.name}
          </h1>
          <p className="mt-6 max-w-xl animate-fadeUp text-lg text-foreground/80 opacity-0 [animation-delay:0.22s]">
            {SITE.tagline}
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link
              href="#featured"
              className="inline-flex animate-fadeUp rounded-full border border-accent/40 bg-accent/10 px-8 py-3 text-sm uppercase tracking-[0.25em] text-accent opacity-0 transition-colors duration-200 [animation-delay:0.32s] hover:bg-accent/20"
            >
              View Gallery
            </Link>
            <Link
              href="/contact"
              className="inline-flex animate-fadeUp rounded-full border border-white/15 bg-background/30 px-8 py-3 text-sm uppercase tracking-[0.25em] text-foreground/90 opacity-0 transition-colors duration-200 [animation-delay:0.38s] hover:bg-white/5"
            >
              Contact Me
            </Link>
          </div>
        </div>
      </section>

      <section id="featured" className="py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-serif text-3xl text-foreground md:text-4xl">
            Featured Work
          </h2>
          <p className="mt-2 max-w-2xl text-foreground/60">
            A curated blend of luminous stills and motion studies.
          </p>
          <div className="mt-12">
            <HomeGalleryPreview
              photos={Array.isArray(featuredPhotos) ? featuredPhotos : []}
              categories={Array.isArray(categories) ? categories : []}
            />
          </div>
        </div>
      </section>

      <HomeFeaturedVideos videos={videoRow} />

      <section className="border-t border-white/5 py-24">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8 lg:gap-20">
          <div className="relative min-h-[420px]">
            <Image
              src={cloudinaryImageUrl(FALLBACK_HERO, IMG_GRID)}
              alt="Portrait"
              fill
              className="rounded-2xl object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
          </div>
          <div className="flex flex-col justify-center">
            <h2 className="font-serif text-3xl text-foreground md:text-4xl">
              About
            </h2>
            <p className="mt-6 text-lg leading-relaxed text-foreground/70">
              I work where emotion meets light—guiding couples through wedding
              weekends, editorial fashion sets, and intimate celebrations with a
              calm presence and an eye for the decisive moment.
            </p>
            <p className="mt-4 text-foreground/60">
              Film-inspired color, tactile grain when the story calls for it,
              and delivery that feels as luxurious as the day itself.
            </p>
            <Link
              href="/contact"
              className="link-underline mt-8 inline-block text-sm uppercase tracking-[0.2em] text-accent"
            >
              Let&apos;s collaborate
            </Link>
          </div>
        </div>
      </section>

      <section className="border-t border-white/5 bg-card/30 py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-serif text-3xl text-foreground md:text-4xl">
            Services
          </h2>
          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {serviceCats.map((c, i) => {
              const Icon = serviceIcons[i % serviceIcons.length];
              return (
                <div
                  key={c._id}
                  className="rounded-2xl border border-white/10 bg-background/40 p-8 transition-colors duration-200 hover:border-accent/30"
                >
                  <Icon className="mt-4 h-7 w-7 text-accent" strokeWidth={1.25} />
                  <h3 className="mt-4 font-serif text-2xl text-foreground">
                    {c.name}
                  </h3>
                  <p className="mt-3 text-sm text-foreground/60">
                    Explore bespoke collections crafted for real people and real
                    light—tailored to your celebration.
                  </p>
                  <Link
                    href="/services"
                    className="link-underline mt-6 inline-block text-xs uppercase tracking-[0.2em] text-foreground/80"
                  >
                    View offerings
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
