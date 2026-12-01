import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdmin, logAdminActivity } from "@/lib/admin/guard";
import { parseISTDateInput } from "@/lib/influencers";

const UpdateCodeSchema = z.object({
  name: z.string().min(2).max(80).optional(),
  startsAt: z.string().optional(),
  endsAt: z.string().optional(),
  isPaused: z.boolean().optional(),
  customerDiscountType: z.enum(["PERCENT", "FLAT"]).optional(),
  customerDiscountValue: z.coerce.number().min(0).max(10000).optional(),
  commissionType: z.enum(["PERCENT", "FLAT"]).optional(),
  commissionValue: z.coerce.number().min(0).max(10000).optional(),
  minOrder: z.coerce.number().min(0).nullable().optional(),
  usageLimit: z.coerce.number().int().min(1).nullable().optional(),
});

export async function PATCH(
  req: Request,
  { params }: { params: { id: string; codeId: string } }
) {
  const guard = await requireAdmin(req, { allowedRoles: ["ADMIN"] });
  if (!guard.authorized) return guard.response;

  try {
    const existing = await db.influencerCode.findUnique({
      where: { id: params.codeId },
    });
    if (!existing || existing.influencerId !== params.id) {
      return NextResponse.json({ success: false, error: "Code not found" }, { status: 404 });
    }

    const body = await req.json();
    const parsed = UpdateCodeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Invalid code update payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const nextStarts = d.startsAt ? parseISTDateInput(d.startsAt) : existing.startsAt;
    const nextEnds = d.endsAt ? parseISTDateInput(d.endsAt) : existing.endsAt;

    if (nextEnds <= nextStarts) {
      return NextResponse.json(
        { success: false, error: "End date must be after start date." },
        { status: 400 }
      );
    }

    const nextDiscType = d.customerDiscountType ?? existing.customerDiscountType;
    const nextDiscVal = d.customerDiscountValue ?? existing.customerDiscountValue;
    const nextPaused = d.isPaused ?? existing.isPaused;

    const updated = await db.$transaction(async (tx) => {
      await tx.coupon.update({
        where: { id: existing.couponId },
        data: {
          startsAt: nextStarts,
          expiresAt: nextEnds,
          active: !nextPaused,
          type: nextDiscType === "PERCENT" ? "PERCENT" : "FLAT",
          value: nextDiscVal,
          discountType: nextDiscType === "PERCENT" ? "PERCENTAGE" : "FIXED",
          discountValue: nextDiscVal,
          ...(d.minOrder !== undefined && { minOrder: d.minOrder || 0 }),
          ...(d.usageLimit !== undefined && { usageLimit: d.usageLimit }),
        },
      });

      return tx.influencerCode.update({
        where: { id: existing.id },
        data: {
          ...(d.name !== undefined && { name: d.name.trim() }),
          startsAt: nextStarts,
          endsAt: nextEnds,
          isPaused: nextPaused,
          customerDiscountType: nextDiscType,
          customerDiscountValue: nextDiscVal,
          ...(d.commissionType !== undefined && { commissionType: d.commissionType }),
          ...(d.commissionValue !== undefined && { commissionValue: d.commissionValue }),
          ...(d.minOrder !== undefined && { minOrder: d.minOrder }),
          ...(d.usageLimit !== undefined && { usageLimit: d.usageLimit }),
        },
      });
    });

    await logAdminActivity({
      adminId: guard.user.id,
      action:
        d.isPaused !== undefined
          ? d.isPaused
            ? "PAUSE_INFLUENCER_CODE"
            : "RESUME_INFLUENCER_CODE"
          : d.endsAt
          ? "EXTEND_INFLUENCER_CODE"
          : "EDIT_INFLUENCER_CODE",
      targetType: "INFLUENCER_CODE",
      targetId: existing.id,
      details: d,
    });

    return NextResponse.json({ success: true, code: updated });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to update code" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: { id: string; codeId: string } }
) {
  const guard = await requireAdmin(req, { allowedRoles: ["ADMIN"] });
  if (!guard.authorized) return guard.response;

  try {
    const existing = await db.influencerCode.findUnique({
      where: { id: params.codeId },
      include: { _count: { select: { orders: true } } },
    });
    if (!existing || existing.influencerId !== params.id) {
      return NextResponse.json({ success: false, error: "Code not found" }, { status: 404 });
    }

    if (existing._count.orders > 0) {
      return NextResponse.json(
        {
          success: false,
          error: `Cannot delete code "${existing.code}" because it has ${existing._count.orders} attributed order(s). Pause it instead.`,
        },
        { status: 400 }
      );
    }

    await db.$transaction(async (tx) => {
      await tx.influencerCode.delete({ where: { id: existing.id } });
      await tx.coupon.delete({ where: { id: existing.couponId } });
    });

    await logAdminActivity({
      adminId: guard.user.id,
      action: "DELETE_INFLUENCER_CODE",
      targetType: "INFLUENCER_CODE",
      targetId: existing.id,
      details: { code: existing.code },
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to delete code" },
      { status: 500 }
    );
  }
}

