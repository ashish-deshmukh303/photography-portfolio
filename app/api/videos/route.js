import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Video from "@/models/Video";
import { requireAdminResponse } from "@/lib/adminAuth";
import { cloudinary } from "@/lib/cloudinary";
import { getVideosPublic } from "@/lib/queries/portfolio";
import { revalidateVideosCache } from "@/lib/revalidatePortfolio";

export const dynamic = "force-dynamic";

const populateCategory = {
  path: "category",
  select: "name slug type order",
};

function uploadVideoBuffer(buffer, options) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(options, (err, result) => {
      if (err) reject(err);
      else resolve(result);
    });
    stream.end(buffer);
  });
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const categorySlug = searchParams.get("category") || undefined;
    const featured = searchParams.get("featured");

    const videos = await getVideosPublic({
      categorySlug,
      featuredOnly: featured === "true",
    });
    return NextResponse.json(videos);
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "Failed to fetch videos" },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  const auth = await requireAdminResponse();
  if (auth instanceof Response) return auth;

  try {
    await connectDB();
    const formData = await request.formData();
    const title = formData.get("title");
    const category = formData.get("category");
    const feat = formData.get("featured");
    const featured = feat === "true" || feat === "on";
    const file = formData.get("file");

    if (!title || !category) {
      return NextResponse.json(
        { error: "Title and category are required" },
        { status: 400 }
      );
    }
    if (!file || typeof file.arrayBuffer !== "function") {
      return NextResponse.json({ error: "Video file is required" }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const result = await uploadVideoBuffer(buffer, {
      resource_type: "video",
      folder: "portfolio/videos",
      eager: [{ format: "mp4", quality: "auto" }],
      eager_async: true,
    });

    const videoUrl = result.secure_url;
    const publicId = result.public_id;
    const duration = result.duration ?? 0;
    const format = result.format || "";
    const width = result.width || 0;
    const height = result.height || 0;
    const resolution =
      width && height ? `${width}x${height}` : "";

    const thumbnailUrl = videoUrl
      .replace("/video/upload/", "/video/upload/so_0,w_800,f_jpg/")
      .replace(/\.(mp4|mov|avi|mkv|webm)$/i, ".jpg");

    const doc = await Video.create({
      title: String(title).trim(),
      videoUrl,
      publicId,
      thumbnailUrl,
      duration,
      format,
      resolution,
      category,
      featured,
    });

    const populated = await Video.findById(doc._id)
      .populate(populateCategory)
      .lean();
    revalidateVideosCache();
    return NextResponse.json(populated);
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: e.message || "Failed to upload video" },
      { status: 500 }
    );
  }
}
