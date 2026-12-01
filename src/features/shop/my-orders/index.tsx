"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Package,
  Truck,
  RotateCcw,
  Calendar,
  ChevronRight,
  CheckCircle2,
  Clock,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { cn, formatPrice } from "@/lib/utils";

const STATUS_STYLE: Record<string, { label: string; badge: string }> = {
  SHIPPED: {
    label: "In Transit",
    badge: "bg-sky-50 text-sky-900 border-sky-200",
  },
  DELIVERED: {
    label: "Delivered",
    badge: "bg-emerald-50 text-emerald-800 border-emerald-200",
  },
  CANCELLED: {
    label: "Cancelled",
    badge: "bg-rose-50 text-rose-800 border-rose-200",
  },
  RETURNED: {
    label: "Return Requested",
    badge: "bg-stone-100 text-stone-700 border-stone-200",
  },
};

export function OrdersListView() {
  const { success } = useToast();

  const [orders, setOrders] = useState([
    {
      id: "ORD-948210",
      date: "Nov 20, 2026",
      status: "SHIPPED",
      total: 899,
      items: [
        {
          name: "PDRN & Multi-Peptide Face Serum",
          size: "30 ml",
          quantity: 1,
          price: 899,
          image: "/images/products/p-2.webp",
        },
      ],
      trackingId: "SR-9948291",
      courier: "BlueDart Express",
    },
    {
      id: "ORD-892143",
      date: "Nov 12, 2026",
      status: "DELIVERED",
      total: 749,
      items: [
        {
          name: "Rice Ferment Ceramide Cloud Cream",
          size: "50 g",
          quantity: 1,
          price: 749,
          image: "/images/products/p-3.webp",
        },
      ],
      trackingId: "SR-8812930",
      courier: "Delhivery",
    },
  ]);

  const handleCancelOrder = (orderId: string) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: "CANCELLED" } : o))
    );
    success(`Order ${orderId} has been cancelled`);
  };

  const handleReturnOrder = (orderId: string) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: "RETURNED" } : o))
    );
    success(`Return request initiated for ${orderId}. Pickup scheduled within 48h.`);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 lg:px-8 pb-20 md:pb-12">
      <div className="border-b border-[#E8E8E8] pb-4 mb-6 flex items-end justify-between gap-3">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-[#997125]">
            Order History
          </span>
          <h1 className="![font-family:var(--font-cormorant),Georgia,serif] text-2xl sm:text-3xl font-bold text-[#0F2A1D] mt-0.5">
            My Orders
          </h1>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF8E7] border border-[#C9A24B]/40 px-3 py-1 text-xs font-semibold text-[#0F2A1D]">
          <Package className="h-3.5 w-3.5 text-[#C9A24B]" aria-hidden="true" />
          {orders.length} Orders
        </span>
      </div>

      <div className="space-y-4">
        {orders.map((order) => {
          const statusInfo = STATUS_STYLE[order.status] || {
            label: order.status,
            badge: "bg-[#FFF8E7] text-[#0F2A1D] border-[#E8E8E8]",
          };

          return (
            <article
              key={order.id}
              className="rounded-[12px] border border-[#E8E8E8] bg-white overflow-hidden shadow-soft"
            >
              {/* Top Strip */}
              <div className="bg-[#FFF8E7]/65 border-b border-[#E8E8E8] px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs">
                  <div>
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-[#667266]">
                      Order ID
                    </span>
                    <span className="font-mono font-bold text-[#0F2A1D]">{order.id}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-[#667266]">
                      Placed On
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-[#0F2A1D]">
                      <Calendar className="h-3 w-3 text-[#C9A24B]" aria-hidden="true" />
                      {order.date}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-[#667266]">
                      Total
                    </span>
                    <span className="font-bold text-[#0F2A1D] tabular-nums">
                      {formatPrice(order.total)}
                    </span>
                  </div>
                </div>

                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold",
                    statusInfo.badge
                  )}
                >
                  {order.status === "DELIVERED" ? (
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : order.status === "CANCELLED" ? (
                    <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  {statusInfo.label}
                </span>
              </div>

              {/* Body */}
              <div className="p-4 sm:p-5 space-y-4">
                <div className="space-y-3 divide-y divide-[#E8E8E8]">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="pt-2.5 first:pt-0 flex items-center gap-3.5">
                      <div className="relative h-14 w-14 shrink-0 rounded-[12px] border border-[#E8E8E8] bg-[#FFF8E7]/50 p-1 overflow-hidden">
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          loading="lazy"
                          sizes="56px"
                          className="object-contain"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs sm:text-sm font-semibold text-[#0F2A1D] truncate">
                          {item.name}
                        </p>
                        <p className="text-[11px] text-[#667266]">
                          {item.size} • Qty: {item.quantity}
                        </p>
                      </div>
                      <span className="text-xs sm:text-sm font-bold text-[#0F2A1D] tabular-nums">
                        {formatPrice(item.price)}
                      </span>
                    </div>
                  ))}
                </div>

                {order.status === "SHIPPED" && (
                  <div className="rounded-[12px] border border-[#E8E8E8] bg-[#FAF8F5] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#0F2A1D]">
                      <Truck className="h-4 w-4 text-[#C9A24B]" aria-hidden="true" />
                      In Transit via {order.courier}
                    </span>
                    <span className="font-mono text-[11px] text-[#667266]">
                      AWB: {order.trackingId}
                    </span>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[#E8E8E8] pt-3">
                  {order.status === "SHIPPED" && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleCancelOrder(order.id)}
                      className="rounded-[12px] text-rose-700 border-rose-200 hover:bg-rose-50"
                    >
                      Cancel Order
                    </Button>
                  )}
                  {order.status === "DELIVERED" && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleReturnOrder(order.id)}
                      className="rounded-[12px] border-[#E8E8E8]"
                    >
                      <RotateCcw className="h-3.5 w-3.5 mr-1.5" aria-hidden="true" />
                      Return / Exchange
                    </Button>
                  )}
                  <Link href={`/orders/${order.id}`}>
                    <Button
                      size="sm"
                      className="rounded-[12px] bg-[#0F2A1D] hover:bg-[#163d2a] text-white"
                    >
                      <span>View Tracking</span>
                      <ChevronRight className="h-3.5 w-3.5 ml-1" aria-hidden="true" />
                    </Button>
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

export default OrdersListView;
