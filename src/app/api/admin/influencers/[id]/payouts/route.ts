import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdmin, logAdminActivity } from "@/lib/admin/guard";
import { createUserNotification } from "@/lib/notifications/inApp";

const PayoutSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("APPROVE_PENDING"),
    influencerOrderIds: z.array(z.string().min(1)).optional(),
  }),
  z.object({
    action: z.literal("MARK_PAID"),
    influencerOrderIds: z.array(z.string().min(1)).min(1, "Select at least one approved order"),
    referenceNumber: z.string().trim().min(3, "Payment reference number is required").max(100),
    note: z.string().max(300).optional(),
  }),
]);

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  const guard = await requireAdmin(req, { allowedRoles: ["ADMIN"] });
  if (!guard.authorized) return guard.response;

  try {
    const body = await req.json();
    const parsed = PayoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: parsed.error.issues[0]?.message || "Invalid payout payload",
          details: parsed.error.flatten(),
        },
        { status: 400 }
      );
    }

    const influencer = await db.influencer.findUnique({
      where: { id: params.id },
      include: { user: { select: { id: true, email: true } } },
    });
    if (!influencer) {
      return NextResponse.json({ success: false, error: "Influencer not found" }, { status: 404 });
    }

    const d = parsed.data;
    if (d.action === "APPROVE_PENDING") {
      const updated = await db.influencerOrder.updateMany({
        where: {
          influencerId: influencer.id,
          status: "PENDING",
          order: { isTest: false, status: "DELIVERED" },
          ...(d.influencerOrderIds?.length ? { id: { in: d.influencerOrderIds } } : {}),
        },
        data: {
          status: "APPROVED",
          approvedAt: new Date(),
        },
      });

      await logAdminActivity({
        adminId: guard.user.id,
        action: "APPROVE_INFLUENCER_COMMISSION",
        targetType: "INFLUENCER",
        targetId: influencer.id,
        details: { approvedCount: updated.count },
      });

      return NextResponse.json({ success: true, approvedCount: updated.count });
    }

    const approvedOrders = await db.influencerOrder.findMany({
      where: {
        id: { in: d.influencerOrderIds },
        influencerId: influencer.id,
        status: "APPROVED",
        order: { isTest: false },
      },
    });

    if (approvedOrders.length === 0) {
      return NextResponse.json(
        { success: false, error: "No eligible approved orders found to pay." },
        { status: 400 }
      );
    }

    const totalAmount = approvedOrders.reduce((s, o) => s + o.commissionAmount, 0);
    const now = new Date();

    const payout = await db.$transaction(async (tx) => {
      const p = await tx.influencerPayout.create({
        data: {
          influencerId: influencer.id,
          amount: totalAmount,
          referenceNumber: d.referenceNumber,
          note: d.note || null,
          paidBy: guard.user.name || guard.user.email || "ADMIN",
          ordersCount: approvedOrders.length,
        },
      });

      await tx.influencerOrder.updateMany({
        where: { id: { in: approvedOrders.map((o) => o.id) } },
        data: {
          status: "PAID",
          paidAt: now,
          payoutId: p.id,
        },
      });

      return p;
    });

    await logAdminActivity({
      adminId: guard.user.id,
      action: "PAY_INFLUENCER_COMMISSION",
      targetType: "INFLUENCER_PAYOUT",
      targetId: payout.id,
      details: {
        influencerId: influencer.id,
        amount: totalAmount,
        referenceNumber: d.referenceNumber,
        ordersCount: approvedOrders.length,
      },
    });

    await createUserNotification({
      userId: influencer.user.id,
      email: influencer.user.email,
      title: `Commission payout of ₹${totalAmount} sent`,
      body: `We paid ₹${totalAmount} for ${approvedOrders.length} order(s). Reference: ${d.referenceNumber}.`,
      link: "/account/affiliate",
    });

    return NextResponse.json({ success: true, payout });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to process payout" },
      { status: 500 }
    );
  }
}

