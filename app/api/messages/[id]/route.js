import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Message from "@/models/Message";
import { requireAdminResponse } from "@/lib/adminAuth";

export const dynamic = "force-dynamic";

export async function PATCH(request, { params }) {
  const auth = await requireAdminResponse();
  if (auth instanceof Response) return auth;

  try {
    await connectDB();
    const { id } = params;
    const body = await request.json();
    const read =
      typeof body.read === "boolean" ? body.read : undefined;
    if (read === undefined) {
      const msg = await Message.findById(id);
      if (!msg) {
        return NextResponse.json({ error: "Not found" }, { status: 404 });
      }
      msg.read = !msg.read;
      await msg.save();
      return NextResponse.json(JSON.parse(JSON.stringify(msg)));
    }
    const msg = await Message.findByIdAndUpdate(id, { read }, { new: true }).lean();
    if (!msg) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    return NextResponse.json(msg);
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "Failed to update message" },
      { status: 500 }
    );
  }
}
