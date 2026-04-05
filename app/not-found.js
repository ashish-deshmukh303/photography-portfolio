import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 text-center">
      <p className="text-sm uppercase tracking-[0.35em] text-accent">404</p>
      <h1 className="mt-4 font-serif text-4xl text-foreground">Lost in the darkroom</h1>
      <p className="mt-3 max-w-md text-foreground/60">
        This frame doesn&apos;t exist—head back to the gallery.
      </p>
      <Link
        href="/"
        className="mt-8 rounded-full border border-accent px-8 py-3 text-sm uppercase tracking-[0.2em] text-accent"
      >
        Home
      </Link>
    </div>
  );
}
