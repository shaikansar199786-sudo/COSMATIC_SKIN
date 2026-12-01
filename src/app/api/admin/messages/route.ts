import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdmin, logAdminActivity } from "@/lib/admin/guard";
import { MessageStatus } from "@/generated/client2";

export async function GET(req: Request) {
  const guard = await requireAdmin(req, { allowedRoles: ["ADMIN", "STAFF"] });
  if (!guard.authorized) return guard.response;

  try {
    const url = new URL(req.url);
    const status = url.searchParams.get("status");
    const where: any = {};
    if (status && (status === "NEW" || status === "DONE")) {
      where.status = status as MessageStatus;
    }

    const messages = await db.message.findMany({
      where,
      orderBy: [{ status: "asc" }, { createdAt: "desc" }],
      take: 100,
    });

    return NextResponse.json({ success: true, messages });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch messages" },
      { status: 500 }
    );
  }
}

const MessagePatchSchema = z.object({
  id: z.string().min(1),
  status: z.enum(["NEW", "DONE"]),
});

export async function PATCH(req: Request) {
  const guard = await requireAdmin(req, { allowedRoles: ["ADMIN", "STAFF"] });
  if (!guard.authorized) return guard.response;

  try {
    const body = await req.json();
    const parsed = MessagePatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Invalid message status payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const updated = await db.message.update({
      where: { id: parsed.data.id },
      data: { status: parsed.data.status },
    });

    await logAdminActivity({
      adminId: guard.user.id,
      action: "UPDATE_MESSAGE_STATUS",
      targetType: "MESSAGE",
      targetId: parsed.data.id,
      details: { status: parsed.data.status },
    });

    return NextResponse.json({ success: true, message: updated });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to update message" },
      { status: 500 }
    );
  }
}

