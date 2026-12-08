import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { PaymentStatus } from "@/generated/client2";
import { requireAdmin, logAdminActivity } from "@/lib/admin/guard";
import { RazorpayPaymentProvider } from "@/lib/providers/payment/razorpay";
import { rupeesToPaise } from "@/lib/payments/currency";
import { creditWalletInTx } from "@/lib/wallet/ledger";
import { createUserNotification } from "@/lib/notifications/inApp";

const RefundActionSchema = z.object({
  refundId: z.string().min(1),
  action: z.enum(["RETRY_REFUND", "CONVERT_TO_WALLET"]),
});

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  // ADMIN only (STAFF cannot retry or convert refunds)
  const guard = await requireAdmin(req, { allowedRoles: ["ADMIN"] });
  if (!guard.authorized) return guard.response;

  try {
    const body = await req.json();
    const parsed = RefundActionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid refund action payload." },
        { status: 400 }
      );
    }

    const { refundId, action } = parsed.data;

    const refund = await db.refund.findFirst({
      where: { id: refundId, orderId: params.id },
      include: {
        payment: true,
        order: {
          include: {
            refunds: true,
            user: { select: { id: true, email: true } },
          },
        },
      },
    });

    if (!refund) {
      return NextResponse.json({ error: "Refund record not found." }, { status: 404 });
    }

    if (refund.status !== "FAILED") {
      return NextResponse.json(
        { error: "Only FAILED refunds can be retried or converted." },
        { status: 400 }
      );
    }

    const otherActiveRefund = refund.order.refunds.find(
      (r) => r.id !== refund.id && (r.status === "PENDING" || r.status === "PROCESSED")
    );
    if (otherActiveRefund) {
      return NextResponse.json(
        { error: "Another active or completed refund already exists for this order." },
        { status: 409 }
      );
    }

    const actorLabel = guard.user.name || guard.user.email || "ADMIN";

    if (action === "CONVERT_TO_WALLET") {
      await db.$transaction(async (tx) => {
        await tx.refund.update({
          where: { id: refund.id },
          data: {
            destination: "WALLET",
            status: "PROCESSED",
            activeOrderId: refund.orderId,
            speedRequested: "instant",
            speedProcessed: "instant",
            failureReason: null,
            processedAt: new Date(),
          },
        });

        await creditWalletInTx(tx, {
          userId: refund.order.userId,
          amount: refund.amount,
          reason: "REFUND",
          orderId: refund.orderId,
          refundId: refund.id,
          note: `Converted failed refund to wallet credit for order #${refund.order.orderNumber}`,
          createdBy: actorLabel,
        });

        await tx.payment.update({
          where: { id: refund.paymentId },
          data: { status: PaymentStatus.REFUNDED },
        });

        await tx.order.update({
          where: { id: refund.orderId },
          data: { refundStatus: "PROCESSED" },
        });

        await tx.orderTimeline.create({
          data: {
            orderId: refund.orderId,
            status: refund.order.status,
            note: `Failed original refund of ₹${refund.amount} converted to wallet credit by ${actorLabel}.`,
            by: actorLabel,
          },
        });
      });

      await logAdminActivity({
        adminId: guard.user.id,
        action: "CONVERT_REFUND_TO_WALLET",
        targetType: "REFUND",
        targetId: refund.id,
        details: { orderId: refund.orderId, amount: refund.amount },
      });

      await createUserNotification({
        userId: refund.order.userId,
        title: `Refund added to wallet for #${refund.order.orderNumber}`,
        body: `₹${refund.amount} has been credited to your OZELIS Wallet.`,
        link: `/account/wallet`,
        email: refund.order.user?.email,
      }).catch(() => {});

      return NextResponse.json({
        success: true,
        message: `₹${refund.amount} credited to customer's wallet.`,
      });
    }

    // RETRY_REFUND (ORIGINAL)
    const payId =
      refund.payment.razorpayPaymentId || refund.payment.gatewayPaymentId;
    if (!payId || payId.startsWith("pay_mock_") || refund.payment.gateway === "MOCK") {
      return NextResponse.json(
        { error: "Cannot retry Razorpay refund on a mock/missing payment ID." },
        { status: 400 }
      );
    }

    // Atomically lock FAILED -> PENDING inside a transaction so concurrent retries cannot double-refund
    const locked = await db.$transaction(async (tx) => {
      const claim = await tx.refund.updateMany({
        where: { id: refund.id, status: "FAILED" },
        data: {
          status: "PENDING",
          activeOrderId: refund.orderId,
          failureReason: null,
        },
      });
      if (claim.count === 0) return false;
      await tx.order.update({
        where: { id: refund.orderId },
        data: { refundStatus: "PENDING" },
      });
      return true;
    });

    if (!locked) {
      return NextResponse.json(
        { error: "Refund retry is already in progress or completed." },
        { status: 409 }
      );
    }

    try {
      const razorpay = new RazorpayPaymentProvider();
      const rzpPay = await razorpay.getPayment(payId);
      const amountPaise = rupeesToPaise(refund.amount);

      if (rzpPay.status !== "captured" && !rzpPay.captured) {
        throw new Error(`Payment status is '${rzpPay.status}', not captured.`);
      }
      if (amountPaise > rzpPay.amount) {
        throw new Error("Refund amount exceeds captured payment amount.");
      }

      const speed = refund.speedRequested === "optimum" ? "optimum" : "normal";
      const rzpRefund = await razorpay.createRefund({
        paymentId: payId,
        amountPaise,
        speed,
        receipt: refund.order.orderNumber,
        notes: { orderId: refund.orderId, retryBy: actorLabel },
      });

      const finalStatus =
        rzpRefund.status === "processed" ? "PROCESSED" : "PENDING";

      await db.$transaction(async (tx) => {
        await tx.refund.update({
          where: { id: refund.id },
          data: {
            razorpayRefundId: rzpRefund.id,
            speedProcessed: rzpRefund.speed_processed || speed,
            status: finalStatus,
            ...(finalStatus === "PROCESSED" ? { processedAt: new Date() } : {}),
          },
        });
        await tx.order.update({
          where: { id: refund.orderId },
          data: { refundStatus: finalStatus },
        });
        if (finalStatus === "PROCESSED") {
          await tx.payment.update({
            where: { id: refund.paymentId },
            data: { status: PaymentStatus.REFUNDED },
          });
        }
      });

      await logAdminActivity({
        adminId: guard.user.id,
        action: "RETRY_RAZORPAY_REFUND",
        targetType: "REFUND",
        targetId: refund.id,
        details: {
          orderId: refund.orderId,
          razorpayRefundId: rzpRefund.id,
          status: finalStatus,
        },
      });

      await createUserNotification({
        userId: refund.order.userId,
        title: `Refund ${finalStatus === "PROCESSED" ? "completed" : "started"} for #${refund.order.orderNumber}`,
        body: `Your ₹${refund.amount} refund has been ${finalStatus === "PROCESSED" ? "processed" : "restarted"}.`,
        link: `/account/orders/${refund.orderId}`,
        email: refund.order.user?.email,
      }).catch(() => {});

      return NextResponse.json({
        success: true,
        message: `Refund ${finalStatus === "PROCESSED" ? "processed" : "restarted"} (${rzpRefund.id}).`,
      });
    } catch (retryErr: any) {
      const failureReason = retryErr?.message || "Razorpay refund retry failed.";
      await db.$transaction(async (tx) => {
        await tx.refund.update({
          where: { id: refund.id },
          data: {
            status: "FAILED",
            activeOrderId: null,
            failureReason,
          },
        });
        await tx.order.update({
          where: { id: refund.orderId },
          data: { refundStatus: "FAILED" },
        });
      });

      return NextResponse.json({ error: failureReason }, { status: 502 });
    }
  } catch (error) {
    console.error("[Admin Refund Action] Error:", error);
    return NextResponse.json(
      { error: "Failed to process refund action." },
      { status: 500 }
    );
  }
}

