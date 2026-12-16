import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdmin, logAdminActivity } from "@/lib/admin/guard";
import { ensureCmsSeeded } from "@/lib/cms/queries";
import { validateSectionData } from "@/features/admin/pages/schemas";
import { notifyStorefrontChange } from "@/lib/liveSync";

async function canAccessPage(userId: string, role: string, pageKey: string) {
  if (role === "ADMIN") return true;
  const perm = await db.pagePermission.findUnique({
    where: { userId_pageKey: { userId, pageKey } },
  });
  return Boolean(perm);
}

export async function GET(
  req: Request,
  { params }: { params: { key: string } }
) {
  const guard = await requireAdmin(req, { allowedRoles: ["ADMIN", "STAFF"] });
  if (!guard.authorized) return guard.response;

  const allowed = await canAccessPage(guard.user.id, guard.user.role, params.key);
  if (!allowed) {
    return NextResponse.json(
      { success: false, error: "Forbidden: You do not have permission to edit this page." },
      { status: 403 }
    );
  }

  try {
    await ensureCmsSeeded();
    const [page, products] = await Promise.all([
      db.page.findUnique({
        where: { key: params.key },
        include: {
          sections: {
            orderBy: { sortOrder: "asc" },
            include: {
              versions: {
                orderBy: { createdAt: "desc" },
                take: 20,
              },
            },
          },
        },
      }),
      db.product.findMany({
        where: { isActive: true, isSoftDeleted: false },
        select: { id: true, name: true, slug: true, price: true },
        orderBy: { name: "asc" },
      }),
    ]);

    if (!page) {
      return NextResponse.json({ success: false, error: "Page not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, page, products });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to load page" },
      { status: 500 }
    );
  }
}

const PatchBodySchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("SAVE_SECTION_DRAFT"),
    sectionId: z.string().min(1),
    data: z.record(z.string(), z.any()),
    startsAt: z.string().nullable().optional(),
    endsAt: z.string().nullable().optional(),
  }),
  z.object({
    action: z.literal("PUBLISH_SECTION"),
    sectionId: z.string().min(1),
  }),
  z.object({
    action: z.literal("PUBLISH_ALL"),
  }),
  z.object({
    action: z.literal("DISCARD_ALL"),
  }),
  z.object({
    action: z.literal("TOGGLE_VISIBILITY"),
    sectionId: z.string().min(1),
    isVisible: z.boolean(),
  }),
  z.object({
    action: z.literal("REORDER"),
    orderedIds: z.array(z.string().min(1)).min(1),
  }),
  z.object({
    action: z.literal("RESTORE_VERSION"),
    sectionId: z.string().min(1),
    versionId: z.string().min(1),
  }),
]);

async function recordVersionAndPrune(sectionId: string, data: any, createdBy: string) {
  await db.pageSectionVersion.create({
    data: {
      sectionId,
      data,
      createdBy,
    },
  });
  const oldVersions = await db.pageSectionVersion.findMany({
    where: { sectionId },
    orderBy: { createdAt: "desc" },
    skip: 20,
    select: { id: true },
  });
  if (oldVersions.length > 0) {
    await db.pageSectionVersion.deleteMany({
      where: { id: { in: oldVersions.map((v) => v.id) } },
    });
  }
}

function revalidateStorefront() {
  try {
    revalidateTag("cms-pages");
    revalidateTag("cms-settings");
    revalidateTag("settings");
    revalidateTag("homepage");
    revalidatePath("/", "layout");
  } catch {}
  notifyStorefrontChange("cms:page");
}

async function syncHomeAnnouncementToSiteSettings(
  sectionKey: string,
  data: any,
  isVisible: boolean
) {
  if (sectionKey !== "home.announcement") return;
  const messages = isVisible
    ? (Array.isArray(data?.messages) ? data.messages : [])
        .map((m: any) => (typeof m?.text === "string" ? m.text.trim() : ""))
        .filter(Boolean)
    : [];
  try {
    await db.siteSettings.updateMany({
      where: { id: "default" },
      data: { announcementMessages: messages },
    });
  } catch {}
}

export async function PATCH(
  req: Request,
  { params }: { params: { key: string } }
) {
  const guard = await requireAdmin(req, { allowedRoles: ["ADMIN", "STAFF"] });
  if (!guard.authorized) return guard.response;

  const allowed = await canAccessPage(guard.user.id, guard.user.role, params.key);
  if (!allowed) {
    return NextResponse.json(
      { success: false, error: "Forbidden: You do not have permission to edit this page." },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const parsed = PatchBodySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Invalid request payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const payload = parsed.data;
    const page = await db.page.findUnique({
      where: { key: params.key },
      include: { sections: true },
    });
    if (!page) {
      return NextResponse.json({ success: false, error: "Page not found" }, { status: 404 });
    }

    const actor = guard.user.name || guard.user.email || "ADMIN";

    if (payload.action === "SAVE_SECTION_DRAFT") {
      const section = page.sections.find((s) => s.id === payload.sectionId);
      if (!section) {
        return NextResponse.json({ success: false, error: "Section not found" }, { status: 404 });
      }
      const validated = validateSectionData(section.type, payload.data);
      if (!validated.success) {
        const firstIssue = validated.error.issues[0];
        const issueHint = firstIssue
          ? `${firstIssue.path.join(".") || "field"}: ${firstIssue.message}`
          : "";
        return NextResponse.json(
          {
            success: false,
            error: issueHint
              ? `Please fix validation errors (${issueHint}).`
              : "Please fix validation errors in section fields.",
            fieldErrors: validated.error.flatten(),
          },
          { status: 400 }
        );
      }

      await db.pageSection.update({
        where: { id: section.id },
        data: {
          draftData: validated.data as any,
          startsAt: payload.startsAt ? new Date(payload.startsAt) : null,
          endsAt: payload.endsAt ? new Date(payload.endsAt) : null,
          updatedBy: actor,
        },
      });
      await recordVersionAndPrune(section.id, validated.data, actor);
      return NextResponse.json({ success: true });
    }

    if (payload.action === "PUBLISH_SECTION") {
      const section = page.sections.find((s) => s.id === payload.sectionId);
      if (!section) {
        return NextResponse.json({ success: false, error: "Section not found" }, { status: 404 });
      }
      await db.pageSection.update({
        where: { id: section.id },
        data: {
          publishedData: section.draftData as any,
          updatedBy: actor,
        },
      });
      await recordVersionAndPrune(section.id, section.draftData, actor);
      await syncHomeAnnouncementToSiteSettings(section.key, section.draftData, section.isVisible);
      await logAdminActivity({
        adminId: guard.user.id,
        action: "PUBLISH_PAGE_SECTION",
        targetType: "PAGE_SECTION",
        targetId: section.id,
        details: { pageKey: page.key, sectionKey: section.key, publishedAt: new Date().toISOString() },
      });
      revalidateStorefront();
      return NextResponse.json({ success: true });
    }

    if (payload.action === "PUBLISH_ALL") {
      for (const sec of page.sections) {
        await db.pageSection.update({
          where: { id: sec.id },
          data: {
            publishedData: sec.draftData as any,
            updatedBy: actor,
          },
        });
        await syncHomeAnnouncementToSiteSettings(sec.key, sec.draftData, sec.isVisible);
      }
      await logAdminActivity({
        adminId: guard.user.id,
        action: "PUBLISH_PAGE",
        targetType: "PAGE",
        targetId: page.id,
        details: { pageKey: page.key, sectionsCount: page.sections.length, publishedAt: new Date().toISOString() },
      });
      revalidateStorefront();
      return NextResponse.json({ success: true });
    }

    if (payload.action === "DISCARD_ALL") {
      for (const sec of page.sections) {
        await db.pageSection.update({
          where: { id: sec.id },
          data: {
            draftData: sec.publishedData as any,
            updatedBy: actor,
          },
        });
      }
      return NextResponse.json({ success: true });
    }

    if (payload.action === "TOGGLE_VISIBILITY") {
      const section = page.sections.find((s) => s.id === payload.sectionId);
      if (!section) {
        return NextResponse.json({ success: false, error: "Section not found" }, { status: 404 });
      }
      await db.pageSection.update({
        where: { id: section.id },
        data: { isVisible: payload.isVisible, updatedBy: actor },
      });
      await syncHomeAnnouncementToSiteSettings(
        section.key,
        section.publishedData,
        payload.isVisible
      );
      await logAdminActivity({
        adminId: guard.user.id,
        action: "TOGGLE_SECTION_VISIBILITY",
        targetType: "PAGE_SECTION",
        targetId: section.id,
        details: { pageKey: page.key, sectionKey: section.key, isVisible: payload.isVisible },
      });
      revalidateStorefront();
      return NextResponse.json({ success: true });
    }

    if (payload.action === "REORDER") {
      await db.$transaction(
        payload.orderedIds.map((id, idx) =>
          db.pageSection.update({
            where: { id },
            data: { sortOrder: idx + 1 },
          })
        )
      );
      revalidateStorefront();
      return NextResponse.json({ success: true });
    }

    if (payload.action === "RESTORE_VERSION") {
      const version = await db.pageSectionVersion.findUnique({
        where: { id: payload.versionId },
      });
      if (!version || version.sectionId !== payload.sectionId) {
        return NextResponse.json({ success: false, error: "Version not found" }, { status: 404 });
      }
      await db.pageSection.update({
        where: { id: payload.sectionId },
        data: {
          draftData: version.data as any,
          updatedBy: actor,
        },
      });
      return NextResponse.json({ success: true, restoredData: version.data });
    }

    return NextResponse.json({ success: false, error: "Unsupported action" }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to update page section" },
      { status: 500 }
    );
  }
}
