/**
 * Real client defaults (used when DB fields are empty).
 * Admin can override any value via Site Settings.
 */
export const SITE_DEFAULTS = {
  displayName: "Mahesh Lengare Photowaala",
  tagline:
    "Wedding, portrait & event photography in Chakan and across Maharashtra.",
  address:
    "Narayan Balaji Mutke Marg, Chakan, 410501, Maharashtra, India",
  email: "lengaremahesh12@gmail.com",
  phone: "8261074151",
  socialYoutube: "https://www.youtube.com/@mahesh_lengare",
  socialInstagram: "https://www.instagram.com/mahesh_lengare_photowaala/",
  socialFacebook:
    "https://www.facebook.com/search/top/?q=Mahesh%20Lengare%20photography",
  aboutText:
    "Mahesh Lengare Photowaala captures weddings, families, and celebrations with a calm presence and an eye for honest moments. Based in Chakan, available across Maharashtra.",
};

export function digitsOnlyPhone(phone) {
  if (!phone || typeof phone !== "string") return "";
  return phone.replace(/\D/g, "");
}

export function telHref(phone) {
  const d = digitsOnlyPhone(phone);
  if (!d) return null;
  if (d.length === 10) return `tel:+91${d}`;
  if (d.startsWith("91") && d.length >= 12) return `tel:+${d}`;
  return `tel:+${d}`;
}
