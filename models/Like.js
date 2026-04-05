import mongoose from "mongoose";

const likeSchema = new mongoose.Schema(
  {
    mediaId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },
    mediaType: {
      type: String,
      enum: ["photo", "video"],
      required: true,
    },
    fingerprint: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: false }
);

likeSchema.index(
  { mediaId: 1, mediaType: 1, fingerprint: 1 },
  { unique: true }
);

export default mongoose.models.Like || mongoose.model("Like", likeSchema);
