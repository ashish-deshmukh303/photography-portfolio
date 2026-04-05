import { cloudinaryImageUrl } from "@/lib/cloudinaryUrl";

/** Build base64 blur placeholder from full Cloudinary image URL (10px wide). */
export async function fetchBlurDataUrl(imageUrl) {
  if (!imageUrl) return "";
  try {
    const url = cloudinaryImageUrl(imageUrl, "w_10,f_auto,q_auto");
    const res = await fetch(url);
    if (!res.ok) return "";
    const buf = Buffer.from(await res.arrayBuffer());
    const ct = res.headers.get("content-type") || "image/jpeg";
    return `data:${ct};base64,${buf.toString("base64")}`;
  } catch {
    return "";
  }
}
