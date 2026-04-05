import Link from "next/link";
import Image from "next/image";
import { Mail, MapPin, Phone } from "lucide-react";
import { FaInstagram, FaFacebook, FaYoutube } from "react-icons/fa";
import { SITE } from "@/lib/constants";
import { telHref } from "@/lib/siteDefaults";

const links = [
  { href: "/", label: "Home" },
  { href: "/gallery", label: "Gallery" },
  { href: "/contact", label: "Contact" },
];

export default function Footer({ site }) {
  const brand = site?.displayName ?? SITE.name;
  const tagline = site?.tagline ?? SITE.tagline;
  const address = site?.address ?? SITE.location;
  const email = site?.email ?? SITE.email;
  const phone = site?.phone ?? SITE.phone;
  const phoneHref = telHref(phone);
  const ig = site?.socialInstagram ?? SITE.social.instagram;
  const yt = site?.socialYoutube ?? SITE.social.youtube;
  const fb = site?.socialFacebook ?? SITE.social.facebook;

  return (
    <footer className="border-t border-white/10 bg-card/40">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-14 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:px-8">
        <div className="space-y-4">
          <Link
            href="/"
            className="inline-flex items-center gap-3 transition-opacity hover:opacity-90"
          >
            <Image
              src="/logo.png"
              alt={brand}
              width={200}
              height={70}
              className="h-11 w-auto object-contain sm:h-12"
            />
            <span className="sr-only">{brand}</span>
          </Link>
          <p className="max-w-md text-sm leading-relaxed text-foreground/60">
            {tagline}
          </p>
          <div className="flex flex-wrap items-center gap-2 pt-2">
            {ig ? (
              <a
                href={ig}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex rounded-full border border-white/10 p-2.5 text-foreground/80 transition-all duration-200 hover:border-accent hover:text-accent"
                aria-label="Instagram"
                title="Instagram"
              >
                <FaInstagram className="h-5 w-5" aria-hidden />
              </a>
            ) : null}
            {fb ? (
              <a
                href={fb}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex rounded-full border border-white/10 p-2.5 text-foreground/80 transition-all duration-200 hover:border-accent hover:text-accent"
                aria-label="Facebook"
                title="Facebook"
              >
                <FaFacebook className="h-5 w-5" aria-hidden />
              </a>
            ) : null}
            {yt ? (
              <a
                href={yt}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex rounded-full border border-white/10 p-2.5 text-foreground/80 transition-all duration-200 hover:border-accent hover:text-accent"
                aria-label="YouTube"
                title="YouTube"
              >
                <FaYoutube className="h-5 w-5" aria-hidden />
              </a>
            ) : null}
          </div>
        </div>

        <div className="grid gap-8 sm:grid-cols-2">
          <div>
            <h2 className="text-xs uppercase tracking-[0.25em] text-foreground/45">
              Contact
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-foreground/85">
              <li className="flex gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                <span className="leading-relaxed">{address}</span>
              </li>
              <li>
                <a
                  href={`mailto:${email}`}
                  className="flex items-center gap-3 transition-colors hover:text-accent"
                >
                  <Mail className="h-4 w-4 shrink-0 text-accent" />
                  {email}
                </a>
              </li>
              {phoneHref ? (
                <li>
                  <a
                    href={phoneHref}
                    className="flex items-center gap-3 transition-colors hover:text-accent"
                  >
                    <Phone className="h-4 w-4 shrink-0 text-accent" />
                    {phone}
                  </a>
                </li>
              ) : null}
            </ul>
          </div>
          <div>
            <h2 className="text-xs uppercase tracking-[0.25em] text-foreground/45">
              Explore
            </h2>
            <nav className="mt-4 flex flex-col gap-2 text-sm uppercase tracking-[0.12em] text-foreground/70">
              {links.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className="link-underline w-fit hover:text-foreground"
                >
                  {l.label}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      </div>
      <div className="border-t border-white/5 py-6 text-center text-xs text-foreground/40">
        © {new Date().getFullYear()} {brand}. All rights reserved.
      </div>
    </footer>
  );
}
