import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin/guard";
import { notifyStorefrontChange } from "@/lib/liveSync";

export async function GET(req: Request) {
  const guard = await requireAdmin(req);
  if (!guard.authorized) return guard.response;

  try {
    const sections = await db.homepageSection.findMany({
      orderBy: { sortOrder: "asc" },
    });
    return NextResponse.json({ success: true, sections });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  const guard = await requireAdmin(req);
  if (!guard.authorized) return guard.response;

  try {
    const body = await req.json();
    const { action, sections, key, isVisible, draftJson, contentJson } = body;

    // 1. Reorder batch
    if (action === "reorder" && Array.isArray(sections)) {
      for (let i = 0; i < sections.length; i++) {
        await db.homepageSection.update({
          where: { id: sections[i].id },
          data: { sortOrder: i + 1 },
        });
      }
      revalidateTag("homepage");
      revalidatePath("/", "layout");
      notifyStorefrontChange("homepage:reorder");
      return NextResponse.json({ success: true, message: "Sections reordered successfully" });
    }

    // 2. Toggle visibility
    if (action === "toggle-visibility" && key) {
      const updated = await db.homepageSection.update({
        where: { key },
        data: { isVisible },
      });
      revalidateTag("homepage");
      revalidatePath("/", "layout");
      notifyStorefrontChange("homepage:visibility");
      return NextResponse.json({ success: true, section: updated });
    }

    // 3. Save Draft
    if (action === "save-draft" && key) {
      const updated = await db.homepageSection.update({
        where: { key },
        data: { draftJson },
      });
      return NextResponse.json({ success: true, section: updated, message: "Draft saved" });
    }

    // 4. Publish
    if (action === "publish" && key) {
      const existing = await db.homepageSection.findUnique({ where: { key } });
      const newContent = contentJson || existing?.draftJson || existing?.contentJson;
      const updated = await db.homepageSection.update({
        where: { key },
        data: {
          contentJson: newContent,
          draftJson: undefined,
        },
      });
      revalidateTag("homepage");
      revalidatePath("/", "layout");
      notifyStorefrontChange("homepage:publish");
      return NextResponse.json({ success: true, section: updated, message: "Section published live" });
    }

    return NextResponse.json({ success: false, error: "Invalid action" }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
