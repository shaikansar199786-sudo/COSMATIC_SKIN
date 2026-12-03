"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  MapPin,
  CreditCard,
  Printer,
  RotateCcw,
  XCircle,
  Clock,
  Check,
  AlertCircle,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { cn, formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";

interface OrderDetailViewProps {
  orderId: string;
}

const STATUS_META: Record<
  string,
  { label: string; badgeBg: string; dotColor: string }
> = {
  PLACED: {
    label: "Processing",
    badgeBg: "bg-[#FBF5EA] text-[#9A6B26]",
    dotColor: "bg-[#C9963B]",
  },
  CONFIRMED: {
    label: "Processing",
    badgeBg: "bg-[#FBF5EA] text-[#9A6B26]",
    dotColor: "bg-[#C9963B]",
  },
  PACKED: {
    label: "Processing",
    badgeBg: "bg-[#FBF5EA] text-[#9A6B26]",
    dotColor: "bg-[#C9963B]",
  },
  SHIPPED: {
    label: "Shipped",
    badgeBg: "bg-[#EEF4FA] text-[#2F6396]",
    dotColor: "bg-[#4A89C7]",
  },
  OUT_FOR_DELIVERY: {
    label: "Out for Delivery",
    badgeBg: "bg-[#F2EFFA] text-[#5F46A8]",
    dotColor: "bg-[#7C5FD4]",
  },
  DELIVERED: {
    label: "Delivered",
    badgeBg: "bg-[#EDF6F0] text-[#246A3E]",
    dotColor: "bg-[#2E854E]",
  },
  CANCELLED: {
    label: "Cancelled",
    badgeBg: "bg-[#FCEEEF] text-[#B43C4A]",
    dotColor: "bg-[#D14B5A]",
  },
  RETURNED: {
    label: "Returned",
    badgeBg: "bg-gray-100 text-gray-700",
    dotColor: "bg-gray-500",
  },
  RTO: {
    label: "Returned",
    badgeBg: "bg-gray-100 text-gray-700",
    dotColor: "bg-gray-500",
  },
};

export function OrderDetailView({ orderId }: OrderDetailViewProps) {
  const { user } = useAuth();
  const { addItem, openCart } = useCart();
  const { success, error: toastError } = useToast();

  const [order, setOrder] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  // Cancel modal state
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelStep, setCancelStep] = useState<1 | 2 | 3>(1);
  const [cancelReason, setCancelReason] = useState("Changed my mind");
  const [refundDestination, setRefundDestination] = useState<"WALLET" | "ORIGINAL">("WALLET");
  const [cancelling, setCancelling] = useState(false);

  const openCancelModal = () => {
    setCancelStep(1);
    setCancelReason("Changed my mind");
    setRefundDestination("WALLET");
    setShowCancelModal(true);
  };

  const fetchOrderDetail = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/orders/${orderId}`, {
        cache: "no-store",
      });

      if (res.status === 404) {
        setNotFound(true);
        return;
      }

      if (res.ok) {
        const data = await res.json();
        setOrder(data.order);
      } else {
        setNotFound(true);
      }
    } catch (err) {
      console.error("Order detail fetch error:", err);
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && orderId) {
      fetchOrderDetail();
    }
  }, [user, orderId]);

  const handleReorder = () => {
    if (!order?.items || order.items.length === 0) return;
    for (const item of order.items) {
      const product = item.variant?.product;
      addItem({
        id: item.variantId || `${product?.id}-${item.id}`,
        productId: product?.id || item.variant?.productId || "prod",
        name: product?.name || "OZELIS Formulation",
        slug: product?.slug || "product",
        price: item.price,
        mrp: item.mrp,
        image: product?.images?.[0]?.url || "/images/products/ozelis-face-wash.webp",
        size: item.variant?.size || "Standard",
        quantity: item.quantity,
      });
    }
    success(`Items from #${order.orderNumber} added to bag!`);
    openCart();
  };

  const handleCancelOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setCancelling(true);
      const isPrepaidOrder = order.paymentMode === "PREPAID";
      const res = await fetch(`/api/orders/${order.id}/cancel`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reason: cancelReason.trim(),
          ...(isPrepaidOrder ? { destination: refundDestination } : {}),
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        success(data.message || "Order cancelled successfully.");
        setShowCancelModal(false);
        fetchOrderDetail();
      } else {
        toastError(data.error || "Failed to cancel order.");
      }
    } catch {
      toastError("Error cancelling order.");
    } finally {
      setCancelling(false);
    }
  };

  const handlePrintInvoice = () => {
    window.print();
  };

  if (loading) {
    return (
      <div
        className="py-20 flex flex-col items-center justify-center text-center bg-white"
        style={{ fontFamily: "var(--font-inter), sans-serif" }}
      >
        <div className="h-8 w-8 border-2 border-[#111111] border-t-transparent rounded-full animate-spin mb-3" />
        <p className="text-xs font-medium text-[#6B7280]">Loading order details...</p>
      </div>
    );
  }

  if (notFound || !order) {
    return (
      <div
        className="rounded-xl border border-[#E5E7EB] bg-white p-12 text-center space-y-4 max-w-lg mx-auto"
        style={{ fontFamily: "var(--font-inter), sans-serif" }}
      >
        <div className="mx-auto h-14 w-14 rounded-full bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600">
          <AlertCircle className="h-7 w-7" />
        </div>
        <div className="space-y-1.5">
          <h2 className="text-lg font-semibold text-[#111111]">Order Not Found</h2>
          <p className="text-xs text-[#6B7280]">
            The requested order could not be found, or you do not have permission to view it.
          </p>
        </div>
        <Link href="/account/orders" className="inline-block pt-2">
          <Button variant="outline" className="text-xs font-medium rounded-md border-[#D1D5DB]">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to My Orders
          </Button>
        </Link>
      </div>
    );
  }

  const awb = order.shipment?.awb || order.awb;
  const courier = order.shipment?.courier || order.courier || "OZELIS Express";
  const isCancellable =
    ["PLACED", "CONFIRMED", "PACKED"].includes(order.status) && !awb;
  const isShippedBlocked =
    ["SHIPPED", "OUT_FOR_DELIVERY"].includes(order.status) ||
    (Boolean(awb) &&
      !["DELIVERED", "CANCELLED", "RETURNED", "RTO"].includes(order.status));
  const isPrepaid = order.paymentMode === "PREPAID";
  const onlinePaidAmount =
    (order.payments || [])
      .filter(
        (p: any) =>
          p.method !== "WALLET" &&
          p.gateway !== "WALLET" &&
          p.gateway !== "COD" &&
          p.status === "COMPLETED"
      )
      .reduce((sum: number, p: any) => sum + Number(p.amount || 0), 0) ||
    order.total;
  const hasWalletPay = (order.payments || []).some(
    (p: any) => p.method === "WALLET" || p.gateway === "WALLET"
  );
  const hasOnlinePay = (order.payments || []).some(
    (p: any) =>
      p.method !== "WALLET" && p.gateway !== "WALLET" && p.gateway !== "COD"
  );
  const paymentMethodLabel =
    order.paymentMode === "COD"
      ? "Cash on Delivery"
      : hasWalletPay && hasOnlinePay
      ? "Part wallet and part online"
      : hasWalletPay
      ? "Paid by wallet"
      : "Paid online";

  const latestRefund = order.refunds?.[0] || null;

  const TIMELINE_STAGES: Array<{
    key: string;
    label: string;
    desc: string;
    matchStatuses: string[];
  }> = [
    {
      key: "PLACED",
      label: "Order Placed",
      desc: "We have received your order.",
      matchStatuses: ["PLACED"],
    },
    {
      key: "CONFIRMED",
      label: "Confirmed",
      desc: "Order verified & queued for packing.",
      matchStatuses: ["CONFIRMED"],
    },
    {
      key: "PACKED",
      label: "Packed",
      desc: "Quality-checked & sealed for dispatch.",
      matchStatuses: ["PACKED"],
    },
    {
      key: "SHIPPED",
      label: "Shipped",
      desc: awb ? `Handed over to ${courier} (AWB: ${awb}).` : "Handed over to courier partner.",
      matchStatuses: ["SHIPPED"],
    },
    {
      key: "OUT_FOR_DELIVERY",
      label: "Out for Delivery",
      desc: "Courier is on the way to your address.",
      matchStatuses: ["OUT_FOR_DELIVERY"],
    },
    {
      key: "DELIVERED",
      label: "Delivered",
      desc: "Package delivered to your doorstep.",
      matchStatuses: ["DELIVERED"],
    },
  ];

  const activeStageIndex = TIMELINE_STAGES.findIndex((s) =>
    s.matchStatuses.includes(order.status)
  );
  const isTerminated = ["CANCELLED", "RETURNED", "RTO"].includes(order.status);

  const currentLocationText =
    order.status === "PLACED"
      ? "Order received — awaiting confirmation & packing."
      : order.status === "CONFIRMED"
        ? "Order confirmed — preparing at OZELIS fulfillment center."
        : order.status === "PACKED"
          ? "Packed & ready for courier pickup."
          : order.status === "SHIPPED"
            ? `In transit with ${courier}${awb ? ` (AWB: ${awb})` : ""}.`
            : order.status === "OUT_FOR_DELIVERY"
              ? `Out for delivery today with ${courier}.`
              : order.status === "DELIVERED"
                ? "Delivered to your delivery address."
                : order.status === "CANCELLED"
                  ? "This order has been cancelled."
                  : "Order returned / RTO.";

  // Map timeline DB events by status so each stage shows its exact timestamp & note
  const timelineByStatus = new Map<string, any>();
  if (Array.isArray(order.timeline)) {
    for (const ev of order.timeline) {
      timelineByStatus.set(ev.status, ev);
    }
  }

  const meta = STATUS_META[order.status] || {
    label: order.status,
    badgeBg: "bg-gray-100 text-gray-800",
    dotColor: "bg-gray-500",
  };

  return (
    <div
      className="bg-white text-[#111111] space-y-6"
      style={{ fontFamily: "var(--font-inter), sans-serif" }}
    >
      {/* Back link + Header */}
      <div className="space-y-4 border-b border-[#EAEAEA] pb-5">
        <Link
          href="/account/orders"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6B7280] hover:text-[#111111] transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to My Orders</span>
        </Link>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h1
                className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#111111]"
                style={{ fontFamily: "var(--font-inter), sans-serif" }}
              >
                Order #{order.orderNumber}
              </h1>
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium",
                  meta.badgeBg
                )}
              >
                <span className={cn("h-1.5 w-1.5 rounded-full", meta.dotColor)} />
                {meta.label}
              </span>
            </div>
            <p className="text-xs text-[#6B7280] mt-1">
              Placed on{" "}
              {new Date(order.createdAt).toLocaleDateString("en-IN", {
                weekday: "short",
                day: "numeric",
                month: "short",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={handlePrintInvoice}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-md border border-[#D1D5DB] bg-white text-xs font-medium text-[#111111] hover:bg-gray-50 transition-colors"
            >
              <Printer className="h-3.5 w-3.5 text-[#6B7280]" />
              <span>Download Invoice</span>
            </button>
            <button
              type="button"
              onClick={handleReorder}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-md border border-[#D1D5DB] bg-white text-xs font-medium text-[#111111] hover:bg-gray-50 transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5 text-[#6B7280]" />
              <span>Reorder</span>
            </button>
            {isCancellable && (
              <button
                type="button"
                onClick={openCancelModal}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-md border border-rose-200 bg-rose-50 text-xs font-medium text-rose-700 hover:bg-rose-100 transition-colors"
              >
                <XCircle className="h-3.5 w-3.5" />
                <span>Cancel Order</span>
              </button>
            )}
          </div>
        </div>

        {isShippedBlocked && (
          <div className="rounded-xl border border-[#EAE0D5] bg-[#F7F5F3] px-4 py-3 text-xs text-[#374151]">
            This order has already shipped. You can request a return after delivery.
          </div>
        )}

        {order.status === "CANCELLED" && latestRefund && (
          <div
            className={cn(
              "rounded-xl border px-4 py-3.5 text-xs space-y-1",
              latestRefund.status === "FAILED"
                ? "border-rose-200 bg-rose-50 text-rose-900"
                : latestRefund.status === "PROCESSED"
                ? "border-emerald-200 bg-emerald-50 text-emerald-950"
                : "border-[#EAE0D5] bg-[#F7F5F3] text-[#111111]"
            )}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-semibold text-sm">
                {latestRefund.destination === "WALLET"
                  ? `Added ${formatPrice(latestRefund.amount)} to your wallet`
                  : `Refund of ${formatPrice(latestRefund.amount)} ${
                      latestRefund.status === "PROCESSED"
                        ? "completed"
                        : latestRefund.status === "FAILED"
                        ? "failed"
                        : "started"
                    }`}
              </p>
              <span className="rounded-full bg-white/80 px-2.5 py-0.5 text-[11px] font-semibold border border-black/10">
                {latestRefund.status === "PROCESSED"
                  ? "Completed"
                  : latestRefund.status === "FAILED"
                  ? "Failed — contact support"
                  : "Started"}
              </span>
            </div>
            <p className="text-[11px] opacity-80">
              {latestRefund.destination === "WALLET"
                ? "Store wallet (instant)"
                : "Original payment method (5 to 7 business days)"}{" "}
              ·{" "}
              {new Date(
                latestRefund.processedAt || latestRefund.createdAt
              ).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                year: "numeric",
              })}
            </p>
          </div>
        )}
      </div>

      {/* Main Grid: Items + Status Timeline Left | Delivery Address + Order Summary Right */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* LEFT COLUMN: Items & Status Timeline */}
        <div className="lg:col-span-2 space-y-5">
          {/* Items Card */}
          <div className="rounded-xl border border-[#E5E7EB] bg-white p-5 sm:p-6 space-y-4">
            <h2
              className="text-sm font-semibold text-[#111111] border-b border-[#F3F4F6] pb-3"
              style={{ fontFamily: "var(--font-inter), sans-serif" }}
            >
              Items Ordered ({order.items?.length || 0})
            </h2>
            <div className="divide-y divide-[#F3F4F6]">
              {order.items?.map((item: any) => {
                const product = item.variant?.product;
                const img =
                  product?.images?.[0]?.url ||
                  "/images/products/ozelis-face-wash.webp";
                const lineTotal = item.price * item.quantity;

                return (
                  <div key={item.id} className="py-4 first:pt-0 last:pb-0 flex items-center gap-4">
                    <div className="h-20 w-20 rounded-lg bg-[#F7F7F7] border border-[#EFEFEF] relative overflow-hidden shrink-0">
                      <Image
                        src={img}
                        alt={product?.name || "Product"}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0 space-y-1">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-[#6B7280]">
                        {product?.brand || "OZELIS"}
                      </p>
                      <Link
                        href={`/products/${product?.slug || ""}`}
                        className="text-sm font-medium text-[#111111] hover:underline truncate block"
                      >
                        {product?.name || "OZELIS Formulation"}
                      </Link>
                      <p className="text-xs text-[#6B7280]">
                        {item.variant?.size || "Standard"} · Qty: {item.quantity}
                      </p>
                      <p className="text-xs text-[#6B7280] tabular-nums">
                        {formatPrice(item.price)} each
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-semibold text-sm text-[#111111] tabular-nums">
                        {formatPrice(lineTotal)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Status Timeline (in Left Column) */}
          <div className="rounded-xl border border-[#E5E7EB] bg-white p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#F3F4F6] pb-3">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-[#6B7280]" />
                <h2
                  className="text-sm font-semibold text-[#111111]"
                  style={{ fontFamily: "var(--font-inter), sans-serif" }}
                >
                  Status Timeline
                </h2>
              </div>
              <span className="text-[11px] font-medium text-[#6B7280]">
                {isTerminated ? meta.label : `Step ${Math.max(1, activeStageIndex + 1)} of ${TIMELINE_STAGES.length}`}
              </span>
            </div>

            {/* Current Location Summary */}
            <div className="rounded-lg bg-[#F9FAFB] border border-[#F0F1F3] px-3.5 py-2.5 text-xs">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#6B7280]">
                CURRENT STATUS
              </p>
              <p className="font-medium text-[#111111] mt-0.5 leading-snug">
                {currentLocationText}
              </p>
            </div>

            {/* Step-by-Step Vertical Timeline */}
            {!isTerminated ? (
              <div className="relative pl-6 space-y-4 pt-1">
                {TIMELINE_STAGES.map((stage, idx) => {
                  const isCompleted = idx < activeStageIndex;
                  const isCurrent = idx === activeStageIndex;
                  const isLast = idx === TIMELINE_STAGES.length - 1;
                  const dbEvent =
                    timelineByStatus.get(stage.key) ||
                    (stage.key === "PLACED"
                      ? { at: order.createdAt, note: stage.desc }
                      : null);

                  return (
                    <div key={stage.key} className="relative text-xs">
                      {!isLast && (
                        <span
                          aria-hidden="true"
                          className={cn(
                            "absolute -left-[17px] top-4 bottom-[-18px] w-[1.5px]",
                            isCompleted ? "bg-[#246A3E]" : "bg-[#E5E7EB]"
                          )}
                        />
                      )}

                      <span
                        className={cn(
                          "absolute -left-6 top-0.5 flex h-4 w-4 items-center justify-center rounded-full border",
                          isCompleted
                            ? "bg-[#246A3E] border-[#246A3E] text-white"
                            : isCurrent
                              ? "bg-[#111111] border-[#111111] ring-4 ring-gray-100"
                              : "bg-white border-[#D1D5DB]"
                        )}
                      >
                        {isCompleted ? (
                          <Check className="h-2.5 w-2.5 stroke-[3]" />
                        ) : isCurrent ? (
                          <span className="h-1.5 w-1.5 rounded-full bg-white" />
                        ) : null}
                      </span>

                      <div className="space-y-0.5">
                        <div className="flex items-center justify-between gap-2">
                          <p
                            className={cn(
                              "font-semibold text-xs",
                              isCompleted || isCurrent ? "text-[#111111]" : "text-[#9CA3AF]"
                            )}
                          >
                            {stage.label}
                          </p>
                          {isCurrent && (
                            <span className="rounded bg-[#111111] text-white px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider">
                              Now
                            </span>
                          )}
                        </div>
                        <p
                          className={cn(
                            "text-[11px] leading-snug",
                            isCompleted || isCurrent ? "text-[#6B7280]" : "text-[#D1D5DB]"
                          )}
                        >
                          {dbEvent?.note || stage.desc}
                        </p>
                        {dbEvent?.at && (isCompleted || isCurrent) && (
                          <p className="text-[10px] text-[#9CA3AF] pt-0.5">
                            {new Date(dbEvent.at).toLocaleString("en-IN", {
                              day: "numeric",
                              month: "short",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="relative pl-5 space-y-4 before:absolute before:left-[7px] before:top-2 before:bottom-2 before:w-[1.5px] before:bg-[#E5E7EB]">
                {(order.timeline && order.timeline.length > 0
                  ? order.timeline
                  : [{ status: order.status, note: currentLocationText, at: order.updatedAt || order.createdAt }]
                ).map((step: any, idx: number, arr: any[]) => {
                  const isLatest = idx === arr.length - 1;
                  return (
                    <div key={step.id || idx} className="relative text-xs">
                      <div
                        className={cn(
                          "absolute -left-5 top-1 h-3.5 w-3.5 rounded-full border-2",
                          isLatest
                            ? "bg-rose-600 border-rose-600"
                            : "bg-white border-[#D1D5DB]"
                        )}
                      />
                      <p className="font-semibold text-[#111111] uppercase tracking-wide text-[11px]">
                        {step.status}
                      </p>
                      {step.note && (
                        <p className="text-[#6B7280] text-[11px] mt-0.5">{step.note}</p>
                      )}
                      <p className="text-[10px] text-[#9CA3AF] mt-0.5">
                        {new Date(step.at).toLocaleString("en-IN", {
                          day: "numeric",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: Delivery Address & Order Summary */}
        <div className="space-y-5">
          {/* Delivery Address Card (in Right Column) */}
          {order.address && (
            <div className="rounded-xl border border-[#E5E7EB] bg-white p-5 sm:p-6 space-y-3">
              <div className="flex items-center gap-2 border-b border-[#F3F4F6] pb-3">
                <MapPin className="h-4 w-4 text-[#6B7280]" />
                <h2
                  className="text-sm font-semibold text-[#111111]"
                  style={{ fontFamily: "var(--font-inter), sans-serif" }}
                >
                  Delivery Address
                </h2>
              </div>
              <div className="text-xs space-y-1">
                <p className="font-semibold text-sm text-[#111111]">
                  {order.address.fullName}
                </p>
                <p className="text-[#6B7280] leading-relaxed">{order.address.street}</p>
                <p className="text-[#6B7280]">
                  {order.address.city}, {order.address.state} – {order.address.postalCode}
                </p>
                <p className="text-[#6B7280] tabular-nums pt-0.5">
                  +91 {order.address.phone.replace("+91", "").trim()}
                </p>
              </div>
            </div>
          )}

          {/* Price Breakup Card */}
          <div className="rounded-xl border border-[#E5E7EB] bg-white p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#F3F4F6] pb-3">
              <div className="flex items-center gap-2">
                <CreditCard className="h-4 w-4 text-[#6B7280]" />
                <h2
                  className="text-sm font-semibold text-[#111111]"
                  style={{ fontFamily: "var(--font-inter), sans-serif" }}
                >
                  Order Summary
                </h2>
              </div>
              <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-[#F3F4F6] text-[#374151]">
                {order.paymentMode}
              </span>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between text-[#6B7280]">
                <span>Subtotal</span>
                <span className="text-[#111111] font-medium tabular-nums">
                  {formatPrice(order.subtotal)}
                </span>
              </div>

              {order.discount > 0 && (
                <div className="flex justify-between text-[#246A3E]">
                  <span>Discounts Applied</span>
                  <span className="font-medium tabular-nums">
                    -{formatPrice(order.discount)}
                  </span>
                </div>
              )}

              <div className="flex justify-between text-[#6B7280]">
                <span>Shipping</span>
                <span className="text-[#111111] font-medium">
                  {order.total >= 499 ? "Free" : formatPrice(49)}
                </span>
              </div>

              {order.paymentMode === "COD" && (
                <div className="flex justify-between text-[#6B7280]">
                  <span>COD Handling Fee</span>
                  <span className="text-[#111111] font-medium tabular-nums">
                    {formatPrice(40)}
                  </span>
                </div>
              )}

              <div className="border-t border-[#EAEAEA] pt-3 flex justify-between text-sm font-semibold text-[#111111]">
                <span>Order Total</span>
                <span className="text-base tabular-nums">{formatPrice(order.total)}</span>
              </div>

              {order.payment && (
                <div className="pt-2 text-[11px] text-[#6B7280] space-y-1.5 border-t border-[#F3F4F6]">
                  <div className="flex items-center justify-between">
                    <span>Payment Method</span>
                    <span className="font-semibold text-[#111111]">
                      {paymentMethodLabel}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Payment Status</span>
                    <span
                      className={cn(
                        "font-semibold",
                        order.payment.status === "COMPLETED"
                          ? "text-[#246A3E]"
                          : "text-[#9A6B26]"
                      )}
                    >
                      {order.payment.status}
                    </span>
                  </div>
                </div>
              )}

              {order.status === "CANCELLED" && (
                <div className="pt-2.5 border-t border-[#EAEAEA] text-[11px] space-y-1 text-[#374151]">
                  <p className="font-semibold text-rose-700">Cancelled</p>
                  {order.cancelledAt && (
                    <p>
                      Cancelled on:{" "}
                      {new Date(order.cancelledAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                  )}
                  {latestRefund && (
                    <>
                      <p>Refund amount: {formatPrice(latestRefund.amount)}</p>
                      <p>
                        Destination:{" "}
                        {latestRefund.destination === "WALLET"
                          ? "Store wallet"
                          : "Original payment method"}
                      </p>
                      <p className="font-mono text-[10px]">
                        Refund ID: {latestRefund.razorpayRefundId || latestRefund.id}
                      </p>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* MODAL: CANCEL ORDER */}
      {showCancelModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 p-0 sm:p-4">
          <div className="w-full max-w-md rounded-t-2xl sm:rounded-2xl bg-white p-5 sm:p-6 shadow-xl border border-[#E5E7EB] space-y-4">
            <div className="flex items-center justify-between border-b border-[#F3F4F6] pb-3">
              <h3
                className="text-base font-semibold text-rose-700 flex items-center gap-2"
                style={{ fontFamily: "var(--font-inter), sans-serif" }}
              >
                <AlertCircle className="h-5 w-5" />
                Cancel Order #{order.orderNumber}
              </h3>
              <button
                type="button"
                onClick={() => setShowCancelModal(false)}
                aria-label="Close cancel modal"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-[#6B7280] hover:text-[#111111] hover:bg-[#F7F5F3] text-sm font-semibold"
              >
                ✕
              </button>
            </div>

            {!isPrepaid ? (
              <form onSubmit={handleCancelOrder} className="space-y-4">
                <p className="text-xs text-[#4B5563]">
                  Are you sure you want to cancel this Cash on Delivery order? Your items will be returned to stock.
                </p>

                <div>
                  <label className="text-xs font-medium text-[#374151] block mb-1.5">
                    Reason for cancellation
                  </label>
                  <select
                    value={cancelReason}
                    onChange={(e) => setCancelReason(e.target.value)}
                    className="w-full min-h-[44px] rounded-lg border border-[#D1D5DB] bg-white px-3 text-xs font-medium text-[#111111] focus:border-[#111111] focus:outline-none"
                  >
                    <option value="Changed my mind">Changed my mind</option>
                    <option value="Ordered by mistake">Ordered by mistake</option>
                    <option value="Want to change delivery address">Want to change delivery address</option>
                    <option value="Need to change items / bag">Need to change items / bag</option>
                    <option value="Other reason">Other reason</option>
                  </select>
                </div>

                <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowCancelModal(false)}
                    className="min-h-[44px] rounded-lg border-[#D1D5DB]"
                  >
                    Keep Order
                  </Button>
                  <Button
                    type="submit"
                    disabled={cancelling}
                    className="min-h-[44px] rounded-lg bg-rose-600 hover:bg-rose-700 text-white"
                  >
                    {cancelling ? "Cancelling..." : "Yes, Cancel Order"}
                  </Button>
                </div>
              </form>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-[11px] font-medium text-[#6B7280]">
                  <span className={cn("px-2 py-0.5 rounded-full", cancelStep === 1 ? "bg-[#111111] text-white" : "bg-[#F7F5F3]")}>1. Reason</span>
                  <span>→</span>
                  <span className={cn("px-2 py-0.5 rounded-full", cancelStep === 2 ? "bg-[#111111] text-white" : "bg-[#F7F5F3]")}>2. Refund Choice</span>
                  <span>→</span>
                  <span className={cn("px-2 py-0.5 rounded-full", cancelStep === 3 ? "bg-[#111111] text-white" : "bg-[#F7F5F3]")}>3. Confirm</span>
                </div>

                {cancelStep === 1 && (
                  <div className="space-y-4">
                    <div>
                      <label className="text-xs font-medium text-[#374151] block mb-1.5">
                        Why are you cancelling this order?
                      </label>
                      <select
                        value={cancelReason}
                        onChange={(e) => setCancelReason(e.target.value)}
                        className="w-full min-h-[44px] rounded-lg border border-[#D1D5DB] bg-white px-3 text-xs font-medium text-[#111111] focus:border-[#111111] focus:outline-none"
                      >
                        <option value="Changed my mind">Changed my mind</option>
                        <option value="Ordered by mistake">Ordered by mistake</option>
                        <option value="Want to change delivery address">Want to change delivery address</option>
                        <option value="Need to change items / bag">Need to change items / bag</option>
                        <option value="Other reason">Other reason</option>
                      </select>
                    </div>
                    <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setShowCancelModal(false)}
                        className="min-h-[44px] rounded-lg border-[#D1D5DB]"
                      >
                        Keep Order
                      </Button>
                      <Button
                        type="button"
                        onClick={() => setCancelStep(2)}
                        className="min-h-[44px] rounded-lg bg-[#111111] text-white"
                      >
                        Choose Refund Method
                      </Button>
                    </div>
                  </div>
                )}

                {cancelStep === 2 && (
                  <div className="space-y-3">
                    <p className="text-xs text-[#4B5563]">
                      Where would you like your refund of{" "}
                      <span className="font-semibold text-[#111111]">
                        {formatPrice(onlinePaidAmount)}
                      </span>
                      ?
                    </p>

                    <button
                      type="button"
                      onClick={() => setRefundDestination("WALLET")}
                      className={cn(
                        "w-full min-h-[44px] text-left rounded-xl border p-3.5 transition-all",
                        refundDestination === "WALLET"
                          ? "border-[#162B1F] bg-[#F7F5F3]"
                          : "border-[#E5E7EB] bg-white hover:bg-[#F7F5F3]/50"
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[#111111]">
                          Store wallet ({formatPrice(onlinePaidAmount)})
                        </span>
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                          Instant
                        </span>
                      </div>
                      <p className="text-[11px] text-[#6B7280] mt-1">
                        Instant, use on your next order
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setRefundDestination("ORIGINAL")}
                      className={cn(
                        "w-full min-h-[44px] text-left rounded-xl border p-3.5 transition-all",
                        refundDestination === "ORIGINAL"
                          ? "border-[#162B1F] bg-[#F7F5F3]"
                          : "border-[#E5E7EB] bg-white hover:bg-[#F7F5F3]/50"
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[#111111]">
                          Original payment method ({formatPrice(onlinePaidAmount)})
                        </span>
                      </div>
                      <p className="text-[11px] text-[#6B7280] mt-1">
                        Back to the UPI, card or bank you paid with, in 5 to 7 business days
                      </p>
                    </button>

                    <div className="flex flex-col-reverse sm:flex-row sm:justify-between gap-2 pt-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setCancelStep(1)}
                        className="min-h-[44px] rounded-lg border-[#D1D5DB]"
                      >
                        Back
                      </Button>
                      <Button
                        type="button"
                        onClick={() => setCancelStep(3)}
                        className="min-h-[44px] rounded-lg bg-[#111111] text-white"
                      >
                        Continue
                      </Button>
                    </div>
                  </div>
                )}

                {cancelStep === 3 && (
                  <form onSubmit={handleCancelOrder} className="space-y-4">
                    <div className="rounded-xl border border-[#EAE0D5] bg-[#F7F5F3] p-4 space-y-2 text-xs">
                      <p className="font-semibold text-[#111111]">
                        Confirm refund of {formatPrice(onlinePaidAmount)} to{" "}
                        {refundDestination === "WALLET"
                          ? "Store wallet"
                          : "Original payment method"}
                      </p>
                      <p className="text-[#4B5563]">
                        Once confirmed, this choice cannot be changed.
                      </p>
                      {refundDestination === "WALLET" && (
                        <p className="text-[11px] text-[#6B7280] border-t border-[#EAE0D5] pt-2">
                          {order.walletTermsText ||
                            "Store credit is valid for future OZELIS orders only and cannot be withdrawn to bank/UPI."}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-col-reverse sm:flex-row sm:justify-between gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setCancelStep(2)}
                        className="min-h-[44px] rounded-lg border-[#D1D5DB]"
                      >
                        Back
                      </Button>
                      <Button
                        type="submit"
                        disabled={cancelling}
                        className="min-h-[44px] rounded-lg bg-rose-600 hover:bg-rose-700 text-white"
                      >
                        {cancelling ? "Cancelling..." : "Confirm Cancellation"}
                      </Button>
                    </div>
                  </form>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
