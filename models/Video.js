import mongoose from "mongoose";

const videoSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    videoUrl: { type: String, required: true },
    publicId: { type: String, default: "" },
    thumbnailUrl: { type: String, default: "" },
    duration: { type: Number, default: 0 },
    format: { type: String, default: "" },
    resolution: { type: String, default: "" },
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

videoSchema.index({ category: 1, createdAt: -1 });
videoSchema.index({ featured: 1, createdAt: -1 });

export default mongoose.models.Video ||
  mongoose.model("Video", videoSchema);
