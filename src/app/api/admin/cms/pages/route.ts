import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdmin, logAdminActivity } from "@/lib/admin/guard";
import { ensureCmsSeeded } from "@/lib/cms/queries";

export async function GET(req: Request) {
  const guard = await requireAdmin(req, { allowedRoles: ["ADMIN", "STAFF"] });
  if (!guard.authorized) return guard.response;

  try {
    await ensureCmsSeeded();

    const where: any = {};
    if (guard.user.role === "STAFF") {
      const perms = await db.pagePermission.findMany({
        where: { userId: guard.user.id },
        select: { pageKey: true },
      });
      where.key = { in: perms.map((p) => p.pageKey) };
    }

    const pages = await db.page.findMany({
      where,
      include: {
        sections: {
          orderBy: { sortOrder: "asc" },
          select: {
            id: true,
            key: true,
            title: true,
            isVisible: true,
            draftData: true,
            publishedData: true,
          },
        },
      },
      orderBy: { createdAt: "asc" },
    });

    return NextResponse.json({ success: true, pages });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to load CMS pages" },
      { status: 500 }
    );
  }
}

const PermissionSchema = z.object({
  userId: z.string().min(1),
  pageKeys: z.array(z.string().min(1)),
});

export async function POST(req: Request) {
  const guard = await requireAdmin(req, { allowedRoles: ["ADMIN"] });
  if (!guard.authorized) return guard.response;

  try {
    const body = await req.json();
    const parsed = PermissionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Invalid permission payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { userId, pageKeys } = parsed.data;
    await db.$transaction(async (tx) => {
      await tx.pagePermission.deleteMany({ where: { userId } });
      if (pageKeys.length > 0) {
        await tx.pagePermission.createMany({
          data: pageKeys.map((pageKey) => ({ userId, pageKey })),
          skipDuplicates: true,
        });
      }
    });

    await logAdminActivity({
      adminId: guard.user.id,
      action: "UPDATE_PAGE_PERMISSIONS",
      targetType: "PAGE_PERMISSION",
      targetId: userId,
      details: { pageKeys },
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to update page permissions" },
      { status: 500 }
    );
  }
}

