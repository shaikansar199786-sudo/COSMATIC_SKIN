import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { notifyStorefrontChange } from "@/lib/liveSync";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin/guard";
import { sanitizeRichHtml } from "@/features/admin/pages/schemas";

export async function GET(req: Request) {
  const guard = await requireAdmin(req);
  if (!guard.authorized) return guard.response;

  try {
    const pages = await db.page.findMany({
      orderBy: { title: "asc" },
    });
    return NextResponse.json({ success: true, pages });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  const guard = await requireAdmin(req);
  if (!guard.authorized) return guard.response;

  try {
    const body = await req.json();
    const { slug, title, contentHtml, published, metaTitle, metaDescription } = body;
    if (!slug || typeof slug !== "string" || !title || typeof title !== "string") {
      return NextResponse.json(
        { success: false, error: "Valid slug and title are required." },
        { status: 400 }
      );
    }
    const safeHtml = sanitizeRichHtml(String(contentHtml || ""));

    const updated = await db.page.upsert({
      where: { slug },
      update: {
        title,
        contentHtml: safeHtml,
        published: published ?? true,
        metaTitle,
        metaDescription,
      },
      create: {
        key: slug,
        slug,
        title,
        contentHtml: safeHtml,
        published: published ?? true,
        metaTitle,
        metaDescription,
      },
    });

    revalidateTag("pages");
    revalidatePath(`/${slug}`);
    notifyStorefrontChange("pages:update");
    return NextResponse.json({ success: true, page: updated, message: "Page saved successfully!" });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

