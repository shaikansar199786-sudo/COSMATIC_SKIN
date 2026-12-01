import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin/guard";

export async function GET(req: Request) {
  const guard = await requireAdmin(req, { allowedRoles: ["ADMIN", "STAFF"] });
  if (!guard.authorized) return guard.response;

  try {
    const media = await db.media.findMany({
      orderBy: { createdAt: "desc" },
      take: 60,
    });
    return NextResponse.json({ success: true, media });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to load media library" },
      { status: 500 }
    );
  }
}

