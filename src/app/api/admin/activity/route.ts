import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin/guard";

export async function GET(req: Request) {
  const guard = await requireAdmin(req, { allowedRoles: ["ADMIN"] });
  if (!guard.authorized) return guard.response;

  try {
    const url = new URL(req.url);
    const range = url.searchParams.get("range") || "7d";
    const adminId = url.searchParams.get("adminId") || "all";
    const targetType = url.searchParams.get("targetType") || "all";

    const where: any = {};

    if (range !== "all") {
      const days = range === "1d" ? 1 : range === "30d" ? 30 : 7;
      const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
      where.createdAt = { gte: since };
    }

    if (adminId !== "all") {
      where.adminId = adminId;
    }

    if (targetType === "CMS") {
      where.targetType = { in: ["PAGE_SECTION", "CMS_SECTION", "CMS_PAGE", "PAGE_PERMISSION"] };
    } else if (targetType !== "all") {
      where.targetType = targetType;
    }

    const [adminLogs, admins] = await Promise.all([
      db.adminActivityLog.findMany({
        where,
        include: {
          admin: { select: { id: true, name: true, email: true, role: true } },
        },
        orderBy: { createdAt: "desc" },
        take: 250,
      }),
      db.adminUser.findMany({
        select: { id: true, name: true, email: true, role: true },
        orderBy: { name: "asc" },
      }),
    ]);

    return NextResponse.json({ success: true, adminLogs, admins });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch activity logs" },
      { status: 500 }
    );
  }
}
