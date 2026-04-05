import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Video from "@/models/Video";
import { requireAdminResponse } from "@/lib/adminAuth";
import { cloudinary } from "@/lib/cloudinary";
import { revalidateVideosCache } from "@/lib/revalidatePortfolio";

export const dynamic = "force-dynamic";

const populateCategory = {
  path: "category",
  select: "name slug type order",
};

export async function PATCH(request, { params }) {
  const auth = await requireAdminResponse();
  if (auth instanceof Response) return auth;

  try {
    await connectDB();
    const { id } = params;
    const body = await request.json();
    const update = {};
    if (typeof body.featured === "boolean") update.featured = body.featured;
    if (body.category) update.category = body.category;

    const video = await Video.findByIdAndUpdate(id, update, { new: true })
      .populate(populateCategory)
      .lean();
    if (!video) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    revalidateVideosCache();
    return NextResponse.json(video);
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "Failed to update video" },
      { status: 500 }
    );
  }
}

export async function DELETE(request, { params }) {
  const auth = await requireAdminResponse();
  if (auth instanceof Response) return auth;

  try {
    await connectDB();
    const { id } = params;
    const video = await Video.findById(id);
    if (!video) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    if (video.publicId) {
      await cloudinary.uploader.destroy(video.publicId, {
        resource_type: "video",
      });
    }
    await Video.findByIdAndDelete(id);
    revalidateVideosCache();
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "Failed to delete video" },
      { status: 500 }
    );
  }
}
