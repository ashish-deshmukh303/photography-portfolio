import mongoose from "mongoose";

const photoSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    imageUrl: { type: String, required: true },
    publicId: { type: String, default: "" },
    blurDataUrl: { type: String, default: "" },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    featured: { type: Boolean, default: false },
    likeCount: { type: Number, default: 0 },
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: false }
);

photoSchema.index({ category: 1, createdAt: -1 });
photoSchema.index({ featured: 1, createdAt: -1 });

export default mongoose.models.Photo ||
  mongoose.model("Photo", photoSchema);
