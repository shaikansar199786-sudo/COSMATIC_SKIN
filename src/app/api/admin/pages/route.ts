import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin/guard";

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

    const updated = await db.page.upsert({
      where: { slug },
      update: {
        title,
        contentHtml,
        published: published ?? true,
        metaTitle,
        metaDescription,
      },
      create: {
        key: slug,
        slug,
        title,
        contentHtml,
        published: published ?? true,
        metaTitle,
        metaDescription,
      },
    });

    revalidateTag("pages");
    revalidatePath(`/${slug}`);
    return NextResponse.json({ success: true, page: updated, message: "Page saved successfully!" });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

