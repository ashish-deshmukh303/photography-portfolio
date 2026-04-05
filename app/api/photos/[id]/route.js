import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Photo from "@/models/Photo";
import { requireAdminResponse } from "@/lib/adminAuth";
import { cloudinary } from "@/lib/cloudinary";
import { revalidatePhotosCache } from "@/lib/revalidatePortfolio";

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

    const photo = await Photo.findByIdAndUpdate(id, update, { new: true })
      .populate(populateCategory)
      .lean();
    if (!photo) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    revalidatePhotosCache();
    return NextResponse.json(photo);
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "Failed to update photo" },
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
    const photo = await Photo.findById(id);
    if (!photo) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    if (photo.publicId) {
      await cloudinary.uploader.destroy(photo.publicId, {
        resource_type: "image",
      });
    }
    await Photo.findByIdAndDelete(id);
    revalidatePhotosCache();
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "Failed to delete photo" },
      { status: 500 }
    );
  }
}
