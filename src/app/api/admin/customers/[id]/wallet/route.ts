import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdmin, logAdminActivity } from "@/lib/admin/guard";
import { creditWalletInTx, debitWalletInTx } from "@/lib/wallet/ledger";
import { createUserNotification } from "@/lib/notifications/inApp";

const WalletAdjustSchema = z.object({
  type: z.enum(["CREDIT", "DEBIT"]),
  amount: z.number().positive("Amount must be greater than 0").max(100000),
  reason: z.string().trim().min(3, "Reason is required").max(300),
});

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  // ADMIN only (STAFF cannot adjust wallet credit)
  const guard = await requireAdmin(req, { allowedRoles: ["ADMIN"] });
  if (!guard.authorized) return guard.response;

  try {
    const body = await req.json();
    const parsed = WalletAdjustSchema.safeParse({
      ...body,
      amount: Number(body?.amount),
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid wallet adjustment." },
        { status: 400 }
      );
    }

    const { type, amount, reason } = parsed.data;
    const customer = await db.user.findUnique({
      where: { id: params.id },
      select: { id: true, email: true, name: true },
    });

    if (!customer) {
      return NextResponse.json({ error: "Customer not found." }, { status: 404 });
    }

    const actorLabel = guard.user.name || guard.user.email || "ADMIN";

    const result = await db.$transaction(async (tx) => {
      if (type === "CREDIT") {
        return creditWalletInTx(tx, {
          userId: customer.id,
          amount,
          reason: "ADMIN_ADJUSTMENT",
          note: reason,
          createdBy: actorLabel,
        });
      }
      return debitWalletInTx(tx, {
        userId: customer.id,
        amount,
        reason: "ADMIN_ADJUSTMENT",
        note: reason,
        createdBy: actorLabel,
      });
    });

    await logAdminActivity({
      adminId: guard.user.id,
      action: type === "CREDIT" ? "WALLET_ADMIN_CREDIT" : "WALLET_ADMIN_DEBIT",
      targetType: "USER",
      targetId: customer.id,
      details: { type, amount, reason, balanceAfter: result.balanceAfter },
    });

    await createUserNotification({
      userId: customer.id,
      title:
        type === "CREDIT"
          ? `₹${amount} added to your OZELIS Wallet`
          : `₹${amount} adjusted from your OZELIS Wallet`,
      body: `${reason}. New balance: ₹${result.balanceAfter}.`,
      link: `/account/wallet`,
      email: customer.email,
    }).catch(() => {});

    return NextResponse.json({
      success: true,
      balanceAfter: result.balanceAfter,
      transaction: result.entry,
    });
  } catch (error: any) {
    if (error?.message === "Insufficient wallet balance.") {
      return NextResponse.json(
        { error: "Cannot debit more than customer's current wallet balance." },
        { status: 400 }
      );
    }
    console.error("[Admin Wallet Adjust] Error:", error);
    return NextResponse.json(
      { error: "Failed to update customer wallet." },
      { status: 500 }
    );
  }
}

