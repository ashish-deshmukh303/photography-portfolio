import mongoose from "mongoose";

const siteSettingsSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, trim: true },
    heroPhoto: { type: mongoose.Schema.Types.ObjectId, ref: "Photo" },
    heroSliderPhotos: [{ type: mongoose.Schema.Types.ObjectId, ref: "Photo" }],
    updatedAt: { type: Date, default: Date.now },
  },
  { timestamps: false }
);

export default mongoose.models.SiteSettings ||
  mongoose.model("SiteSettings", siteSettingsSchema);

