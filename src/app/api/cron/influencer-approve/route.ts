import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { verifyCronRequest } from "@/lib/cron/auth";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const unauthorized = verifyCronRequest(req);
  if (unauthorized) return unauthorized;

  try {
    const settings = await db.siteSettings.findUnique({
      where: { id: "default" },
      select: { commissionReturnDays: true },
    });
    const returnDays = settings?.commissionReturnDays ?? 7;
    const cutoff = new Date(Date.now() - returnDays * 86400000);

    const result = await db.influencerOrder.updateMany({
      where: {
        status: "PENDING",
        order: {
          isTest: false,
          status: "DELIVERED",
          deliveredAt: { lte: cutoff },
        },
      },
      data: {
        status: "APPROVED",
        approvedAt: new Date(),
      },
    });

    return NextResponse.json({
      success: true,
      approvedCount: result.count,
      returnDays,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Auto-approve failed" },
      { status: 500 }
    );
  }
}

