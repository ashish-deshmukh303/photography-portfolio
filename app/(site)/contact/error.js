"use client";

export default function ContactError({ error, reset }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-24 text-center">
      <h2 className="font-serif text-xl">Could not load contact</h2>
      <p className="mt-2 text-sm text-foreground/60">{error.message}</p>
      <button
        type="button"
        onClick={reset}
        className="mt-6 rounded-full border border-accent px-5 py-2 text-sm text-accent"
      >
        Retry
      </button>
    </div>
  );
}
