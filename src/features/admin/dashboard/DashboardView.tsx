"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowDownRight,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  HelpCircle,
  Package,
  RefreshCw,
  Truck,
  Wallet,
} from "lucide-react";
import { formatPrice, cn } from "@/lib/utils";
import { DateFilter, DateFilterPreset } from "@/features/admin/shared";
import { DashboardCharts } from "./DashboardCharts";
import { STATUS_DISPLAY_LABELS, type DashboardData } from "./queries";

interface DashboardViewProps {
  initialData?: DashboardData;
}

function InfoTooltip({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  return (
    <span className="relative inline-flex items-center">
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        aria-label={text}
        className="text-gray-400 hover:text-[#0F2A1D] p-0.5 rounded-full"
      >
        <HelpCircle className="h-3.5 w-3.5" />
      </button>
      {open && (
        <span className="absolute right-0 top-6 z-30 w-56 rounded-lg border border-[#E8E2D9] bg-[#0F2A1D] px-3 py-2 text-[11px] font-normal leading-snug text-white shadow-lg">
          {text}
        </span>
      )}
    </span>
  );
}

function DeltaBadge({
  deltaPercent,
  direction,
  periodLabel,
}: {
  deltaPercent: number | null;
  direction: "up" | "down" | "flat";
  periodLabel: string;
}) {
  if (deltaPercent === null) {
    return <span className="text-[11px] font-medium text-emerald-700">New vs previous {periodLabel}</span>;
  }
  if (direction === "flat" || deltaPercent === 0) {
    return <span className="text-[11px] text-gray-500">No change vs previous {periodLabel}</span>;
  }
  const isUp = direction === "up";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 text-[11px] font-semibold",
        isUp ? "text-emerald-700" : "text-rose-700"
      )}
    >
      {isUp ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
      {isUp ? "up" : "down"} {deltaPercent}% vs previous {periodLabel}
    </span>
  );
}

const PRESET_PERIOD_TEXT: Record<DateFilterPreset, string> = {
  today: "day",
  yesterday: "day",
  "7d": "7 days",
  "30d": "30 days",
  this_month: "month",
  custom: "period",
};

export function DashboardView({ initialData }: DashboardViewProps) {
  const [data, setData] = useState<DashboardData | undefined>(initialData);
  const [preset, setPreset] = useState<DateFilterPreset>(
    (initialData?.meta?.preset as DateFilterPreset) || "today"
  );
  const [customStart, setCustomStart] = useState("");
  const [customEnd, setCustomEnd] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadData = async (
    nextPreset: DateFilterPreset,
    sDate = customStart,
    eDate = customEnd
  ) => {
    setLoading(true);
    setErrorMsg(null);
    try {
      let url = `/api/admin/dashboard?preset=${encodeURIComponent(nextPreset)}`;
      if (nextPreset === "custom" && sDate && eDate) {
        url += `&startDate=${encodeURIComponent(sDate)}&endDate=${encodeURIComponent(eDate)}`;
      }
      const res = await fetch(url, {
        cache: "no-store",
        credentials: "include",
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.data) {
        setData(json.data);
      } else {
        setErrorMsg(json.error || "Failed to load dashboard data for this date range.");
      }
    } catch (err) {
      console.error("Failed to refresh dashboard:", err);
      setErrorMsg("Network error while updating date filter.");
    } finally {
      setLoading(false);
    }
  };

  const handlePresetChange = (next: DateFilterPreset) => {
    setPreset(next);
    if (next !== "custom") {
      loadData(next);
    }
  };

  const handleCustomApply = () => {
    if (customStart && customEnd) {
      loadData("custom", customStart, customEnd);
    }
  };

  if (!data) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-sm text-gray-500">
        Loading executive dashboard...
      </div>
    );
  }

  const periodLabel = PRESET_PERIOD_TEXT[preset] || "period";

  return (
    <div className="space-y-6 pb-12">
      {/* Header & Date Filter */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-[#0F2A1D]">
            Store Overview
          </h1>
          <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-gray-600">
            <span className="font-medium text-[#0F2A1D]">
              Showing: {data.meta.rangeLabel}
            </span>
            <span className="inline-flex items-center gap-1 text-gray-500">
              <Clock className="h-3.5 w-3.5" />
              Updated at {data.meta.updatedAtIST} IST
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <DateFilter
            value={preset}
            customStart={customStart}
            customEnd={customEnd}
            onChange={(nextPreset, s, e) => {
              setPreset(nextPreset);
              if (s !== undefined) setCustomStart(s);
              if (e !== undefined) setCustomEnd(e);
              loadData(nextPreset, s ?? customStart, e ?? customEnd);
            }}
          />
          <button
            type="button"
            onClick={() => loadData(preset)}
            disabled={loading}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#E8E2D9] bg-white px-3.5 text-xs font-semibold text-[#0F2A1D] hover:bg-[#FAF7F2] disabled:opacity-50"
          >
            <RefreshCw className={cn("h-3.5 w-3.5", loading && "animate-spin")} />
            Refresh
          </button>
        </div>
      </div>

      {/* Error Banner if filter fetch fails */}
      {errorMsg && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800">
          {errorMsg}
        </div>
      )}

      {/* Needs Attention: Refunds & Wallet Alerts + Wallet Period Cards */}
      {(data.attention.failedRefunds > 0 ||
        data.attention.pendingOriginalRefundsOver7Days > 0 ||
        data.attention.autoWalletInsufficientCancelled > 0) && (
        <section className="rounded-xl border border-rose-200 bg-rose-50/70 p-4 space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-rose-800">
            Needs Attention — Refunds &amp; Wallet
          </p>
          <div className="flex flex-wrap gap-3 text-xs">
            {data.attention.failedRefunds > 0 && (
              <Link
                href="/admin/orders?status=CANCELLED"
                className="rounded-lg bg-white border border-rose-200 px-3 py-2 font-semibold text-rose-800 hover:bg-rose-100"
              >
                {data.attention.failedRefunds} Failed Refunds
              </Link>
            )}
            {data.attention.pendingOriginalRefundsOver7Days > 0 && (
              <Link
                href="/admin/orders?status=CANCELLED"
                className="rounded-lg bg-white border border-amber-200 px-3 py-2 font-semibold text-amber-800 hover:bg-amber-50"
              >
                {data.attention.pendingOriginalRefundsOver7Days} Original Refunds Pending &gt; 7 Days
              </Link>
            )}
            {data.attention.autoWalletInsufficientCancelled > 0 && (
              <Link
                href="/admin/orders?status=CANCELLED"
                className="rounded-lg bg-white border border-rose-200 px-3 py-2 font-semibold text-rose-800 hover:bg-rose-100"
              >
                {data.attention.autoWalletInsufficientCancelled} Auto-Cancelled (Wallet Changed)
              </Link>
            )}
          </div>
        </section>
      )}

      {/* C. Stat Cards */}
      <section aria-label="Key store metrics" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {/* 1. Sales (after discounts) */}
        <Link
          href="/admin/orders"
          className="rounded-xl border border-[#E8E2D9] bg-white p-5 shadow-sm hover:border-[#C9A24B] transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-600">Sales (after discounts)</span>
            <InfoTooltip text="Total order value after all discounts and fees, excluding cancelled, RTO (returned to origin), and test orders." />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#0F2A1D] tabular-nums">
            {formatPrice(data.kpis.salesNet.value)}
          </p>
          <p className="mt-0.5 text-xs text-gray-500">Valid orders only (excludes cancelled & test)</p>
          <div className="mt-2">
            <DeltaBadge {...data.kpis.salesNet} periodLabel={periodLabel} />
          </div>
        </Link>

        {/* 2. Delivered Revenue */}
        <Link
          href="/admin/orders?status=DELIVERED"
          className="rounded-xl border border-[#E8E2D9] bg-white p-5 shadow-sm hover:border-[#C9A24B] transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-600">Delivered revenue</span>
            <InfoTooltip text="Money actually earned from orders marked as Delivered (excludes test orders)." />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#0F2A1D] tabular-nums">
            {formatPrice(data.kpis.deliveredRevenue.value)}
          </p>
          <p className="mt-0.5 text-xs text-gray-500">Money actually earned on delivered orders</p>
          <div className="mt-2">
            <DeltaBadge {...data.kpis.deliveredRevenue} periodLabel={periodLabel} />
          </div>
        </Link>

        {/* 3. Orders */}
        <Link
          href="/admin/orders"
          className="rounded-xl border border-[#E8E2D9] bg-white p-5 shadow-sm hover:border-[#C9A24B] transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-600">Orders</span>
            <InfoTooltip text="Count of valid non-test orders placed in this period, excluding cancelled, RTO, and returned orders." />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#0F2A1D] tabular-nums">
            {data.kpis.ordersCount.value}
          </p>
          <p className="mt-0.5 text-xs text-gray-500">Excludes cancelled, RTO and test orders</p>
          <div className="mt-2">
            <DeltaBadge {...data.kpis.ordersCount} periodLabel={periodLabel} />
          </div>
        </Link>

        {/* 4. Average Order Value */}
        <Link
          href="/admin/orders"
          className="rounded-xl border border-[#E8E2D9] bg-white p-5 shadow-sm hover:border-[#C9A24B] transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-600">Average order value</span>
            <InfoTooltip text="Sales (after discounts) divided by valid non-cancelled, non-test orders." />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#0F2A1D] tabular-nums">
            {formatPrice(data.kpis.aov.value)}
          </p>
          <p className="mt-0.5 text-xs text-gray-500">Average of orders not cancelled</p>
          <div className="mt-2">
            <DeltaBadge {...data.kpis.aov} periodLabel={periodLabel} />
          </div>
        </Link>

        {/* 5. Prepaid vs COD Split */}
        <Link
          href="/admin/payments"
          className="rounded-xl border border-[#E8E2D9] bg-white p-5 shadow-sm hover:border-[#C9A24B] transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-600">Prepaid vs COD split</span>
            <InfoTooltip text="COD means Cash on Delivery. Prepaid means paid online via UPI, Card, or Netbanking." />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#0F2A1D] tabular-nums">
            {data.kpis.prepaidSplit.prepaidShare}% Prepaid
          </p>
          <p className="mt-0.5 text-xs text-gray-500">
            {data.kpis.prepaidSplit.prepaidCount} prepaid · {data.kpis.prepaidSplit.codCount} COD (cash on delivery)
          </p>
        </Link>

        {/* 6. Orders to Pack and Ship */}
        <Link
          href="/admin/orders?status=PLACED"
          className="rounded-xl border border-[#E8E2D9] bg-white p-5 shadow-sm hover:border-[#C9A24B] transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-600">Orders to pack and ship</span>
            <InfoTooltip text="Orders in Placed, Confirmed, or Packed status within this date range." />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#0F2A1D] tabular-nums">
            {data.kpis.toPackAndShipCount}
          </p>
          <p className="mt-0.5 text-xs text-gray-500">Placed, confirmed, or packed awaiting dispatch</p>
        </Link>

        {/* 7. Delivered / Cancelled / Returned (RTO) */}
        <Link
          href="/admin/returns"
          className="rounded-xl border border-[#E8E2D9] bg-white p-5 shadow-sm hover:border-[#C9A24B] transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-600">
              Delivered, Cancelled or RTO
            </span>
            <InfoTooltip text="RTO means Returned to Origin — courier could not deliver and is returning the parcel." />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#0F2A1D] tabular-nums">
            {data.kpis.fulfillmentOutcome.deliveredCount} Delivered
          </p>
          <p className="mt-0.5 text-xs text-gray-500">
            {data.kpis.fulfillmentOutcome.cancelledCount} cancelled · {data.kpis.fulfillmentOutcome.rtoReturnedCount} returned to us (RTO)
          </p>
        </Link>

        {/* 8. New Customers */}
        <Link
          href="/admin/customers"
          className="rounded-xl border border-[#E8E2D9] bg-white p-5 shadow-sm hover:border-[#C9A24B] transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-600">New customers</span>
            <InfoTooltip text="New customer accounts created in the selected date range." />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#0F2A1D] tabular-nums">
            {data.kpis.newCustomers.value}
          </p>
          <p className="mt-0.5 text-xs text-gray-500">Accounts registered in selected period</p>
          <div className="mt-2">
            <DeltaBadge {...data.kpis.newCustomers} periodLabel={periodLabel} />
          </div>
        </Link>

        {/* 9. Customers Logged In Today */}
        <Link
          href="/admin/customers"
          className="rounded-xl border border-[#E8E2D9] bg-white p-5 shadow-sm hover:border-[#C9A24B] transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-600">Customers logged in today</span>
            <InfoTooltip text="Unique customers who signed in today (IST)." />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#0F2A1D] tabular-nums">
            {data.kpis.loginsToday}
          </p>
          <p className="mt-0.5 text-xs text-gray-500">Unique shoppers active today (IST)</p>
        </Link>

        {/* 10. Influencers Card + Alerts */}
        <Link
          href="/admin/influencers"
          className="rounded-xl border border-[#E8E2D9] bg-white p-5 shadow-sm hover:border-[#C9A24B] transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-600">Influencers</span>
            <InfoTooltip text="Active creators, codes not yet set up, and codes expiring within 3 days." />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#0F2A1D] tabular-nums">
            {data.kpis.influencers.totalCount}
          </p>
          <p className="mt-0.5 text-xs text-gray-500">
            {data.kpis.influencers.notSetUpCount > 0 ||
            data.kpis.influencers.expiringIn3DaysCount > 0 ? (
              <span className="font-semibold text-amber-800">
                {data.kpis.influencers.notSetUpCount} not set up ·{" "}
                {data.kpis.influencers.expiringIn3DaysCount} ending in 3 days
              </span>
            ) : (
              "All creator codes configured and healthy"
            )}
          </p>
        </Link>

        {/* 11. Wallet Credit Issued & Used */}
        <Link
          href="/admin/customers"
          className="rounded-xl border border-[#E8E2D9] bg-white p-5 shadow-sm hover:border-[#C9A24B] transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-600">Wallet credit issued / used</span>
            <InfoTooltip text="Store credit issued (refunds & adjustments) vs redeemed in the selected period." />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#0F2A1D] tabular-nums">
            {formatPrice(data.kpis.wallet?.creditIssued || 0)}
          </p>
          <p className="mt-0.5 text-xs text-gray-500">
            Issued · {formatPrice(data.kpis.wallet?.creditUsed || 0)} used in period
          </p>
        </Link>
      </section>

      {/* D. Sales Breakdown */}
      <section className="rounded-xl border border-[#E8E2D9] bg-white p-5 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-[#0F2A1D]">Sales Breakdown</h2>
            <p className="text-xs text-gray-500">
              How net sales is calculated for valid orders in this period
            </p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 tabular-nums">
          <div className="rounded-lg bg-[#FAF7F2] p-3.5">
            <p className="text-[11px] font-medium text-gray-600">Gross sales</p>
            <p className="mt-1 text-lg font-bold text-[#0F2A1D]">
              {formatPrice(data.salesBreakdown.grossSales)}
            </p>
          </div>
          <div className="rounded-lg bg-[#FAF7F2] p-3.5">
            <p className="text-[11px] font-medium text-gray-600">Minus discounts & coupons</p>
            <p className="mt-1 text-lg font-bold text-rose-700">
              - {formatPrice(data.salesBreakdown.discountsAndCoupons)}
            </p>
          </div>
          <div className="rounded-lg bg-[#FAF7F2] p-3.5">
            <p className="text-[11px] font-medium text-gray-600">Plus delivery & COD fees</p>
            <p className="mt-1 text-lg font-bold text-emerald-700">
              + {formatPrice(data.salesBreakdown.deliveryAndCodFees)}
            </p>
          </div>
          <div className="rounded-lg border border-[#C9A24B]/40 bg-[#FAF7F2] p-3.5">
            <p className="text-[11px] font-semibold text-[#0F2A1D]">Equals net sales</p>
            <p className="mt-1 text-lg font-bold text-[#0F2A1D]">
              {formatPrice(data.salesBreakdown.netSales)}
            </p>
          </div>
        </div>
      </section>

      {/* E. Recharts Visualizations */}
      <DashboardCharts charts={data.charts} />

      {/* F. Lists */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* 1. Latest Orders */}
        <div className="rounded-xl border border-[#E8E2D9] bg-white p-5 shadow-sm lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-[#0F2A1D]">Latest Orders</h3>
              <p className="text-xs text-gray-500">Most recent orders placed on the store</p>
            </div>
            <Link
              href="/admin/orders"
              className="text-xs font-semibold text-[#2E6F40] hover:underline"
            >
              View all
            </Link>
          </div>

          {data.lists.recentOrders.length === 0 ? (
            <div className="rounded-lg bg-[#FAF7F2] p-6 text-center text-xs text-gray-500">
              No orders yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#E8E2D9] text-gray-500">
                  <tr>
                    <th className="py-2 pr-3 font-semibold">Order</th>
                    <th className="py-2 pr-3 font-semibold">Customer</th>
                    <th className="py-2 pr-3 font-semibold">Status</th>
                    <th className="py-2 pr-3 font-semibold">Payment</th>
                    <th className="py-2 text-right font-semibold">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {data.lists.recentOrders.map((ord) => (
                    <tr key={ord.id} className="hover:bg-[#FAF7F2]/70">
                      <td className="py-2.5 pr-3 font-semibold text-[#0F2A1D]">
                        <div className="flex items-center gap-1.5">
                          <Link href={`/admin/orders/${ord.id}`} className="hover:underline">
                            #{ord.orderNumber}
                          </Link>
                          {ord.isTest && (
                            <span className="rounded bg-purple-100 px-1.5 py-0.5 text-[9px] font-bold uppercase text-purple-800">
                              Test
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-2.5 pr-3 text-gray-700">{ord.customerName}</td>
                      <td className="py-2.5 pr-3">
                        <span className="rounded-full bg-[#FAF7F2] border border-[#E8E2D9] px-2 py-0.5 text-[10px] font-semibold text-[#0F2A1D]">
                          {STATUS_DISPLAY_LABELS[ord.status] || ord.status}
                        </span>
                      </td>
                      <td className="py-2.5 pr-3 text-gray-600">{ord.paymentMode}</td>
                      <td className="py-2.5 text-right font-bold text-[#0F2A1D] tabular-nums">
                        {formatPrice(ord.total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Right Column: Low Stock + COD Pending with Courier */}
        <div className="space-y-5">
          {/* 2. Low Stock Alerts */}
          <div className="rounded-xl border border-[#E8E2D9] bg-white p-5 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Package className="h-4 w-4 text-amber-600" />
                <h3 className="text-sm font-bold text-[#0F2A1D]">Low Stock Alerts</h3>
              </div>
              <Link href="/admin/stock" className="text-xs font-semibold text-[#2E6F40] hover:underline">
                Manage
              </Link>
            </div>

            {data.lists.lowStockAlerts.length === 0 ? (
              <p className="rounded-lg bg-emerald-50 p-3 text-xs text-emerald-800">
                All published products have healthy stock levels.
              </p>
            ) : (
              <div className="space-y-2">
                {data.lists.lowStockAlerts.map((item) => (
                  <Link
                    key={item.variantId}
                    href={`/admin/products/${item.productId}`}
                    className="flex items-center justify-between gap-2 rounded-lg border border-[#E8E2D9] px-3 py-2 text-xs hover:bg-[#FAF7F2]"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-[#0F2A1D]">{item.name}</p>
                      <p className="text-[10px] text-gray-500">{item.size}</p>
                    </div>
                    <span
                      className={cn(
                        "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold tabular-nums",
                        item.stock <= 0
                          ? "bg-rose-100 text-rose-800"
                          : "bg-amber-100 text-amber-800"
                      )}
                    >
                      {item.stock <= 0 ? "Out of stock" : `${item.stock} left`}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* 3. COD Cash Pending with Courier */}
          <div className="rounded-xl border border-[#E8E2D9] bg-white p-5 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Wallet className="h-4 w-4 text-[#0F2A1D]" />
                <h3 className="text-sm font-bold text-[#0F2A1D]">
                  COD Cash Pending with Courier
                </h3>
              </div>
              <Link href="/admin/payments" className="text-xs font-semibold text-[#2E6F40] hover:underline">
                Settle
              </Link>
            </div>

            <div className="mb-3 rounded-lg bg-[#FAF7F2] p-3">
              <p className="text-[11px] text-gray-600">
                Cash on delivery orders shipped or delivered, awaiting remittance
              </p>
              <p className="mt-1 text-lg font-bold text-[#0F2A1D] tabular-nums">
                {formatPrice(data.lists.codPendingCourier.totalAmount)} ·{" "}
                <span className="text-xs font-medium text-gray-600">
                  {data.lists.codPendingCourier.count} order
                  {data.lists.codPendingCourier.count === 1 ? "" : "s"}
                </span>
              </p>
            </div>

            {data.lists.codPendingCourier.orders.length === 0 ? (
              <p className="text-xs text-gray-500">No COD cash pending with couriers.</p>
            ) : (
              <div className="space-y-1.5">
                {data.lists.codPendingCourier.orders.slice(0, 4).map((o) => (
                  <Link
                    key={o.id}
                    href={`/admin/orders/${o.id}`}
                    className="flex items-center justify-between rounded-lg border border-[#E8E2D9] px-3 py-2 text-xs hover:bg-[#FAF7F2]"
                  >
                    <span className="font-medium text-[#0F2A1D]">
                      #{o.orderNumber} · {o.courier || "Courier"}
                    </span>
                    <span className="font-bold text-[#0F2A1D] tabular-nums">
                      {formatPrice(o.total)}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
