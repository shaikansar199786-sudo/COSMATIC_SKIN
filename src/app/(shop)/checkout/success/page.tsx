"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Banknote,
  Calendar,
  Check,
  CheckCircle2,
  ClipboardList,
  Copy,
  CreditCard,
  Loader2,
  MapPin,
  Package,
  PackageCheck,
  ShoppingBag,
  Sparkles,
  Truck,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { cn, formatPrice } from "@/lib/utils";
import { siteConfig } from "@/lib/site";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { CheckoutStepper } from "@/features/shop/checkout/components/CheckoutStepper";

const TIMELINE_STEPS = [
  { id: "PLACED", label: "Placed", icon: CheckCircle2 },
  { id: "PACKED", label: "Packed", icon: Package },
  { id: "SHIPPED", label: "Shipped", icon: Truck },
  { id: "DELIVERED", label: "Delivered", icon: PackageCheck },
];

function OrderSuccessContent() {
  const searchParams = useSearchParams();
  const orderNumber = searchParams.get("orderNumber") || "";
  const { user } = useAuth();
  const { clearCart } = useCart();
  const { success } = useToast();

  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (orderNumber) {
      clearCart();
      try {
        sessionStorage.removeItem("ozelis_checkout_draft");
      } catch {}
    }
  }, [orderNumber, clearCart]);

  useEffect(() => {
    async function loadOrder() {
      if (!orderNumber) {
        setLoading(false);
        return;
      }
      try {
        const res = await fetch("/api/orders");
        if (res.ok) {
          const data = await res.json();
          const match = data.orders?.find(
            (o: any) => o.orderNumber.toUpperCase() === orderNumber.toUpperCase()
          );
          if (match) setOrder(match);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    loadOrder();
  }, [orderNumber]);

  const customerName =
    order?.address?.fullName?.split(" ")[0] ||
    user?.name?.split(" ")[0] ||
    "Gorgeous";

  const orderDate = order ? new Date(order.createdAt) : new Date();
  const deliveryDate = new Date(orderDate);
  deliveryDate.setDate(deliveryDate.getDate() + 4);
  const formattedDeliveryDate = deliveryDate.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  const recipientPhone = order?.address?.phone || user?.phone || "+91 98765 43210";
  const displayOrderId = orderNumber || "OZ-829144";
  const isCod = order?.paymentMode === "COD";
  const grandTotal = order?.total ?? 549;
  const subtotal = order?.subtotal ?? grandTotal;
  const discount = order?.discount ?? 0;

  const handleCopyOrderId = async () => {
    try {
      await navigator.clipboard.writeText(displayOrderId);
      setCopied(true);
      success(`Order ID ${displayOrderId} copied`);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored
    }
  };

  // Timeline progress index
  const currentStatusIndex = useMemo(() => {
    const status = order?.status || "PLACED";
    if (status === "DELIVERED") return 3;
    if (status === "SHIPPED" || status === "OUT_FOR_DELIVERY") return 2;
    if (status === "PACKED") return 1;
    return 0;
  }, [order?.status]);

  // "Complete your routine" suggestions (products not purchased)
  const routineSuggestions = useMemo(() => {
    const purchasedSlugs = new Set<string>(
      (order?.items || [])
        .map((item: any) => item.variant?.product?.slug)
        .filter(Boolean)
    );
    const seen = new Set<string>();
    return siteConfig.videoReels
      .filter((reel) => {
        if (reel.id === "reel-5") return false;
        if (purchasedSlugs.has(reel.slug) || seen.has(reel.slug)) return false;
        seen.add(reel.slug);
        return true;
      })
      .slice(0, 3);
  }, [order?.items]);

  return (
    <div className="min-h-screen bg-[#FFF8E7]/40 py-6 sm:py-10 pb-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 space-y-6">
        <CheckoutStepper currentStep="done" />

        {/* Celebration Hero Card */}
        <section className="rounded-[12px] border border-[#E8E8E8] bg-white p-6 sm:p-8 shadow-card text-center space-y-5">
          <div className="mx-auto h-16 w-16 rounded-full bg-emerald-50 border-2 border-emerald-500/40 flex items-center justify-center text-emerald-700 animate-fade-up">
            <CheckCircle2 className="h-9 w-9 text-emerald-700" aria-hidden="true" />
          </div>

          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-[#997125]">
              <Sparkles className="h-3.5 w-3.5 text-[#C9A24B]" aria-hidden="true" />
              Order Confirmed
            </span>
            <h1 className="![font-family:var(--font-cormorant),Georgia,serif] text-3xl sm:text-4xl font-bold text-[#0F2A1D]">
              Thank you, {customerName}! Your order is confirmed
            </h1>
            <p className="text-xs sm:text-sm text-[#667266] max-w-lg mx-auto">
              Confirmation details and live tracking updates have been sent to{" "}
              <strong className="text-[#0F2A1D]">{recipientPhone}</strong>
              {user?.email ? ` and ${user.email}` : ""}.
            </p>
          </div>

          {/* Order ID with Copy + Delivery & Payment Pills */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <div className="inline-flex items-center gap-2 rounded-[12px] border border-[#C9A24B]/40 bg-[#FFF8E7] px-3.5 py-2 text-xs">
              <span className="text-[#667266] font-medium">Order ID:</span>
              <span className="font-mono font-bold text-[#0F2A1D] tracking-wider">
                #{displayOrderId}
              </span>
              <button
                type="button"
                onClick={handleCopyOrderId}
                aria-label="Copy Order ID"
                className="inline-flex items-center gap-1 rounded-md bg-white border border-[#E8E8E8] px-2 py-1 text-[11px] font-semibold text-[#0F2A1D] hover:border-[#C9A24B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A24B]"
              >
                {copied ? (
                  <>
                    <Check className="h-3 w-3 text-emerald-700" aria-hidden="true" />
                    <span className="text-emerald-800">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" aria-hidden="true" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>

            <div className="inline-flex items-center gap-2 rounded-[12px] border border-[#E8E8E8] bg-white px-3.5 py-2 text-xs text-[#0F2A1D]">
              <Calendar className="h-3.5 w-3.5 text-[#C9A24B]" aria-hidden="true" />
              <span>
                Est. Delivery: <strong>{formattedDeliveryDate}</strong>
              </span>
            </div>

            <div className="inline-flex items-center gap-2 rounded-[12px] border border-[#E8E8E8] bg-white px-3.5 py-2 text-xs text-[#0F2A1D]">
              {isCod ? (
                <Banknote className="h-3.5 w-3.5 text-[#0F2A1D]" aria-hidden="true" />
              ) : (
                <CreditCard className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
              )}
              <span>
                {isCod ? "Cash on Delivery • Pending" : "Online Payment • Paid"}
              </span>
            </div>
          </div>

          {/* COD Readiness Notice */}
          {isCod && (
            <div
              role="note"
              className="mx-auto max-w-md rounded-[12px] border border-[#C9A24B]/50 bg-[#FFF8E7] px-4 py-3 text-xs sm:text-sm font-semibold text-[#0F2A1D] flex items-center justify-center gap-2"
            >
              <Banknote className="h-4 w-4 text-[#C9A24B] shrink-0" aria-hidden="true" />
              <span>
                Please keep <strong className="tabular-nums">{formatPrice(grandTotal)}</strong>{" "}
                ready at delivery
              </span>
            </div>
          )}
        </section>

        {/* Order Timeline Preview */}
        <section
          aria-label="Order status timeline"
          className="rounded-[12px] border border-[#E8E8E8] bg-white p-5 sm:p-6 shadow-soft"
        >
          <h2 className="![font-family:var(--font-cormorant),Georgia,serif] text-xl font-bold text-[#0F2A1D] mb-4">
            Order Journey
          </h2>
          <ol className="grid grid-cols-4 gap-2 sm:gap-4">
            {TIMELINE_STEPS.map((step, idx) => {
              const Icon = step.icon;
              const isDone = idx <= currentStatusIndex;
              return (
                <li key={step.id} className="relative flex flex-col items-center text-center">
                  {idx < TIMELINE_STEPS.length - 1 && (
                    <span
                      aria-hidden="true"
                      className={cn(
                        "hidden sm:block absolute top-4 left-[55%] w-[90%] h-[2px]",
                        idx < currentStatusIndex ? "bg-emerald-700" : "bg-[#E8E8E8]"
                      )}
                    />
                  )}
                  <span
                    className={cn(
                      "relative z-10 flex h-8 w-8 items-center justify-center rounded-full border transition-colors",
                      isDone
                        ? "bg-emerald-700 border-emerald-700 text-white"
                        : "bg-white border-[#E8E8E8] text-[#667266]"
                    )}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span
                    className={cn(
                      "mt-2 text-[11px] sm:text-xs font-semibold",
                      isDone ? "text-[#0F2A1D]" : "text-[#667266]"
                    )}
                  >
                    {step.label}
                  </span>
                </li>
              );
            })}
          </ol>
        </section>

        {/* Main Details Grid: Items & Price Breakup + Address & Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Items & Price Breakup */}
          <div className="lg:col-span-7 rounded-[12px] border border-[#E8E8E8] bg-white p-5 sm:p-6 shadow-soft space-y-5">
            <h2 className="![font-family:var(--font-cormorant),Georgia,serif] text-xl font-bold text-[#0F2A1D] flex items-center gap-2 border-b border-[#E8E8E8] pb-3">
              <Package className="h-4 w-4 text-[#C9A24B]" aria-hidden="true" />
              <span>Items Ordered</span>
            </h2>

            {loading ? (
              <div className="space-y-3 animate-pulse">
                <div className="h-16 rounded-[12px] bg-[#FFF8E7]" />
                <div className="h-16 rounded-[12px] bg-[#FFF8E7]" />
              </div>
            ) : order?.items && order.items.length > 0 ? (
              <div className="space-y-3 divide-y divide-[#E8E8E8]">
                {order.items.map((item: any) => {
                  const product = item.variant?.product;
                  return (
                    <div key={item.id} className="pt-3 first:pt-0 flex items-center gap-3">
                      <div className="relative h-14 w-14 shrink-0 rounded-[12px] border border-[#E8E8E8] bg-[#FFF8E7]/60 p-1 overflow-hidden">
                        <Image
                          src={product?.images?.[0]?.url || "/images/products/ozelis-face-wash.webp"}
                          alt={product?.name || "OZELIS Skincare"}
                          fill
                          loading="lazy"
                          sizes="56px"
                          className="object-contain"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs sm:text-sm font-semibold text-[#0F2A1D] truncate">
                          {product?.name || "OZELIS Skincare"}
                        </p>
                        <p className="text-[11px] text-[#667266]">
                          Qty: {item.quantity} • {item.variant?.size || "Standard"}
                        </p>
                      </div>
                      <span className="text-xs sm:text-sm font-bold text-[#0F2A1D] tabular-nums">
                        {formatPrice(item.price * item.quantity)}
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <div className="relative h-14 w-14 shrink-0 rounded-[12px] border border-[#E8E8E8] bg-[#FFF8E7]/60 p-1 overflow-hidden">
                  <Image
                    src="/images/products/ozelis-face-wash.webp"
                    alt="Rice Water & Amino Acid Face Wash"
                    fill
                    loading="lazy"
                    sizes="56px"
                    className="object-contain"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs sm:text-sm font-semibold text-[#0F2A1D]">
                    Rice Water & Amino Acid Face Wash
                  </p>
                  <p className="text-[11px] text-[#667266]">Qty: 1 • 100 ml</p>
                </div>
                <span className="text-xs sm:text-sm font-bold text-[#0F2A1D] tabular-nums">
                  {formatPrice(grandTotal)}
                </span>
              </div>
            )}

            {/* Price Breakup */}
            <div className="pt-4 border-t border-[#E8E8E8] space-y-2 text-xs sm:text-sm">
              <div className="flex justify-between text-[#667266]">
                <span>Subtotal</span>
                <span className="font-semibold text-[#0F2A1D] tabular-nums">
                  {formatPrice(subtotal)}
                </span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-800 font-medium">
                  <span>Discount Savings</span>
                  <span className="tabular-nums">- {formatPrice(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#667266]">
                <span>Shipping</span>
                <span className="text-emerald-800 font-bold">FREE</span>
              </div>
              <div className="pt-3 border-t border-[#E8E8E8] flex justify-between items-baseline">
                <span className="font-bold text-base text-[#0F2A1D]">
                  {isCod ? "Amount Payable at Delivery" : "Total Paid"}
                </span>
                <span className="![font-family:var(--font-cormorant),Georgia,serif] text-2xl font-bold text-[#0F2A1D] tabular-nums">
                  {formatPrice(grandTotal)}
                </span>
              </div>
            </div>
          </div>

          {/* Right: Delivery Address & Action Buttons */}
          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-[12px] border border-[#E8E8E8] bg-white p-5 sm:p-6 shadow-soft space-y-3">
              <h2 className="![font-family:var(--font-cormorant),Georgia,serif] text-xl font-bold text-[#0F2A1D] flex items-center gap-2 border-b border-[#E8E8E8] pb-3">
                <MapPin className="h-4 w-4 text-[#C9A24B]" aria-hidden="true" />
                <span>Delivery Address</span>
              </h2>

              <div className="text-xs sm:text-sm space-y-1 text-[#0F2A1D]">
                <p className="font-bold">{order?.address?.fullName || user?.name || "Valued Customer"}</p>
                <p className="text-[#667266]">
                  {order?.address?.street || "Address details sent to your mobile"}
                </p>
                {order?.address && (
                  <p className="text-[#667266]">
                    {order.address.city}, {order.address.state} -{" "}
                    <strong className="text-[#0F2A1D]">{order.address.postalCode}</strong>
                  </p>
                )}
                <p className="text-[#667266] pt-1 tabular-nums">Phone: {recipientPhone}</p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2.5">
              <Link
                href={`/track-order?id=${encodeURIComponent(displayOrderId)}&phone=${encodeURIComponent(recipientPhone)}`}
                className="block"
              >
                <Button className="w-full min-h-[48px] rounded-[12px] bg-[#C9A24B] hover:bg-[#B38734] text-[#0F2A1D] font-bold text-xs sm:text-sm shadow-gold">
                  <Truck className="h-4 w-4 mr-2" aria-hidden="true" />
                  Track Order
                </Button>
              </Link>

              <Link href="/account/orders" className="block">
                <Button
                  variant="outline"
                  className="w-full min-h-[46px] rounded-[12px] border-[#E8E8E8] bg-white hover:border-[#C9A24B] text-[#0F2A1D] font-semibold text-xs sm:text-sm"
                >
                  <ClipboardList className="h-4 w-4 mr-2" aria-hidden="true" />
                  View My Orders
                </Button>
              </Link>

              <Link href="/products" className="block">
                <Button
                  variant="ghost"
                  className="w-full min-h-[44px] rounded-[12px] text-[#0F2A1D] hover:bg-[#FFF8E7] font-semibold text-xs sm:text-sm"
                >
                  <ShoppingBag className="h-4 w-4 mr-2" aria-hidden="true" />
                  Continue Shopping
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Complete Your Routine Suggestions Strip */}
        {routineSuggestions.length > 0 && (
          <section
            aria-labelledby="complete-routine-heading"
            className="rounded-[12px] border border-[#E8E8E8] bg-white p-5 sm:p-6 shadow-soft space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-widest text-[#997125]">
                  Curated For You
                </span>
                <h2
                  id="complete-routine-heading"
                  className="![font-family:var(--font-cormorant),Georgia,serif] text-2xl font-bold text-[#0F2A1D]"
                >
                  Complete your routine
                </h2>
              </div>
              <Link
                href="/products"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F2A1D] hover:text-[#997125]"
              >
                <span>View all</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {routineSuggestions.map((item) => (
                <Link
                  key={item.id}
                  href={`/products/${item.slug}`}
                  className="group rounded-[12px] border border-[#E8E8E8] bg-[#FFF8E7]/30 p-3.5 flex items-center gap-3 hover:border-[#C9A24B] hover:bg-[#FFF8E7] transition-all duration-200"
                >
                  <div className="relative h-16 w-16 shrink-0 rounded-[12px] border border-[#E8E8E8] bg-white p-1 overflow-hidden">
                    <Image
                      src={item.productImage}
                      alt={item.productName}
                      fill
                      loading="lazy"
                      sizes="64px"
                      className="object-contain group-hover:scale-105 transition-transform duration-200"
                    />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-[#997125]">
                      {item.step}
                    </span>
                    <p className="text-xs font-bold text-[#0F2A1D] truncate">
                      {item.productName}
                    </p>
                    <div className="flex items-center gap-2 text-xs tabular-nums">
                      <span className="font-bold text-[#0F2A1D]">
                        {formatPrice(item.price)}
                      </span>
                      {item.comparePrice > item.price && (
                        <span className="text-[11px] text-[#667266] line-through">
                          {formatPrice(item.comparePrice)}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

export default function OrderSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FFF8E7]/45 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-[#C9A24B]" />
        </div>
      }
    >
      <OrderSuccessContent />
    </Suspense>
  );
}
