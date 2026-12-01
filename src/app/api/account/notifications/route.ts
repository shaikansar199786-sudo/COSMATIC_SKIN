import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { z } from "zod";
import { db } from "@/lib/db";
import { verifySessionToken } from "@/lib/auth/session";

export async function GET() {
  try {
    const token = cookies().get("ozelis_session")?.value;
    if (!token) {
      return NextResponse.json({ notifications: [], unreadCount: 0, isInfluencer: false });
    }

    const payload = verifySessionToken(token);
    if (!payload?.userId) {
      return NextResponse.json({ notifications: [], unreadCount: 0, isInfluencer: false });
    }

    const [notifications, unreadCount, influencer] = await Promise.all([
      db.notification.findMany({
        where: { userId: payload.userId },
        orderBy: { createdAt: "desc" },
        take: 20,
      }),
      db.notification.count({
        where: { userId: payload.userId, readAt: null },
      }),
      db.influencer.findUnique({
        where: { userId: payload.userId },
        select: { id: true },
      }),
    ]);

    return NextResponse.json({
      notifications,
      unreadCount,
      isInfluencer: Boolean(influencer),
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to load notifications" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    const token = cookies().get("ozelis_session")?.value;
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const payload = verifySessionToken(token);
    if (!payload?.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json().catch(() => ({}));
    const parsed = z
      .object({
        id: z.string().optional(),
        markAll: z.boolean().optional(),
      })
      .safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }

    if (parsed.data.markAll) {
      await db.notification.updateMany({
        where: { userId: payload.userId, readAt: null },
        data: { readAt: new Date() },
      });
    } else if (parsed.data.id) {
      await db.notification.updateMany({
        where: { id: parsed.data.id, userId: payload.userId },
        data: { readAt: new Date() },
      });
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to update notifications" },
      { status: 500 }
    );
  }
}

