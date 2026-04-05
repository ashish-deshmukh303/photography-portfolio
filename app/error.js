"use client";

export default function RootError({ error, reset }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 text-center">
      <h2 className="font-serif text-2xl text-foreground">Something went wrong</h2>
      <p className="mt-2 text-sm text-foreground/60">{error.message}</p>
      <button
        type="button"
        onClick={reset}
        className="mt-8 rounded-full bg-accent px-6 py-2 text-sm text-background"
      >
        Try again
      </button>
    </div>
  );
}
