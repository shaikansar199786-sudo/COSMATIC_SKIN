"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ShoppingBag,
  ChevronRight,
  ChevronLeft,
  Search,
  Calendar,
  Download,
  Check,
  X,
  Truck,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { cn, formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";

type FilterTab =
  | "ALL"
  | "PROCESSING"
  | "SHIPPED"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED"
  | "CANCELLED";

type TimeFilter = "ALL" | "30D" | "6M";
type SortOption = "LATEST" | "OLDEST" | "HIGHEST";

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

export function OrdersView() {
  const { user } = useAuth();
  const { success, error: toastError } = useToast();

  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalOrders, setTotalOrders] = useState(0);

  const [activeTab, setActiveTab] = useState<FilterTab>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [timeFilter, setTimeFilter] = useState<TimeFilter>("6M");
  const [sortBy, setSortBy] = useState<SortOption>("LATEST");
  const [trackingOrder, setTrackingOrder] = useState<any | null>(null);
  const [cancellingOrder, setCancellingOrder] = useState<any | null>(null);
  const [cancelLoading, setCancelLoading] = useState(false);

  const handleConfirmCancelOrder = async () => {
    if (!cancellingOrder || cancelLoading) return;
    try {
      setCancelLoading(true);
      const res = await fetch(`/api/orders/${cancellingOrder.id}/cancel`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason: "Customer cancelled from My Orders" }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        success(data.message || `Order #${cancellingOrder.orderNumber} cancelled.`);
        setCancellingOrder(null);
        fetchOrders(page);
      } else {
        toastError(data.error || "Failed to cancel order.");
      }
    } catch {
      toastError("Error cancelling order. Please try again.");
    } finally {
      setCancelLoading(false);
    }
  };

  const fetchOrders = async (pageNum: number) => {
    try {
      setLoading(true);
      const res = await fetch(`/api/orders?page=${pageNum}&limit=20`, {
        cache: "no-store",
      });
      if (res.ok) {
        const data = await res.json();
        setOrders(data.orders || []);
        if (data.pagination) {
          setPage(data.pagination.page);
          setTotalPages(data.pagination.totalPages);
          setTotalOrders(data.pagination.total);
        }
      }
    } catch (err) {
      console.error("Orders list fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchOrders(page);
    }
  }, [user, page]);

  // Summary counts from loaded orders
  const summaryCounts = useMemo(() => {
    let inProgress = 0;
    let delivered = 0;
    let cancelled = 0;
    for (const o of orders) {
      if (o.status === "DELIVERED") {
        delivered++;
      } else if (["CANCELLED", "RETURNED", "RTO"].includes(o.status)) {
        cancelled++;
      } else {
        inProgress++;
      }
    }
    return {
      total: totalOrders || orders.length,
      inProgress,
      delivered,
      cancelled,
    };
  }, [orders, totalOrders]);

  const filteredOrders = useMemo(() => {
    const now = Date.now();
    const list = orders.filter((order) => {
      if (activeTab === "PROCESSING") {
        if (!["PLACED", "CONFIRMED", "PACKED"].includes(order.status)) return false;
      } else if (activeTab === "SHIPPED") {
        if (order.status !== "SHIPPED") return false;
      } else if (activeTab === "OUT_FOR_DELIVERY") {
        if (order.status !== "OUT_FOR_DELIVERY") return false;
      } else if (activeTab === "DELIVERED") {
        if (order.status !== "DELIVERED") return false;
      } else if (activeTab === "CANCELLED") {
        if (!["CANCELLED", "RETURNED", "RTO"].includes(order.status)) return false;
      }

      if (timeFilter !== "ALL") {
        const createdMs = new Date(order.createdAt).getTime();
        const days = timeFilter === "30D" ? 30 : 180;
        if (now - createdMs > days * 24 * 60 * 60 * 1000) return false;
      }

      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const matchesId = order.orderNumber?.toLowerCase().includes(q);
        const matchesItem = order.items?.some((item: any) =>
          item.variant?.product?.name?.toLowerCase().includes(q)
        );
        return matchesId || matchesItem;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "OLDEST") {
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      }
      if (sortBy === "HIGHEST") {
        return (b.total || 0) - (a.total || 0);
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [orders, activeTab, searchQuery, timeFilter, sortBy]);

  const filterTabs: Array<{ id: FilterTab; label: string }> = [
    { id: "ALL", label: "All Orders" },
    { id: "PROCESSING", label: "Processing" },
    { id: "SHIPPED", label: "Shipped" },
    { id: "OUT_FOR_DELIVERY", label: "Out for Delivery" },
    { id: "DELIVERED", label: "Delivered" },
    { id: "CANCELLED", label: "Cancelled" },
  ];

  return (
    <div
      className="bg-white text-[#1A1A1A] space-y-6"
      style={{ fontFamily: "var(--font-inter), sans-serif" }}
    >
      {/* Page Title */}
      <div>
        <h1
          className="text-3xl sm:text-[34px] font-semibold tracking-tight text-[#111111] leading-tight"
          style={{ fontFamily: "var(--font-inter), sans-serif" }}
        >
          My Orders
        </h1>
        <p className="text-xs sm:text-sm text-[#6B7280] mt-1">
          Track, manage and view your purchases.
        </p>
      </div>

      {/* 4-Column Summary Stats Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 border-y border-[#EAEAEA] py-4 gap-y-4 sm:gap-y-0 sm:divide-x divide-[#EAEAEA]">
        <div className="sm:pr-6">
          <p className="text-[11px] font-medium text-[#6B7280]">Total Orders</p>
          <p className="text-2xl font-semibold text-[#111111] mt-1 tabular-nums">
            {loading ? "—" : summaryCounts.total}
          </p>
        </div>
        <div className="sm:px-6">
          <p className="text-[11px] font-medium text-[#6B7280]">In Progress</p>
          <p className="text-2xl font-semibold text-[#111111] mt-1 tabular-nums">
            {loading ? "—" : summaryCounts.inProgress}
          </p>
        </div>
        <div className="sm:px-6">
          <p className="text-[11px] font-medium text-[#6B7280]">Delivered</p>
          <p className="text-2xl font-semibold text-[#111111] mt-1 tabular-nums">
            {loading ? "—" : summaryCounts.delivered}
          </p>
        </div>
        <div className="sm:pl-6">
          <p className="text-[11px] font-medium text-[#6B7280]">Cancelled</p>
          <p className="text-2xl font-semibold text-[#111111] mt-1 tabular-nums">
            {loading ? "—" : summaryCounts.cancelled}
          </p>
        </div>
      </div>

      {/* Underline Status Tabs */}
      <div
        className="flex items-center gap-6 overflow-x-auto no-scrollbar border-b border-[#EAEAEA]"
        role="tablist"
        aria-label="Filter orders by status"
      >
        {filterTabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "shrink-0 pb-3 text-xs font-medium border-b-2 -mb-[1px] transition-colors whitespace-nowrap",
                active
                  ? "border-[#111111] text-[#111111] font-semibold"
                  : "border-transparent text-[#6B7280] hover:text-[#111111]"
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Search & Sort Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9CA3AF]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by order ID or product"
            aria-label="Search by order ID or product"
            className="w-full h-10 pl-9 pr-3 rounded-md border border-[#E5E7EB] bg-white text-xs text-[#111111] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#111111]"
          />
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="relative flex items-center">
            <Calendar className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[#6B7280]" />
            <select
              value={timeFilter}
              onChange={(e) => setTimeFilter(e.target.value as TimeFilter)}
              aria-label="Filter by timeframe"
              className="h-10 pl-8 pr-7 rounded-md border border-[#E5E7EB] bg-white text-xs font-medium text-[#111111] focus:outline-none focus:border-[#111111] cursor-pointer"
            >
              <option value="6M">Last 6 months</option>
              <option value="30D">Last 30 days</option>
              <option value="ALL">All time</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-[#6B7280]">Sort by:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort orders"
              className="h-10 px-2 rounded-md bg-white text-xs font-medium text-[#111111] focus:outline-none cursor-pointer"
            >
              <option value="LATEST">Latest</option>
              <option value="OLDEST">Oldest</option>
              <option value="HIGHEST">Highest total</option>
            </select>
          </div>
        </div>
      </div>

      {/* Section Label */}
      <p className="text-[11px] font-medium uppercase tracking-wider text-[#6B7280] pt-1">
        YOUR RECENT ORDERS
      </p>

      {/* Loading Skeleton */}
      {loading ? (
        <div className="divide-y divide-[#EAEAEA] border-t border-[#EAEAEA]">
          {[1, 2, 3].map((i) => (
            <div key={i} className="py-6 animate-pulse space-y-4">
              <div className="flex justify-between">
                <div className="h-4 w-48 rounded bg-gray-100" />
                <div className="h-4 w-32 rounded bg-gray-100" />
              </div>
              <div className="h-16 rounded bg-gray-50" />
            </div>
          ))}
        </div>
      ) : orders.length === 0 ? (
        /* Empty: No Orders */
        <div className="border-t border-[#EAEAEA] py-12 text-center space-y-4">
          <div className="mx-auto h-12 w-12 rounded-full bg-[#F7F7F7] flex items-center justify-center">
            <ShoppingBag className="h-5 w-5 text-[#111111]" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-[#111111]">No orders yet</h2>
            <p className="text-xs text-[#6B7280] max-w-sm mx-auto">
              Your placed orders and delivery tracking will appear here.
            </p>
          </div>
          <Link href="/products" className="inline-block pt-1">
            <Button className="h-10 px-6 rounded-md bg-[#1F1F1F] hover:bg-black text-white font-medium text-xs">
              Explore Skincare
            </Button>
          </Link>
        </div>
      ) : filteredOrders.length === 0 ? (
        /* Empty: Filtered */
        <div className="border-t border-[#EAEAEA] py-10 text-center space-y-3">
          <p className="text-sm font-medium text-[#111111]">No matching orders found</p>
          <p className="text-xs text-[#6B7280]">
            Try clearing your search or switching the order filter.
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setActiveTab("ALL");
              setSearchQuery("");
              setTimeFilter("ALL");
            }}
            className="rounded-md border-[#D1D5DB] text-xs"
          >
            Show all orders
          </Button>
        </div>
      ) : (
        /* Order Cards */
        <div className="space-y-4">
          {filteredOrders.map((order) => {
            const meta = STATUS_META[order.status] || {
              label: order.status,
              badgeBg: "bg-gray-100 text-gray-800",
              dotColor: "bg-gray-500",
            };

            const isCod = order.paymentMode === "COD";
            const createdDate = new Date(order.createdAt);
            const orderDate = createdDate.toLocaleDateString("en-IN", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            });

            const estDate = new Date(createdDate);
            estDate.setDate(estDate.getDate() + 4);
            const estDateStr = estDate.toLocaleDateString("en-IN", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            });

            const itemCount =
              order.items?.reduce(
                (sum: number, i: any) => sum + (i.quantity || 1),
                0
              ) || 0;

            const isCancellable = ["PLACED", "CONFIRMED"].includes(order.status);
            const isTrackable = ["SHIPPED", "OUT_FOR_DELIVERY"].includes(order.status);

            return (
              <article
                key={order.id}
                className="rounded-xl border border-[#E5E7EB] bg-white p-5 sm:p-6 space-y-4"
              >
                {/* Top Meta Row */}
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 border-b border-[#F3F4F6] text-xs">
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="font-semibold text-[#111111]">
                      #{order.orderNumber}
                    </span>
                    <span className="text-[#6B7280]">Placed {orderDate}</span>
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

                  <div className="text-xs text-[#6B7280]">
                    {order.status === "DELIVERED" ? (
                      <span className="text-[#246A3E] font-medium">Delivered</span>
                    ) : order.status === "CANCELLED" ? (
                      <span className="text-[#B43C4A]">Order cancelled</span>
                    ) : order.status === "OUT_FOR_DELIVERY" ? (
                      <span className="text-[#5F46A8] font-medium">
                        Arriving soon · Est. {estDateStr}
                      </span>
                    ) : (
                      <span>Est. delivery {estDateStr}</span>
                    )}
                  </div>
                </div>

                {/* Main Row: Items Left | Total + Actions Grouped Right */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                  {/* Left: Items */}
                  <div className="flex-1 space-y-3.5 min-w-0">
                    {order.items?.map((item: any, idx: number) => {
                      const product = item.variant?.product;
                      const img =
                        product?.images?.[0]?.url ||
                        "/images/products/ozelis-face-wash.webp";
                      return (
                        <div key={item.id || idx} className="flex items-center gap-4">
                          <div className="relative h-20 w-20 shrink-0 rounded-lg bg-[#F7F7F7] border border-[#EFEFEF] overflow-hidden">
                            <Image
                              src={img}
                              alt={product?.name || "OZELIS Product"}
                              fill
                              loading="lazy"
                              sizes="80px"
                              className="object-cover"
                            />
                          </div>

                          <div className="min-w-0 space-y-1">
                            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#6B7280]">
                              {product?.brand || "OZELIS"}
                            </p>
                            <p className="text-sm font-medium text-[#111111] truncate">
                              {product?.name || "OZELIS Skincare"}
                            </p>
                            <p className="text-xs text-[#6B7280]">
                              {item.variant?.size ? `${item.variant.size} · ` : ""}
                              Qty: {item.quantity}
                            </p>
                            <p className="text-xs font-semibold text-[#111111] tabular-nums">
                              {formatPrice(item.price * item.quantity)}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Right Group: Order Total + Action Buttons */}
                  <div className="flex flex-col sm:flex-row sm:items-center gap-6 lg:gap-10 pt-3 lg:pt-0 border-t lg:border-t-0 border-[#F3F4F6] shrink-0">
                    {/* Order Total */}
                    <div className="sm:w-44 space-y-1 sm:text-left">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-[#6B7280]">
                        ORDER TOTAL
                      </p>
                      <p className="text-xl font-semibold text-[#111111] tabular-nums">
                        {formatPrice(order.total)}
                      </p>
                      <p className="text-[11px] text-[#6B7280]">
                        {itemCount} {itemCount === 1 ? "item" : "items"} · Inclusive of taxes
                      </p>
                      <p className="text-[11px] text-[#6B7280]">
                        {isCod ? "Cash on Delivery" : "Paid via Razorpay"}
                      </p>
                    </div>

                    {/* Actions */}
                    <div className="w-full sm:w-44 shrink-0 flex flex-col gap-2">
                      <Link
                        href={`/account/orders/${order.id}`}
                        className="h-9 w-full inline-flex items-center justify-center rounded-md border border-[#D1D5DB] bg-white hover:bg-gray-50 text-xs font-medium text-[#111111] transition-colors"
                      >
                        View Details
                      </Link>

                      <button
                        type="button"
                        onClick={() => setTrackingOrder(order)}
                        className="h-9 w-full inline-flex items-center justify-center rounded-md bg-[#111111] hover:bg-black text-xs font-medium text-white transition-colors"
                      >
                        Track Order
                      </button>

                      <div className="flex items-center justify-center gap-3 pt-0.5">
                        {isCancellable && (
                          <button
                            type="button"
                            onClick={() => setCancellingOrder(order)}
                            className="text-[11px] font-medium text-[#6B7280] hover:text-[#B43C4A] transition-colors"
                          >
                            Cancel Order
                          </button>
                        )}
                        {isCancellable && (
                          <span className="text-[#E5E7EB]">|</span>
                        )}
                        <Link
                          href={`/account/orders/${order.id}`}
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-[#6B7280] hover:text-[#111111] transition-colors"
                        >
                          <Download className="h-3 w-3" aria-hidden="true" />
                          <span>Invoice</span>
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-6">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="h-9 w-9 flex items-center justify-center rounded border border-[#E5E7EB] bg-white text-[#111111] disabled:opacity-40 hover:border-[#111111]"
                aria-label="Previous page"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="text-xs font-medium text-[#6B7280] px-3 tabular-nums">
                Page {page} of {totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="h-9 w-9 flex items-center justify-center rounded border border-[#E5E7EB] bg-white text-[#111111] disabled:opacity-40 hover:border-[#111111]"
                aria-label="Next page"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Track Order Status Popup Modal */}
      {trackingOrder && (() => {
        const awb = trackingOrder.shipment?.awb || trackingOrder.awb;
        const courier = trackingOrder.shipment?.courier || trackingOrder.courier || "OZELIS Express";
        const isTerminated = ["CANCELLED", "RETURNED", "RTO"].includes(trackingOrder.status);
        const stages = [
          { key: "PLACED", label: "Order Placed", desc: "Order received." },
          { key: "CONFIRMED", label: "Confirmed", desc: "Verified & queued for packing." },
          { key: "PACKED", label: "Packed", desc: "Sealed & ready for pickup." },
          { key: "SHIPPED", label: "Shipped", desc: awb ? `In transit via ${courier} (AWB: ${awb}).` : "Handed over to courier." },
          { key: "OUT_FOR_DELIVERY", label: "Out for Delivery", desc: "Courier is on the way." },
          { key: "DELIVERED", label: "Delivered", desc: "Delivered to your address." },
        ];
        const activeIdx = stages.findIndex((s) => s.key === trackingOrder.status);
        const timelineMap = new Map<string, any>();
        if (Array.isArray(trackingOrder.timeline)) {
          for (const ev of trackingOrder.timeline) timelineMap.set(ev.status, ev);
        }

        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-[2px] p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="track-modal-title"
            onClick={() => setTrackingOrder(null)}
          >
            <div
              className="w-full max-w-md max-h-[88vh] overflow-y-auto rounded-xl border border-[#E5E7EB] bg-white p-5 sm:p-6 shadow-xl space-y-5"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-[#F3F4F6] pb-3.5">
                <div className="flex items-center gap-2.5">
                  <Truck className="h-4 w-4 text-[#111111]" />
                  <div>
                    <h3 id="track-modal-title" className="text-sm font-semibold text-[#111111]">
                      Order #{trackingOrder.orderNumber}
                    </h3>
                    <p className="text-[11px] text-[#6B7280]">
                      {awb ? `${courier} · AWB: ${awb}` : "Live order status"}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setTrackingOrder(null)}
                  aria-label="Close tracking popup"
                  className="h-8 w-8 flex items-center justify-center rounded-lg text-[#6B7280] hover:bg-gray-100 hover:text-[#111111]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {!isTerminated ? (
                <div className="relative pl-6 space-y-4">
                  {stages.map((stage, idx) => {
                    const isCompleted = idx < activeIdx;
                    const isCurrent = idx === activeIdx;
                    const isLast = idx === stages.length - 1;
                    const ev =
                      timelineMap.get(stage.key) ||
                      (stage.key === "PLACED" ? { at: trackingOrder.createdAt, note: stage.desc } : null);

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
                            <p className={cn("font-semibold", isCompleted || isCurrent ? "text-[#111111]" : "text-[#9CA3AF]")}>
                              {stage.label}
                            </p>
                            {isCurrent && (
                              <span className="rounded bg-[#111111] text-white px-1.5 py-0.5 text-[9px] font-semibold uppercase">
                                Current
                              </span>
                            )}
                          </div>
                          <p className={cn("text-[11px]", isCompleted || isCurrent ? "text-[#6B7280]" : "text-[#D1D5DB]")}>
                            {ev?.note || stage.desc}
                          </p>
                          {ev?.at && (isCompleted || isCurrent) && (
                            <p className="text-[10px] text-[#9CA3AF]">
                              {new Date(ev.at).toLocaleString("en-IN", {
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
                <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-xs text-rose-800">
                  Order status: <strong>{trackingOrder.status}</strong>
                </div>
              )}

              <div className="pt-2 border-t border-[#F3F4F6] flex justify-end gap-2">
                <Link
                  href={`/account/orders/${trackingOrder.id}`}
                  className="h-9 px-4 inline-flex items-center justify-center rounded-md border border-[#D1D5DB] text-xs font-medium text-[#111111] hover:bg-gray-50"
                >
                  View Full Details
                </Link>
                <button
                  type="button"
                  onClick={() => setTrackingOrder(null)}
                  className="h-9 px-4 rounded-md bg-[#111111] text-xs font-medium text-white hover:bg-black"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        );
      })()}
      {/* Cancel Order Confirmation Popup */}
      {cancellingOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-[2px] p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cancel-modal-title"
          onClick={() => !cancelLoading && setCancellingOrder(null)}
        >
          <div
            className="w-full max-w-sm rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#F3F4F6] pb-3">
              <h3 id="cancel-modal-title" className="text-base font-semibold text-[#111111]">
                Cancel Order #{cancellingOrder.orderNumber}?
              </h3>
              <button
                type="button"
                disabled={cancelLoading}
                onClick={() => setCancellingOrder(null)}
                aria-label="Close popup"
                className="h-7 w-7 flex items-center justify-center rounded-lg text-[#6B7280] hover:bg-gray-100 hover:text-[#111111]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="text-xs text-[#6B7280] leading-relaxed">
              Are you sure you want to cancel this order? This action cannot be undone and your items will be returned to inventory.
            </p>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={cancelLoading}
                onClick={() => setCancellingOrder(null)}
                className="h-9 px-4 rounded-md border border-[#D1D5DB] bg-white text-xs font-medium text-[#111111] hover:bg-gray-50 disabled:opacity-50"
              >
                No, Keep Order
              </button>
              <Button
                type="button"
                isLoading={cancelLoading}
                onClick={handleConfirmCancelOrder}
                className="h-9 px-4 rounded-md bg-rose-600 hover:bg-rose-700 text-white text-xs font-medium"
              >
                OK, Cancel Order
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
