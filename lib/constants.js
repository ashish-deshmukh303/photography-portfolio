import { SITE_DEFAULTS } from "@/lib/siteDefaults";

/** Cloudinary transformation segments (no leading/trailing slashes). */
export const IMG_GRID = "f_auto,q_auto,w_800,c_fill,g_auto";
export const IMG_LIGHTBOX = "f_auto,q_auto,w_800";
export const IMG_HERO = "f_auto,q_auto,w_800,c_fill,g_auto";
export const IMG_ADMIN = "f_auto,q_auto,w_300,c_fill,g_auto";

/** Static defaults (DB site settings override on the client-facing site). */
export const SITE = {
  name: SITE_DEFAULTS.displayName,
  tagline: SITE_DEFAULTS.tagline,
  email: SITE_DEFAULTS.email,
  phone: SITE_DEFAULTS.phone,
  location: SITE_DEFAULTS.address,
  social: {
    instagram: SITE_DEFAULTS.socialInstagram,
    youtube: SITE_DEFAULTS.socialYoutube,
    facebook: SITE_DEFAULTS.socialFacebook,
  },
};
