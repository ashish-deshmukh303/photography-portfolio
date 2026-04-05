const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env.local") });
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

const mongoose = require("mongoose");

const DEFAULT_CATEGORIES = [
  { emoji: "🔸", name: "Pre-Wedding", slug: "pre-wedding", type: "both", order: 1 },
  { emoji: "🔸", name: "Wedding", slug: "wedding", type: "both", order: 2 },
  {
    emoji: "🔸",
    name: "Candid Photography",
    slug: "candid-photography",
    type: "photo",
    order: 3,
  },
  {
    emoji: "🔸",
    name: "Traditional Photography",
    slug: "traditional-photography",
    type: "photo",
    order: 4,
  },
  {
    emoji: "🔸",
    name: "Makeup Photography",
    slug: "makeup-photography",
    type: "photo",
    order: 5,
  },
  {
    emoji: "🔸",
    name: "Fashion Photography",
    slug: "fashion-photography",
    type: "photo",
    order: 6,
  },
  {
    emoji: "🔸",
    name: "Birthday Photography",
    slug: "birthday-photography",
    type: "both",
    order: 7,
  },
  {
    emoji: "🔸",
    name: "Traditional Video",
    slug: "traditional-video",
    type: "video",
    order: 8,
  },
  {
    emoji: "🔸",
    name: "Cinematic Video",
    slug: "cinematic-video",
    type: "video",
    order: 9,
  },
  { emoji: "🔸", name: "Drone Shoot", slug: "drone-shoot", type: "both", order: 10 },
  {
    emoji: "🔸",
    name: "Indoor & Outdoor Photography",
    slug: "indoor-outdoor-photography",
    type: "photo",
    order: 11,
  },
];

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true },
    slug: { type: String, required: true, unique: true },
    emoji: String,
    type: { type: String, enum: ["photo", "video", "both"], default: "photo" },
    order: { type: Number, default: 0 },
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: false }
);

const photoSchema = new mongoose.Schema(
  {
    title: String,
    description: String,
    imageUrl: String,
    publicId: String,
    blurDataUrl: String,
    category: { type: mongoose.Schema.Types.ObjectId, ref: "Category" },
    featured: Boolean,
    likeCount: Number,
    createdAt: Date,
  },
  { timestamps: false }
);

const videoSchema = new mongoose.Schema(
  {
    title: String,
    description: String,
    videoUrl: String,
    publicId: String,
    thumbnailUrl: String,
    duration: Number,
    format: String,
    resolution: String,
    category: { type: mongoose.Schema.Types.ObjectId, ref: "Category" },
    featured: Boolean,
    likeCount: Number,
    createdAt: Date,
  },
  { timestamps: false }
);

const Category =
  mongoose.models.Category || mongoose.model("Category", categorySchema);
const Photo = mongoose.models.Photo || mongoose.model("Photo", photoSchema);
const Video = mongoose.models.Video || mongoose.model("Video", videoSchema);

function thumbFromVideoUrl(url) {
  return url
    .replace("/video/upload/", "/video/upload/so_0,w_800,f_jpg/")
    .replace(/\.(mp4|mov|avi|mkv|webm)$/i, ".jpg");
}

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error("Missing MONGODB_URI");
    process.exit(1);
  }
  await mongoose.connect(uri);

  const catCount = await Category.countDocuments();
  if (catCount === 0) {
    await Category.insertMany(DEFAULT_CATEGORIES);
    console.log("Inserted default categories.");
  } else {
    console.log("Categories already exist — skipping category seed.");
  }

  const photoCount = await Photo.countDocuments();
  if (photoCount === 0) {
    const wedding = await Category.findOne({ slug: "wedding" });
    const candid = await Category.findOne({ slug: "candid-photography" });
    const fashion = await Category.findOne({ slug: "fashion-photography" });
    const wId = wedding?._id;
    const cId = candid?._id;
    const fId = fashion?._id;
    if (wId && cId && fId) {
      await Photo.insertMany([
        {
          title: "Garden Vows",
          description: "Sample featured image",
          imageUrl: "https://res.cloudinary.com/demo/image/upload/sample.jpg",
          publicId: "sample",
          blurDataUrl: "",
          category: wId,
          featured: true,
          likeCount: 2,
          createdAt: new Date(),
        },
        {
          title: "City Reflections",
          description: "Urban editorial",
          imageUrl:
            "https://res.cloudinary.com/demo/image/upload/v1715843512/cld-sample-5.jpg",
          publicId: "cld-sample-5",
          blurDataUrl: "",
          category: fId,
          featured: true,
          likeCount: 4,
          createdAt: new Date(),
        },
        {
          title: "Quiet Laugh",
          description: "Candid portrait",
          imageUrl: "https://res.cloudinary.com/demo/image/upload/coffee.jpg",
          publicId: "coffee",
          blurDataUrl: "",
          category: cId,
          featured: true,
          likeCount: 1,
          createdAt: new Date(),
        },
        {
          title: "Golden Hour",
          description: "Warm outdoor portrait",
          imageUrl:
            "https://res.cloudinary.com/demo/image/upload/v1715843512/cld-sample-2.jpg",
          publicId: "cld-sample-2",
          blurDataUrl: "",
          category: cId,
          featured: false,
          likeCount: 0,
          createdAt: new Date(),
        },
      ]);
      console.log("Inserted sample photos.");
    }
  }

  const videoCount = await Video.countDocuments();
  if (videoCount === 0) {
    const cin = await Category.findOne({ slug: "cinematic-video" });
    const trad = await Category.findOne({ slug: "traditional-video" });
    const trId = trad?._id;
    const cId = cin?._id;
    if (trId && cId) {
      const dog = "https://res.cloudinary.com/demo/video/upload/dog.mp4";
      const turtle = "https://res.cloudinary.com/demo/video/upload/sea-turtle.mp4";
      await Video.insertMany([
        {
          title: "Reel — Dog Sample",
          description: "Demo Cloudinary asset",
          videoUrl: dog,
          publicId: "demo/dog",
          thumbnailUrl: thumbFromVideoUrl(dog),
          duration: 12,
          format: "mp4",
          resolution: "1280x720",
          category: cId,
          featured: true,
          likeCount: 3,
          createdAt: new Date(),
        },
        {
          title: "Reel — Sea Turtle",
          description: "Demo Cloudinary asset",
          videoUrl: turtle,
          publicId: "demo/sea-turtle",
          thumbnailUrl: thumbFromVideoUrl(turtle),
          duration: 15,
          format: "mp4",
          resolution: "1920x1080",
          category: trId,
          featured: true,
          likeCount: 0,
          createdAt: new Date(),
        },
        {
          title: "Reel — Sea Turtle Alt",
          description: "Additional sample",
          videoUrl: turtle,
          publicId: "demo/sea-turtle-2",
          thumbnailUrl: thumbFromVideoUrl(turtle),
          duration: 15,
          format: "mp4",
          resolution: "1920x1080",
          category: cId,
          featured: false,
          likeCount: 0,
          createdAt: new Date(),
        },
      ]);
      console.log("Inserted sample videos.");
    }
  }

  await mongoose.disconnect();
  console.log("Seed complete.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
