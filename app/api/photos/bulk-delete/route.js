import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireAdminResponse } from "@/lib/adminAuth";
import { cloudinary } from "@/lib/cloudinary";
import Photo from "@/models/Photo";
import { revalidatePhotosCache } from "@/lib/revalidatePortfolio";

export const dynamic = "force-dynamic";

export async function POST(request) {
  const auth = await requireAdminResponse();
  if (auth instanceof Response) return auth;

  try {
    await connectDB();
    const body = await request.json();
    const ids = Array.isArray(body?.ids) ? body.ids.filter(Boolean) : [];
    if (ids.length === 0) {
      return NextResponse.json({ error: "No ids provided" }, { status: 400 });
    }

    const photos = await Photo.find({ _id: { $in: ids } })
      .select("_id publicId")
      .lean();

    await Promise.all(
      photos
        .filter((p) => p.publicId)
        .map((p) =>
          cloudinary.uploader.destroy(p.publicId, { resource_type: "image" })
        )
    );

    const res = await Photo.deleteMany({ _id: { $in: ids } });
    revalidatePhotosCache();

    return NextResponse.json({ ok: true, deletedCount: res.deletedCount || 0 });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "Failed to bulk delete photos" },
      { status: 500 }
    );
  }
}

