import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Photo from "@/models/Photo";
import { requireAdminResponse } from "@/lib/adminAuth";
import { cloudinary } from "@/lib/cloudinary";
import { fetchBlurDataUrl } from "@/lib/blurPlaceholder";
import { getPhotosPublic } from "@/lib/queries/portfolio";
import { revalidatePhotosCache } from "@/lib/revalidatePortfolio";

export const dynamic = "force-dynamic";

const populateCategory = {
  path: "category",
  select: "name slug type order",
};

function uploadBuffer(buffer, options) {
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

    const photos = await getPhotosPublic({
      categorySlug,
      featuredOnly: featured === "true",
    });
    return NextResponse.json(photos);
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "Failed to fetch photos" },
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
      return NextResponse.json({ error: "Image file is required" }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const upload = await uploadBuffer(buffer, {
      resource_type: "image",
      folder: "portfolio/photos",
    });

    const imageUrl = upload.secure_url;
    const publicId = upload.public_id;
    const blurDataUrl = await fetchBlurDataUrl(imageUrl);

    const photo = await Photo.create({
      title: String(title).trim(),
      imageUrl,
      publicId,
      blurDataUrl,
      category,
      featured,
    });

    const populated = await Photo.findById(photo._id)
      .populate(populateCategory)
      .lean();
    revalidatePhotosCache();
    return NextResponse.json(populated);
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: e.message || "Failed to upload photo" },
      { status: 500 }
    );
  }
}
