/** @param {number} seconds */
export function formatDuration(seconds) {
  if (seconds == null || !Number.isFinite(Number(seconds))) return "0:00";
  const total = Math.floor(Number(seconds));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}
