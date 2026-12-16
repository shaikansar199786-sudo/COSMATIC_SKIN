import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/admin/session";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const admin = await getCurrentAdmin();
    if (!admin) {
      return NextResponse.json({ admin: null });
    }

    let allowedPages: string[] | undefined;
    if (admin.role === "STAFF") {
      const perms = await db.pagePermission.findMany({
        where: { userId: admin.id },
        select: { pageKey: true },
      });
      allowedPages = perms.map((p) => p.pageKey);
    }

    return NextResponse.json({
      admin: {
        id: admin.id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
        lastLoginAt: admin.lastLoginAt,
        allowedPages,
      },
    });
  } catch (error: any) {
    return NextResponse.json({ admin: null });
  }
}
