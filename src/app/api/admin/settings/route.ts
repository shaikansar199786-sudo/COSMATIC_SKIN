import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { notifyStorefrontChange } from "@/lib/liveSync";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdmin, logAdminActivity } from "@/lib/admin/guard";

export async function GET(req: Request) {
  const guard = await requireAdmin(req, { allowedRoles: ["ADMIN"] });
  if (!guard.authorized) return guard.response;

  try {
    const settings = await db.siteSetting.findMany({
      orderBy: { key: "asc" },
    });
    const admins = await db.adminUser.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        lastLoginAt: true,
        createdAt: true,
        pagePermissions: {
          select: { pageKey: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });
    const teamRolesRow = settings.find((s) => s.key === "admin_team_roles");
    const memberDeptsRow = settings.find((s) => s.key === "admin_member_departments");

    let teamRoles = ["Sales", "Accountant", "Production Team"];
    if (teamRolesRow?.value) {
      try {
        const parsed = JSON.parse(teamRolesRow.value);
        if (Array.isArray(parsed)) teamRoles = parsed;
      } catch {}
    }

    let memberDepartments: Record<string, string> = {};
    if (memberDeptsRow?.value) {
      try {
        const parsed = JSON.parse(memberDeptsRow.value);
        if (parsed && typeof parsed === "object") memberDepartments = parsed;
      } catch {}
    }

    return NextResponse.json({
      success: true,
      settings,
      admins,
      teamRoles,
      memberDepartments,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

const SettingsUpdateSchema = z.object({
  settings: z.array(
    z.object({
      key: z.string().min(1).max(100),
      value: z.union([z.string(), z.number(), z.boolean()]),
      group: z.string().optional(),
      type: z.string().optional(),
      label: z.string().optional(),
    })
  ),
});

export async function PUT(req: Request) {
  const guard = await requireAdmin(req, { allowedRoles: ["ADMIN"] });
  if (!guard.authorized) return guard.response;

  try {
    const body = await req.json();
    const parsed = SettingsUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Invalid settings payload.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { settings } = parsed.data;
    for (const s of settings) {
      await db.siteSetting.upsert({
        where: { key: s.key },
        update: { value: String(s.value) },
        create: {
          key: s.key,
          value: String(s.value),
          group: s.group || "GENERAL",
          type: s.type || "STRING",
          label: s.label || s.key,
        },
      });
    }

    await logAdminActivity({
      adminId: guard.user.id,
      action: "UPDATE_SETTINGS",
      targetType: "SETTING",
      details: { keys: settings.map((s) => s.key) },
    });

    revalidateTag("settings");
    revalidatePath("/", "layout");
    notifyStorefrontChange("settings:update");
    return NextResponse.json({ success: true, message: "Settings saved successfully!" });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

