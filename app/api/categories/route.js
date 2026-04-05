import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Category from "@/models/Category";
import { requireAdminResponse } from "@/lib/adminAuth";
import { getCategoriesPublic } from "@/lib/queries/portfolio";
import { revalidateCategoriesCache } from "@/lib/revalidatePortfolio";

export const dynamic = "force-dynamic";

const ALLOWED_TYPES = new Set(["photo", "video", "both"]);

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type");
    const categories = await getCategoriesPublic({ type: type || undefined });
    return NextResponse.json(categories);
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "Failed to fetch categories" },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  const auth = await requireAdminResponse();
  if (auth instanceof Response) return auth;

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body" },
      { status: 400 }
    );
  }

  const name =
    typeof body?.name === "string" ? body.name.trim() : String(body?.name ?? "").trim();
  if (!name) {
    return NextResponse.json({ error: "Name is required" }, { status: 400 });
  }

  let order = 0;
  if (body.order !== undefined && body.order !== null && body.order !== "") {
    const n = Number(body.order);
    if (!Number.isFinite(n)) {
      return NextResponse.json(
        { error: "Order must be a valid number" },
        { status: 400 }
      );
    }
    order = Math.trunc(n);
  }

  const rawType = body.type;
  const type =
    typeof rawType === "string" && ALLOWED_TYPES.has(rawType) ? rawType : "both";

  try {
    await connectDB();
    const cat = await Category.create({
      name,
      type,
      order,
    });
    revalidateCategoriesCache();
    return NextResponse.json(JSON.parse(JSON.stringify(cat)));
  } catch (e) {
    const dup =
      e?.code === 11000 ||
      e?.code === "11000" ||
      e?.codeName === "DuplicateKey";
    if (dup) {
      return NextResponse.json(
        {
          error:
            "A category with this name already exists (name and URL slug must be unique).",
        },
        { status: 409 }
      );
    }
    console.error(e);
    return NextResponse.json(
      { error: "Failed to create category" },
      { status: 500 }
    );
  }
}
