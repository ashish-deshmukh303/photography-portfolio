import { SITE_DEFAULTS } from "@/lib/siteDefaults";

function pick(str, fallback) {
  const t = typeof str === "string" ? str.trim() : "";
  return t || fallback;
}

/**
 * @param {Record<string, unknown> | null | undefined} doc Raw SiteSettings lean doc (may include populated heroPhoto)
 */
export function mergeSiteSettings(doc) {
  const d = doc || {};
  return {
    displayName: pick(d.displayName, SITE_DEFAULTS.displayName),
    tagline: pick(d.tagline, SITE_DEFAULTS.tagline),
    address: pick(d.address, SITE_DEFAULTS.address),
    email: pick(d.email, SITE_DEFAULTS.email),
    phone: pick(d.phone, SITE_DEFAULTS.phone),
    socialYoutube: pick(d.socialYoutube, SITE_DEFAULTS.socialYoutube),
    socialInstagram: pick(d.socialInstagram, SITE_DEFAULTS.socialInstagram),
    socialFacebook: pick(d.socialFacebook, SITE_DEFAULTS.socialFacebook),
    aboutText: pick(d.aboutText, SITE_DEFAULTS.aboutText),
    heroImageUrl: typeof d.heroImageUrl === "string" ? d.heroImageUrl : "",
    heroImagePublicId: typeof d.heroImagePublicId === "string" ? d.heroImagePublicId : "",
    heroBlurDataUrl: typeof d.heroBlurDataUrl === "string" ? d.heroBlurDataUrl : "",
    profileImageUrl: typeof d.profileImageUrl === "string" ? d.profileImageUrl : "",
    profileImagePublicId:
      typeof d.profileImagePublicId === "string" ? d.profileImagePublicId : "",
    profileBlurDataUrl:
      typeof d.profileBlurDataUrl === "string" ? d.profileBlurDataUrl : "",
    heroPhoto: d.heroPhoto || null,
    heroSliderPhotos: Array.isArray(d.heroSliderPhotos) ? d.heroSliderPhotos : [],
    updatedAt: d.updatedAt || null,
  };
}
