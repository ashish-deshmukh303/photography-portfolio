import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import SiteSettings from "@/models/SiteSettings";
import Photo from "@/models/Photo";
import { requireAdminResponse } from "@/lib/adminAuth";
import { cloudinary } from "@/lib/cloudinary";
import { mergeSiteSettings } from "@/lib/mergeSiteSettings";
import { revalidateSiteSettingsCache } from "@/lib/revalidatePortfolio";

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

async function loadDoc() {
  await connectDB();
  let doc = await SiteSettings.findOne({ key: "main" }).populate(POPULATE).lean();
  if (!doc) {
    await SiteSettings.create({ key: "main" });
    doc = await SiteSettings.findOne({ key: "main" }).populate(POPULATE).lean();
  }
  return doc;
}

export async function GET() {
  try {
    const doc = await loadDoc();
    return NextResponse.json(mergeSiteSettings(doc));
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "Failed to load site settings" },
      { status: 500 }
    );
  }
}

export async function PATCH(request) {
  const auth = await requireAdminResponse();
  if (auth instanceof Response) return auth;

  try {
    await connectDB();
    const body = await request.json();
    const update = { updatedAt: new Date() };

    const textFields = [
      "displayName",
      "tagline",
      "address",
      "email",
      "phone",
      "socialYoutube",
      "socialInstagram",
      "socialFacebook",
      "aboutText",
    ];
    for (const k of textFields) {
      if (body[k] !== undefined) update[k] = String(body[k] ?? "");
    }

    if (body.heroPhotoId === null) {
      update.heroPhoto = null;
    } else if (body.heroPhotoId) {
      const exists = await Photo.exists({ _id: body.heroPhotoId });
      if (!exists) {
        return NextResponse.json(
          { error: "Hero photo not found" },
          { status: 400 }
        );
      }
      update.heroPhoto = body.heroPhotoId;
      const prevHeroImg = await SiteSettings.findOne({ key: "main" })
        .select("heroImagePublicId")
        .lean();
      if (prevHeroImg?.heroImagePublicId) {
        await cloudinary.uploader.destroy(prevHeroImg.heroImagePublicId, {
          resource_type: "image",
        });
      }
      update.heroImageUrl = "";
      update.heroImagePublicId = "";
      update.heroBlurDataUrl = "";
    }

    if (Array.isArray(body.heroSliderPhotoIds)) {
      const ids = body.heroSliderPhotoIds.filter(Boolean);
      const count = await Photo.countDocuments({ _id: { $in: ids } });
      if (count !== ids.length) {
        return NextResponse.json(
          { error: "One or more slider photos not found" },
          { status: 400 }
        );
      }
      update.heroSliderPhotos = ids;
    }

    if (body.clearHeroImage === true) {
      const prev = await SiteSettings.findOne({ key: "main" })
        .select("heroImagePublicId")
        .lean();
      if (prev?.heroImagePublicId) {
        await cloudinary.uploader.destroy(prev.heroImagePublicId, {
          resource_type: "image",
        });
      }
      update.heroImageUrl = "";
      update.heroImagePublicId = "";
      update.heroBlurDataUrl = "";
    }

    if (body.clearProfileImage === true) {
      const prev = await SiteSettings.findOne({ key: "main" })
        .select("profileImagePublicId")
        .lean();
      if (prev?.profileImagePublicId) {
        await cloudinary.uploader.destroy(prev.profileImagePublicId, {
          resource_type: "image",
        });
      }
      update.profileImageUrl = "";
      update.profileImagePublicId = "";
      update.profileBlurDataUrl = "";
    }

    await SiteSettings.findOneAndUpdate(
      { key: "main" },
      { $set: update, $setOnInsert: { key: "main" } },
      { upsert: true }
    );

    revalidateSiteSettingsCache();

    const doc = await loadDoc();
    return NextResponse.json(mergeSiteSettings(doc));
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "Failed to update site settings" },
      { status: 500 }
    );
  }
}
