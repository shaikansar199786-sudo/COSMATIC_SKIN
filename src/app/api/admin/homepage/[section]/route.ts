import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin/guard";

export async function GET(
  req: Request,
  { params }: { params: { section: string } }
) {
  const guard = await requireAdmin(req);
  if (!guard.authorized) return guard.response;

  try {
    const section = await db.homepageSection.findUnique({
      where: { key: params.section },
    });
    if (!section) {
      return NextResponse.json({ success: false, error: "Section not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, section });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(
  req: Request,
  { params }: { params: { section: string } }
) {
  const guard = await requireAdmin(req);
  if (!guard.authorized) return guard.response;

  try {
    const body = await req.json();
    const { contentJson, draftJson, publishNow } = body;

    const dataToUpdate: any = {};
    if (publishNow) {
      dataToUpdate.contentJson = contentJson || draftJson;
    } else {
      dataToUpdate.draftJson = draftJson || contentJson;
    }

    const updated = await db.homepageSection.update({
      where: { key: params.section },
      data: dataToUpdate,
    });

    if (publishNow) {
      revalidateTag("homepage");
      revalidatePath("/", "layout");
    }

    return NextResponse.json({
      success: true,
      section: updated,
      message: publishNow ? "Published live successfully!" : "Draft saved successfully!",
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
