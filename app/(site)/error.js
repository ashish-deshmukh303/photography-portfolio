"use client";

export default function SiteError({ error, reset }) {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-24 text-center">
      <h2 className="font-serif text-2xl text-foreground">Page error</h2>
      <p className="mt-2 text-sm text-foreground/60">{error.message}</p>
      <button
        type="button"
        onClick={reset}
        className="mt-8 rounded-full border border-accent px-6 py-2 text-sm text-accent"
      >
        Try again
      </button>
    </div>
  );
}
