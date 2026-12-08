import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { requireAdmin, logAdminActivity } from "@/lib/admin/guard";
import { db } from "@/lib/db";
import { notifyStorefrontChange } from "@/lib/liveSync";

export async function GET(req: Request) {
  const guard = await requireAdmin(req);
  if (!guard.authorized) return guard.response;

  try {
    const categories = await db.category.findMany({
      include: {
        _count: { select: { products: true } },
      },
      orderBy: { order: "asc" },
    });

    return NextResponse.json({ categories });
  } catch (error) {
    console.error("Admin categories GET error:", error);
    return NextResponse.json({ error: "Failed to fetch categories." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const guard = await requireAdmin(req);
  if (!guard.authorized) return guard.response;

  try {
    const body = await req.json();
    const { name, slug, description, image, link, badge, order, isVisible = true } = body;

    if (!name || !slug) {
      return NextResponse.json({ error: "Category name and slug are required." }, { status: 400 });
    }

    const cleanSlug = slug.toLowerCase().replace(/[^a-z0-9_-]/g, "-");

    const category = await db.category.create({
      data: {
        name,
        slug: cleanSlug,
        description: description || null,
        image: image || null,
        link: link || `/products`,
        badge: badge || null,
        order: Number(order) || 0,
        isVisible: Boolean(isVisible),
      },
    });

    try {
      revalidateTag("categories");
      revalidateTag("homepage");
      revalidatePath("/");
      revalidatePath("/products");
    } catch (e) {}
    notifyStorefrontChange("category:create");

    await logAdminActivity({
      adminId: guard.user.id,
      action: "CREATE_CATEGORY",
      targetType: "CATEGORY",
      targetId: category.id,
      details: { name, slug: category.slug },
    });

    return NextResponse.json({ success: true, category });
  } catch (error: any) {
    console.error("Create category error:", error);
    if (error.code === "P2002") {
      return NextResponse.json({ error: "A category with this slug already exists." }, { status: 400 });
    }
    return NextResponse.json({ error: "Failed to create category." }, { status: 500 });
  }
}

// Reorder categories or toggle show/hide
export async function PATCH(req: Request) {
  const guard = await requireAdmin(req);
  if (!guard.authorized) return guard.response;

  try {
    const body = await req.json();
    const { action, categoryId, isVisible, orderedIds } = body;

    if (action === "REORDER" && Array.isArray(orderedIds)) {
      await db.$transaction(
        orderedIds.map((id: string, index: number) =>
          db.category.update({
            where: { id },
            data: { order: index + 1 },
          })
        )
      );

      try {
        revalidateTag("categories");
        revalidateTag("homepage");
        revalidatePath("/");
      } catch (e) {}
      notifyStorefrontChange("category:reorder");

      return NextResponse.json({ success: true, message: "Order updated." });
    }

    if (action === "TOGGLE_VISIBILITY" && categoryId) {
      const updated = await db.category.update({
        where: { id: categoryId },
        data: { isVisible: Boolean(isVisible) },
      });

      try {
        revalidateTag("categories");
        revalidateTag("homepage");
        revalidatePath("/");
      } catch (e) {}
      notifyStorefrontChange("category:visibility");

      return NextResponse.json({ success: true, category: updated });
    }

    return NextResponse.json({ error: "Invalid action." }, { status: 400 });
  } catch (error) {
    console.error("Category patch error:", error);
    return NextResponse.json({ error: "Failed to update category order." }, { status: 500 });
  }
}

