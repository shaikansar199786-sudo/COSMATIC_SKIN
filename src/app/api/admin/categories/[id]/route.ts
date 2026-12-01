import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { requireAdmin, logAdminActivity } from "@/lib/admin/guard";
import { db } from "@/lib/db";

export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  const guard = await requireAdmin(req);
  if (!guard.authorized) return guard.response;

  try {
    const category = await db.category.findUnique({
      where: { id: params.id },
      include: {
        _count: { select: { products: true } },
      },
    });

    if (!category) {
      return NextResponse.json({ error: "Category not found." }, { status: 404 });
    }

    return NextResponse.json({ category });
  } catch (error) {
    console.error("Category GET error:", error);
    return NextResponse.json({ error: "Failed to fetch category." }, { status: 500 });
  }
}

export async function PUT(
  req: Request,
  { params }: { params: { id: string } }
) {
  const guard = await requireAdmin(req);
  if (!guard.authorized) return guard.response;

  try {
    const body = await req.json();
    const { name, slug, description, image, link, badge, order, isVisible } = body;

    const cleanSlug = slug?.toLowerCase().replace(/[^a-z0-9_-]/g, "-");

    const updated = await db.category.update({
      where: { id: params.id },
      data: {
        name,
        slug: cleanSlug,
        description: description || null,
        image: image || null,
        link: link || null,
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

    await logAdminActivity({
      adminId: guard.user.id,
      action: "UPDATE_CATEGORY",
      targetType: "CATEGORY",
      targetId: params.id,
      details: { name, slug: updated.slug },
    });

    return NextResponse.json({ success: true, category: updated });
  } catch (error) {
    console.error("Category update error:", error);
    return NextResponse.json({ error: "Failed to update category." }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: { id: string } }
) {
  const guard = await requireAdmin(req);
  if (!guard.authorized) return guard.response;

  try {
    const existing = await db.category.findUnique({
      where: { id: params.id },
      include: { _count: { select: { products: true } } },
    });

    if (!existing) {
      return NextResponse.json({ error: "Category not found." }, { status: 404 });
    }

    if (existing._count.products > 0) {
      return NextResponse.json(
        {
          error: `Cannot delete "${existing.name}" because ${existing._count.products} product(s) belong to it. Reassign or remove those products first.`,
        },
        { status: 400 }
      );
    }

    await db.category.delete({
      where: { id: params.id },
    });

    try {
      revalidateTag("categories");
      revalidateTag("homepage");
      revalidatePath("/");
      revalidatePath("/products");
    } catch (e) {}

    await logAdminActivity({
      adminId: guard.user.id,
      action: "DELETE_CATEGORY",
      targetType: "CATEGORY",
      targetId: params.id,
    });

    return NextResponse.json({ success: true, message: "Category deleted." });
  } catch (error) {
    console.error("Category delete error:", error);
    return NextResponse.json({ error: "Failed to delete category." }, { status: 500 });
  }
}

