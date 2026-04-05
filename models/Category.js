import mongoose from "mongoose";
import { slugify } from "@/lib/slugify";

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true },
    type: {
      type: String,
      enum: ["photo", "video", "both"],
      default: "photo",
    },
    order: { type: Number, default: 0 },
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: false }
);

categorySchema.index({ order: 1, name: 1 });

categorySchema.pre("save", function (next) {
  if (this.isModified("name")) {
    this.slug = slugify(this.name);
  }
  next();
});

export default mongoose.models.Category ||
  mongoose.model("Category", categorySchema);
