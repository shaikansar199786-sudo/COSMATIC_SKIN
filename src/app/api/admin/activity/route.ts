import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin/guard";

export async function GET(req: Request) {
  const guard = await requireAdmin(req, { allowedRoles: ["ADMIN", "STAFF"] });
  if (!guard.authorized) return guard.response;

  try {
    const [adminLogs, statusLogs] = await Promise.all([
      db.adminActivityLog.findMany({
        include: {
          admin: { select: { name: true, email: true, role: true } },
        },
        orderBy: { createdAt: "desc" },
        take: 100,
      }),
      db.orderStatusLog.findMany({
        include: {
          order: { select: { orderNumber: true } },
        },
        orderBy: { createdAt: "desc" },
        take: 100,
      }),
    ]);

    return NextResponse.json({ success: true, adminLogs, statusLogs });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch activity logs" },
      { status: 500 }
    );
  }
}

