import Image from "next/image";
import Link from "next/link";
import { SITE } from "@/lib/constants";
import { cloudinaryImageUrl } from "@/lib/cloudinaryUrl";
import { IMG_GRID, IMG_HERO } from "@/lib/constants";
import { getSiteSettingsPublic } from "@/lib/queries/siteSettings";

export const revalidate = 60;

export const metadata = {
  title: "Home",
  description: SITE.tagline,
  openGraph: {
    title: `${SITE.name} — Home`,
    description: SITE.tagline,
  },
};

export default async function HomePage() {
  const site = await getSiteSettingsPublic();

  const heroSrc = site.heroImageUrl
    ? cloudinaryImageUrl(site.heroImageUrl, IMG_HERO)
    : site.heroPhoto?.imageUrl
      ? cloudinaryImageUrl(site.heroPhoto.imageUrl, IMG_HERO)
      : null;

  const aboutImageSrc = site.profileImageUrl
    ? cloudinaryImageUrl(site.profileImageUrl, IMG_GRID)
    : null;

  return (
    <>
      <section className="relative flex min-h-screen items-end">
        {heroSrc ? (
          <Image
            src={heroSrc}
            alt={site.displayName}
            fill
            priority
            className="hero-kenburns object-cover"
            sizes="100vw"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-zinc-950 via-background to-zinc-900" />
        )}
        <div className="absolute inset-0 bg-black/50" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/55 to-black/70" />
        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-28 pt-36 sm:px-6 sm:pb-32 sm:pt-40 lg:px-8">
          <p className="max-w-xl animate-fadeUp text-sm uppercase tracking-[0.35em] text-accent opacity-0">
            Photography &amp; Videography
          </p>
          <h1 className="mt-5 max-w-4xl animate-fadeUp font-serif text-4xl leading-[1.08] text-foreground opacity-0 [animation-delay:0.12s] sm:text-5xl md:text-6xl lg:text-7xl">
            {site.displayName}
          </h1>
          <p className="mt-6 max-w-2xl animate-fadeUp text-lg leading-relaxed text-foreground/85 opacity-0 [animation-delay:0.22s] md:text-xl">
            {site.tagline}
          </p>
          <div className="mt-12 flex flex-wrap gap-3">
            <Link
              href="/gallery"
              className="inline-flex animate-fadeUp rounded-full border border-accent/40 bg-accent/10 px-8 py-3.5 text-sm uppercase tracking-[0.25em] text-accent opacity-0 transition-all duration-200 [animation-delay:0.32s] hover:border-accent/60 hover:bg-accent/20"
            >
              View Gallery
            </Link>
            <Link
              href="/contact"
              className="inline-flex animate-fadeUp rounded-full border border-white/20 bg-black/30 px-8 py-3.5 text-sm uppercase tracking-[0.25em] text-foreground/95 opacity-0 backdrop-blur-sm transition-all duration-200 [animation-delay:0.38s] hover:border-white/35 hover:bg-black/40"
            >
              Contact Me
            </Link>
          </div>
        </div>
      </section>

      <section className="border-t border-white/5 py-20 md:py-28">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8 xl:gap-20">
          <div
            className={`relative min-h-[360px] overflow-hidden rounded-2xl border border-white/10 bg-card/30 transition-transform duration-500 hover:border-accent/20 sm:min-h-[400px] lg:min-h-[420px] ${aboutImageSrc ? "" : "flex items-center justify-center"}`}
          >
            {aboutImageSrc ? (
              <Image
                src={aboutImageSrc}
                alt={site.displayName}
                fill
                className="object-cover transition-transform duration-700 hover:scale-[1.02]"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            ) : (
              <p className="px-6 text-center text-sm text-foreground/45">
                Profile photo — upload in Admin → Site
              </p>
            )}
          </div>
          <div className="flex flex-col justify-center">
            <h2 className="font-serif text-3xl text-foreground md:text-4xl">
              About
            </h2>
            <p className="mt-3 font-serif text-xl text-accent md:text-2xl">
              {site.displayName}
            </p>
            <div className="mt-6 space-y-4 text-base leading-relaxed text-foreground/70 md:text-lg">
              {site.aboutText.split(/\n\n+/).map((para, i) => (
                <p key={i}>{para.trim()}</p>
              ))}
            </div>
            <Link
              href="/contact"
              className="link-underline mt-10 inline-block w-fit text-sm uppercase tracking-[0.2em] text-accent transition-colors hover:text-accent/90"
            >
              Let&apos;s collaborate
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
