"use client";

export default function UploadProgress({
  progress,
  label = "Uploading",
  etaSeconds = null,
}) {
  const pct = Math.min(100, Math.max(0, Math.round(progress ?? 0)));
  return (
    <div className="w-full space-y-2">
      <div className="flex justify-between text-xs text-foreground/70">
        <span>{label}</span>
        <span>
          {pct}%
          {etaSeconds != null && Number.isFinite(etaSeconds) && etaSeconds > 0
            ? ` · ~${Math.ceil(etaSeconds)}s left`
            : ""}
        </span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-card">
        <div
          className="h-full rounded-full bg-accent transition-[width] duration-200 ease-editorial"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
