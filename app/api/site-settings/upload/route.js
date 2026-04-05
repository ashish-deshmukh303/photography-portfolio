import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireAdminResponse } from "@/lib/adminAuth";
import { cloudinary } from "@/lib/cloudinary";
import { fetchBlurDataUrl } from "@/lib/blurPlaceholder";
import SiteSettings from "@/models/SiteSettings";
import { revalidateSiteSettingsCache } from "@/lib/revalidatePortfolio";
import { mergeSiteSettings } from "@/lib/mergeSiteSettings";

export const dynamic = "force-dynamic";

const POPULATE = [
  {
    path: "heroPhoto",
    select: "title imageUrl publicId blurDataUrl category createdAt",
    populate: { path: "category", select: "name slug type order" },
  },
  {
    path: "heroSliderPhotos",
    select: "title imageUrl publicId blurDataUrl category createdAt",
    populate: { path: "category", select: "name slug type order" },
  },
];

function uploadBuffer(buffer, options) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(options, (err, result) => {
      if (err) reject(err);
      else resolve(result);
    });
    stream.end(buffer);
  });
}

async function loadDoc() {
  await connectDB();
  let doc = await SiteSettings.findOne({ key: "main" }).populate(POPULATE).lean();
  if (!doc) {
    await SiteSettings.create({ key: "main" });
    doc = await SiteSettings.findOne({ key: "main" }).populate(POPULATE).lean();
  }
  return doc;
}

export async function POST(request) {
  const auth = await requireAdminResponse();
  if (auth instanceof Response) return auth;

  try {
    await connectDB();
    const formData = await request.formData();
    const kind = String(formData.get("kind") || "");
    const file = formData.get("file");

    if (kind !== "hero" && kind !== "profile") {
      return NextResponse.json({ error: "Invalid kind" }, { status: 400 });
    }
    if (!file || typeof file.arrayBuffer !== "function") {
      return NextResponse.json({ error: "Image file is required" }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const upload = await uploadBuffer(buffer, {
      resource_type: "image",
      folder: `portfolio/site/${kind}`,
    });

    const imageUrl = upload.secure_url;
    const publicId = upload.public_id;
    const blurDataUrl = await fetchBlurDataUrl(imageUrl);

    const prevField = kind === "hero" ? "heroImagePublicId" : "profileImagePublicId";
    const prev = await SiteSettings.findOne({ key: "main" }).select(prevField).lean();
    const oldId = prev?.[prevField];
    if (oldId) {
      await cloudinary.uploader.destroy(oldId, { resource_type: "image" });
    }

    const set =
      kind === "hero"
        ? {
            heroImageUrl: imageUrl,
            heroImagePublicId: publicId,
            heroBlurDataUrl: blurDataUrl,
            heroPhoto: null,
            updatedAt: new Date(),
          }
        : {
            profileImageUrl: imageUrl,
            profileImagePublicId: publicId,
            profileBlurDataUrl: blurDataUrl,
            updatedAt: new Date(),
          };

    await SiteSettings.findOneAndUpdate(
      { key: "main" },
      { $set: set, $setOnInsert: { key: "main" } },
      { upsert: true }
    );

    revalidateSiteSettingsCache();

    const doc = await loadDoc();
    return NextResponse.json(mergeSiteSettings(doc));
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: e.message || "Upload failed" },
      { status: 500 }
    );
  }
}
