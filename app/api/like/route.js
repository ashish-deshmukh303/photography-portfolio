import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Like from "@/models/Like";
import Photo from "@/models/Photo";
import Video from "@/models/Video";
import { getRequestFingerprint } from "@/lib/getFingerprint";
import { revalidateMediaCaches } from "@/lib/revalidatePortfolio";
import mongoose from "mongoose";

export const dynamic = "force-dynamic";

export async function POST(request) {
  try {
    await connectDB();
    const body = await request.json();
    const { mediaId, mediaType } = body;

    if (!mediaId || !["photo", "video"].includes(mediaType)) {
      return NextResponse.json(
        { error: "mediaId and valid mediaType required" },
        { status: 400 }
      );
    }
    if (!mongoose.isValidObjectId(mediaId)) {
      return NextResponse.json({ error: "Invalid mediaId" }, { status: 400 });
    }

    const fingerprint = getRequestFingerprint(request);
    const existing = await Like.findOne({ mediaId, mediaType, fingerprint });

    if (existing) {
      await Like.deleteOne({ _id: existing._id });
      const Model = mediaType === "photo" ? Photo : Video;
      await Model.updateOne(
        { _id: mediaId, likeCount: { $gt: 0 } },
        { $inc: { likeCount: -1 } }
      );
      const doc = await Model.findById(mediaId).select("likeCount").lean();
      revalidateMediaCaches();
      return NextResponse.json({
        liked: false,
        likeCount: doc?.likeCount ?? 0,
      });
    }

    try {
      await Like.create({ mediaId, mediaType, fingerprint });
    } catch (e) {
      if (e.code === 11000) {
        const Model = mediaType === "photo" ? Photo : Video;
        const doc = await Model.findById(mediaId).select("likeCount").lean();
        revalidateMediaCaches();
        return NextResponse.json({
          liked: true,
          likeCount: doc?.likeCount ?? 0,
        });
      }
      throw e;
    }

    const Model = mediaType === "photo" ? Photo : Video;
    await Model.updateOne({ _id: mediaId }, { $inc: { likeCount: 1 } });
    const doc = await Model.findById(mediaId).select("likeCount").lean();
    revalidateMediaCaches();
    return NextResponse.json({
      liked: true,
      likeCount: doc?.likeCount ?? 0,
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "Failed to update like" },
      { status: 500 }
    );
  }
}
