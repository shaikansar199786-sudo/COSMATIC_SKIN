import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { verifySessionToken } from "@/lib/auth/session";
import { checkRateLimit } from "@/lib/rateLimit";
import { cancelOrderWithRefund } from "@/lib/orders/cancel";

const CancelBodySchema = z.object({
  reason: z.string().trim().min(2, "Please provide a reason").max(300),
  destination: z.enum(["WALLET", "ORIGINAL"]).optional(),
});

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const token = cookies().get("ozelis_session")?.value;
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const payload = verifySessionToken(token);
    if (!payload?.userId) {
      return NextResponse.json({ error: "Invalid session" }, { status: 401 });
    }

    const rl = checkRateLimit(`cancel:${payload.userId}`, 10, 5 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        {
          error: `Too many cancellation requests. Please try again in ${rl.retryAfterSeconds}s.`,
        },
        { status: 429 }
      );
    }

    const rawBody = await req.json().catch(() => ({}));
    const parsed = CancelBodySchema.safeParse({
      reason: rawBody?.reason || "Order cancelled by customer",
      destination: rawBody?.destination,
    });

    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ||
            "Invalid cancellation request.",
        },
        { status: 400 }
      );
    }

    const result = await cancelOrderWithRefund({
      orderIdOrNumber: params.id,
      actorType: "CUSTOMER",
      actorId: payload.userId,
      actorLabel: "CUSTOMER",
      userId: payload.userId,
      reason: parsed.data.reason,
      destination: parsed.data.destination,
    });

    if (!result.ok) {
      return NextResponse.json(
        { error: result.error },
        { status: result.statusCode }
      );
    }

    try {
      revalidatePath("/account");
      revalidatePath("/account/orders");
      revalidatePath(`/account/orders/${result.orderId || params.id}`);
      revalidatePath("/account/wallet");
    } catch {}

    return NextResponse.json({
      success: true,
      message: result.message,
      refund: result.refund,
    });
  } catch (error: any) {
    if (error?.message === "ORDER_ALREADY_CANCELLED") {
      return NextResponse.json(
        { success: true, message: "Order is already cancelled." },
        { status: 200 }
      );
    }
    console.error("Customer order cancellation error:", error);
    return NextResponse.json(
      { error: "Failed to cancel order. Please try again." },
      { status: 500 }
    );
  }
}
