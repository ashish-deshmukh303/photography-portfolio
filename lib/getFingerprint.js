import crypto from "crypto";

export function getRequestFingerprint(req) {
  const forwarded = req.headers.get("x-forwarded-for");
  const ip =
    (forwarded && forwarded.split(",")[0]?.trim()) ||
    req.headers.get("x-real-ip") ||
    "unknown";
  const ua = req.headers.get("user-agent") || "";
  return crypto.createHash("sha256").update(`${ip}|${ua}`).digest("hex");
}
