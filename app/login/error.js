"use client";

export default function LoginError({ error, reset }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 text-center">
      <p className="text-foreground/80">{error.message}</p>
      <button
        type="button"
        onClick={reset}
        className="mt-4 text-sm text-accent underline"
      >
        Try again
      </button>
    </div>
  );
}
