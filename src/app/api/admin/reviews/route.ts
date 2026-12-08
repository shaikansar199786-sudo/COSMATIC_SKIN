import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { notifyStorefrontChange } from "@/lib/liveSync";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdmin, logAdminActivity } from "@/lib/admin/guard";

export async function GET(req: Request) {
  const guard = await requireAdmin(req, { allowedRoles: ["ADMIN", "STAFF"] });
  if (!guard.authorized) return guard.response;

  try {
    const url = new URL(req.url);
    const status = url.searchParams.get("status");
    const where: any = {};
    if (status && status !== "ALL" && ["PENDING", "APPROVED", "HIDDEN"].includes(status)) {
      where.status = status;
    }

    const reviews = await db.review.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 100,
    });

    return NextResponse.json({ success: true, reviews });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch reviews" },
      { status: 500 }
    );
  }
}

const ReviewUpdateSchema = z.object({
  id: z.string().min(1),
  status: z.enum(["PENDING", "APPROVED", "HIDDEN"]),
});

export async function PATCH(req: Request) {
  const guard = await requireAdmin(req, { allowedRoles: ["ADMIN", "STAFF"] });
  if (!guard.authorized) return guard.response;

  try {
    const body = await req.json();
    const parsed = ReviewUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Invalid review update payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const updated = await db.review.update({
      where: { id: parsed.data.id },
      data: { status: parsed.data.status },
    });

    await logAdminActivity({
      adminId: guard.user.id,
      action: "UPDATE_REVIEW_STATUS",
      targetType: "REVIEW",
      targetId: parsed.data.id,
      details: { status: parsed.data.status, productSlug: updated.productSlug },
    });

    revalidateTag("products");
    revalidatePath("/", "layout");
    notifyStorefrontChange("reviews:update");
    return NextResponse.json({ success: true, review: updated });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to update review" },
      { status: 500 }
    );
  }
}

