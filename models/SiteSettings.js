import mongoose from "mongoose";

const siteSettingsSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, trim: true },
    heroPhoto: { type: mongoose.Schema.Types.ObjectId, ref: "Photo" },
    heroSliderPhotos: [{ type: mongoose.Schema.Types.ObjectId, ref: "Photo" }],
    /** Direct Cloudinary hero (takes priority over heroPhoto when set) */
    heroImageUrl: { type: String, default: "" },
    heroImagePublicId: { type: String, default: "" },
    heroBlurDataUrl: { type: String, default: "" },
    /** About section portrait */
    profileImageUrl: { type: String, default: "" },
    profileImagePublicId: { type: String, default: "" },
    profileBlurDataUrl: { type: String, default: "" },
    displayName: { type: String, default: "" },
    tagline: { type: String, default: "" },
    address: { type: String, default: "" },
    email: { type: String, default: "" },
    phone: { type: String, default: "" },
    socialYoutube: { type: String, default: "" },
    socialInstagram: { type: String, default: "" },
    socialFacebook: { type: String, default: "" },
    aboutText: { type: String, default: "" },
    updatedAt: { type: Date, default: Date.now },
  },
  { timestamps: false }
);

export default mongoose.models.SiteSettings ||
  mongoose.model("SiteSettings", siteSettingsSchema);

