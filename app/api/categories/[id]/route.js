import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Category from "@/models/Category";
import Photo from "@/models/Photo";
import Video from "@/models/Video";
import { requireAdminResponse } from "@/lib/adminAuth";
import {
  revalidateCategoriesCache,
  revalidatePhotosCache,
  revalidateVideosCache,
} from "@/lib/revalidatePortfolio";

export const dynamic = "force-dynamic";

export async function PATCH(request, { params }) {
  const auth = await requireAdminResponse();
  if (auth instanceof Response) return auth;

  try {
    await connectDB();
    const { id } = params;
    const body = await request.json();
    const cat = await Category.findById(id);
    if (!cat) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    if (body.name != null) cat.name = String(body.name).trim();
    if (body.type != null) cat.type = body.type;
    if (body.order != null) cat.order = Number(body.order) || 0;
    await cat.save();
    revalidateCategoriesCache();
    revalidatePhotosCache();
    revalidateVideosCache();
    return NextResponse.json(JSON.parse(JSON.stringify(cat)));
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "Failed to update category" },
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
    const [photoCount, videoCount] = await Promise.all([
      Photo.countDocuments({ category: id }),
      Video.countDocuments({ category: id }),
    ]);
    if (photoCount > 0 || videoCount > 0) {
      return NextResponse.json(
        {
          error:
            "Cannot delete category with existing media. Reassign or delete media first.",
        },
        { status: 400 }
      );
    }
    const deleted = await Category.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    revalidateCategoriesCache();
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "Failed to delete category" },
      { status: 500 }
    );
  }
}
