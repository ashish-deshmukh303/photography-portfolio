"use client";

export default function AdminError({ error, reset }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 text-center">
      <h2 className="font-serif text-xl text-foreground">Admin error</h2>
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
