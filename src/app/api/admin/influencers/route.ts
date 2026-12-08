import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdmin, logAdminActivity } from "@/lib/admin/guard";
import {
  getInfluencerCodeStatus,
  getInfluencerOverallStatus,
} from "@/lib/influencers";

export async function GET(req: Request) {
  const guard = await requireAdmin(req, { allowedRoles: ["ADMIN"] });
  if (!guard.authorized) return guard.response;

  try {
    const url = new URL(req.url);
    const searchUsers = url.searchParams.get("searchUsers")?.trim();

    if (searchUsers !== undefined) {
      const users = await db.user.findMany({
        where: {
          influencer: null,
          ...(searchUsers
            ? {
                OR: [
                  { name: { contains: searchUsers, mode: "insensitive" } },
                  { phone: { contains: searchUsers } },
                  { email: { contains: searchUsers, mode: "insensitive" } },
                ],
              }
            : {}),
        },
        select: { id: true, name: true, phone: true, email: true },
        orderBy: { createdAt: "desc" },
        take: 15,
      });
      return NextResponse.json({ success: true, users });
    }

    const statusFilter = url.searchParams.get("status") || "ALL";
    const q = url.searchParams.get("q")?.trim().toLowerCase() || "";

    const influencers = await db.influencer.findMany({
      include: {
        user: { select: { id: true, name: true, phone: true, email: true } },
        codes: { orderBy: { createdAt: "desc" } },
        _count: { select: { clicks: true } },
        orders: {
          where: { order: { isTest: false } },
          select: {
            id: true,
            orderAmount: true,
            commissionAmount: true,
            status: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const now = new Date();
    const mapped = influencers
      .map((inf) => {
        const computedStatus = getInfluencerOverallStatus(inf.codes, now);
        const activeCodeObj =
          inf.codes.find((c) => getInfluencerCodeStatus(c, now) === "ACTIVE") ||
          inf.codes[0] ||
          null;

        const validOrders = inf.orders.filter((o) => o.status !== "CANCELLED");
        const sales = validOrders.reduce((s, o) => s + o.orderAmount, 0);
        const waitingCommission = validOrders
          .filter((o) => o.status === "PENDING")
          .reduce((s, o) => s + o.commissionAmount, 0);
        const readyCommission = validOrders
          .filter((o) => o.status === "APPROVED")
          .reduce((s, o) => s + o.commissionAmount, 0);

        return {
          id: inf.id,
          userId: inf.userId,
          name: inf.user.name || "Unnamed Creator",
          phone: inf.user.phone || "-",
          email: inf.user.email,
          isActive: inf.isActive,
          status: computedStatus,
          activeCode: activeCodeObj?.code || null,
          endsAt: activeCodeObj?.endsAt ? activeCodeObj.endsAt.toISOString() : null,
          codesCount: inf.codes.length,
          clicks: inf._count.clicks,
          ordersCount: validOrders.length,
          sales,
          waitingCommission,
          readyCommission,
          createdAt: inf.createdAt.toISOString(),
        };
      })
      .filter((row) => {
        if (statusFilter !== "ALL" && row.status !== statusFilter) return false;
        if (q) {
          const hay = `${row.name} ${row.phone} ${row.email} ${row.activeCode || ""}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

    return NextResponse.json({ success: true, influencers: mapped });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to load influencers" },
      { status: 500 }
    );
  }
}

const CreateInfluencerSchema = z.discriminatedUnion("mode", [
  z.object({
    mode: z.literal("existing"),
    userId: z.string().min(1, "Select a user"),
    notes: z.string().max(500).optional(),
  }),
  z.object({
    mode: z.literal("new"),
    name: z.string().min(2, "Name is required").max(100),
    phone: z
      .string()
      .min(10, "Enter a valid 10-digit phone number")
      .max(15),
    email: z.string().email().optional().or(z.literal("")),
    notes: z.string().max(500).optional(),
  }),
]);

export async function POST(req: Request) {
  const guard = await requireAdmin(req, { allowedRoles: ["ADMIN"] });
  if (!guard.authorized) return guard.response;

  try {
    const body = await req.json();
    const parsed = CreateInfluencerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Invalid influencer details.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const payload = parsed.data;
    let targetUserId: string;

    if (payload.mode === "existing") {
      const existingInf = await db.influencer.findUnique({
        where: { userId: payload.userId },
      });
      if (existingInf) {
        return NextResponse.json(
          { success: false, error: "This user is already registered as an influencer." },
          { status: 400 }
        );
      }
      targetUserId = payload.userId;
    } else {
      const cleanPhone = payload.phone.replace(/\D/g, "").slice(-10);
      if (cleanPhone.length !== 10) {
        return NextResponse.json(
          { success: false, error: "Please enter a valid 10-digit phone number." },
          { status: 400 }
        );
      }

      const existingUser = await db.user.findFirst({
        where: {
          OR: [
            { phone: cleanPhone },
            ...(payload.email ? [{ email: payload.email.trim().toLowerCase() }] : []),
          ],
        },
      });

      if (existingUser) {
        const existingInf = await db.influencer.findUnique({
          where: { userId: existingUser.id },
        });
        if (existingInf) {
          return NextResponse.json(
            { success: false, error: "A user with this phone/email is already an influencer." },
            { status: 400 }
          );
        }
        targetUserId = existingUser.id;
      } else {
        const createdUser = await db.user.create({
          data: {
            name: payload.name.trim(),
            phone: cleanPhone,
            email:
              payload.email?.trim().toLowerCase() ||
              `creator.${cleanPhone}@ozelis.in`,
          },
        });
        targetUserId = createdUser.id;
      }
    }

    const influencer = await db.influencer.create({
      data: {
        userId: targetUserId,
        isActive: true,
        notes: payload.notes || null,
      },
    });

    await logAdminActivity({
      adminId: guard.user.id,
      action: "CREATE_INFLUENCER",
      targetType: "INFLUENCER",
      targetId: influencer.id,
      details: { userId: targetUserId },
    });

    return NextResponse.json({ success: true, influencer });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to create influencer" },
      { status: 500 }
    );
  }
}

