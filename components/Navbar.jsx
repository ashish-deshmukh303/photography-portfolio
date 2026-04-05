"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { SITE } from "@/lib/constants";

const links = [
  { href: "/", label: "Home" },
  { href: "/gallery", label: "Gallery" },
  { href: "/contact", label: "Contact" },
];

export default function Navbar({ site }) {
  const [open, setOpen] = useState(false);

  const brand = site?.displayName ?? SITE.name;

  const navClass =
    "border-b border-white/15 bg-zinc-950/90 shadow-[0_8px_32px_rgba(0,0,0,0.45)] backdrop-blur-xl backdrop-saturate-150";

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-200 ${navClass}`}
    >
      <nav className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 sm:py-4 lg:px-8">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-3 transition-opacity hover:opacity-90"
        >
          <Image
            src="/logo.png"
            alt={brand}
            width={160}
            height={56}
            priority
            className="h-9 w-auto object-contain sm:h-10"
          />
          <span className="sr-only">{brand}</span>
        </Link>

        <div className="hidden items-center gap-7 md:flex md:gap-9">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="link-underline text-sm uppercase tracking-[0.18em] text-foreground/90 hover:text-foreground"
            >
              {l.label}
            </Link>
          ))}
          <Link
            href="/admin"
            className="text-sm font-medium uppercase tracking-[0.18em] text-accent link-underline"
          >
            Admin
          </Link>
        </div>

        <button
          type="button"
          className="rounded-md p-2 text-foreground md:hidden"
          aria-label="Menu"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </nav>

      {open && (
        <div className="border-t border-white/10 bg-zinc-950/95 px-4 pb-6 pt-3 backdrop-blur-xl md:hidden">
          <div className="flex flex-col gap-4">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="text-sm uppercase tracking-[0.2em] text-foreground/90"
              >
                {l.label}
              </Link>
            ))}
            <Link
              href="/admin"
              onClick={() => setOpen(false)}
              className="text-sm font-medium uppercase tracking-[0.2em] text-accent"
            >
              Admin
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
