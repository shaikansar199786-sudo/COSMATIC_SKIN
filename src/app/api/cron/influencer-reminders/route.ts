import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { verifyCronRequest } from "@/lib/cron/auth";
import { createUserNotification } from "@/lib/notifications/inApp";
import { formatISTDateOnly } from "@/lib/influencers";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const unauthorized = verifyCronRequest(req);
  if (unauthorized) return unauthorized;

  try {
    const now = new Date();
    const inThreeDays = new Date(now.getTime() + 3 * 86400000);

    const expiringCodes = await db.influencerCode.findMany({
      where: {
        isPaused: false,
        reminderSentAt: null,
        endsAt: { gte: now, lte: inThreeDays },
        influencer: { isActive: true },
      },
      include: {
        influencer: {
          include: { user: { select: { id: true, email: true, name: true } } },
        },
      },
    });

    let notifiedCount = 0;
    for (const c of expiringCodes) {
      await createUserNotification({
        userId: c.influencer.user.id,
        email: c.influencer.user.email,
        title: `Your code ${c.code} ends in 3 days`,
        body: `Your campaign "${c.name}" (${c.code}) ends on ${formatISTDateOnly(
          c.endsAt
        )}. Share your link now before it expires.`,
        link: "/account/affiliate",
      });
      await db.influencerCode.update({
        where: { id: c.id },
        data: { reminderSentAt: now },
      });
      notifiedCount++;
    }

    return NextResponse.json({ success: true, notifiedCount });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Reminder cron failed" },
      { status: 500 }
    );
  }
}

