import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdmin, logAdminActivity } from "@/lib/admin/guard";
import { parseISTDateInput, formatISTDateOnly } from "@/lib/influencers";
import { createUserNotification } from "@/lib/notifications/inApp";

const CreateCodeSchema = z.object({
  name: z.string().min(2, "Code label is required").max(80),
  code: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9]{3,24}$/, "Code must be 3–24 uppercase letters and numbers only"),
  startsAt: z.string().min(1, "Start date & time is required"),
  endsAt: z.string().min(1, "End date & time is required"),
  customerDiscountType: z.enum(["PERCENT", "FLAT"]),
  customerDiscountValue: z.coerce.number().min(0).max(10000),
  commissionType: z.enum(["PERCENT", "FLAT"]),
  commissionValue: z.coerce.number().min(0).max(10000),
  minOrder: z.coerce.number().min(0).nullable().optional(),
  usageLimit: z.coerce.number().int().min(1).nullable().optional(),
});

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  const guard = await requireAdmin(req, { allowedRoles: ["ADMIN"] });
  if (!guard.authorized) return guard.response;

  try {
    const body = await req.json();
    const parsed = CreateCodeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: parsed.error.issues[0]?.message || "Invalid code fields",
          details: parsed.error.flatten(),
        },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const startsAt = parseISTDateInput(d.startsAt);
    const endsAt = parseISTDateInput(d.endsAt);

    if (Number.isNaN(startsAt.getTime()) || Number.isNaN(endsAt.getTime())) {
      return NextResponse.json(
        { success: false, error: "Invalid start or end date." },
        { status: 400 }
      );
    }
    if (endsAt <= startsAt) {
      return NextResponse.json(
        { success: false, error: "End date must be after start date." },
        { status: 400 }
      );
    }

    const influencer = await db.influencer.findUnique({
      where: { id: params.id },
      include: { user: { select: { id: true, name: true, email: true } } },
    });
    if (!influencer) {
      return NextResponse.json({ success: false, error: "Influencer not found" }, { status: 404 });
    }

    const existingCoupon = await db.coupon.findUnique({ where: { code: d.code } });
    const existingInfCode = await db.influencerCode.findUnique({ where: { code: d.code } });
    if (existingCoupon || existingInfCode) {
      return NextResponse.json(
        { success: false, error: `Code "${d.code}" is already in use.` },
        { status: 400 }
      );
    }

    const slug = d.code.toLowerCase();

    const created = await db.$transaction(async (tx) => {
      const coupon = await tx.coupon.create({
        data: {
          code: d.code,
          type: d.customerDiscountType === "PERCENT" ? "PERCENT" : "FLAT",
          value: d.customerDiscountValue,
          discountType: d.customerDiscountType === "PERCENT" ? "PERCENTAGE" : "FIXED",
          discountValue: d.customerDiscountValue,
          minOrder: d.minOrder || 0,
          usageLimit: d.usageLimit || null,
          perUserLimit: 1,
          startsAt,
          expiresAt: endsAt,
          active: true,
          isInfluencer: true,
        },
      });

      return tx.influencerCode.create({
        data: {
          influencerId: influencer.id,
          name: d.name.trim(),
          code: d.code,
          slug,
          couponId: coupon.id,
          customerDiscountType: d.customerDiscountType,
          customerDiscountValue: d.customerDiscountValue,
          commissionType: d.commissionType,
          commissionValue: d.commissionValue,
          startsAt,
          endsAt,
          minOrder: d.minOrder || null,
          usageLimit: d.usageLimit || null,
        },
      });
    });

    await logAdminActivity({
      adminId: guard.user.id,
      action: "CREATE_INFLUENCER_CODE",
      targetType: "INFLUENCER_CODE",
      targetId: created.id,
      details: { influencerId: influencer.id, code: created.code, name: created.name },
    });

    await createUserNotification({
      userId: influencer.user.id,
      email: influencer.user.email,
      title: `Your OZELIS code ${created.code} is ready!`,
      body: `Campaign "${created.name}" runs from ${formatISTDateOnly(startsAt)} to ${formatISTDateOnly(endsAt)}. Share your link /r/${created.slug} from your Affiliate dashboard.`,
      link: "/account/affiliate",
    });

    return NextResponse.json({ success: true, code: created });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to create influencer code" },
      { status: 500 }
    );
  }
}

