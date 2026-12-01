"use client";

import React, { useMemo, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { Copy, Check, Share2, Sparkles, Clock, ArrowLeft, ArrowRight } from "lucide-react";
import { cn, formatPrice } from "@/lib/utils";
import { formatISTDate } from "@/lib/admin/dateRange";
import { CODE_STATUS_LABELS, type InfluencerCodeStatus } from "@/lib/influencers";

export interface AffiliateCodeDto {
  id: string;
  name: string;
  code: string;
  slug: string;
  status: InfluencerCodeStatus;
  startsAt: string;
  endsAt: string;
  clicks: number;
  orders: number;
  sales: number;
  waitingCommission: number;
  readyCommission: number;
  paidCommission: number;
}

export interface AffiliateOrderDto {
  id: string;
  orderNumber: string;
  date: string;
  city: string;
  amount: number;
  status: string;
  code: string;
}

export interface AffiliatePayoutDto {
  id: string;
  date: string;
  amount: number;
  referenceNumber: string;
}

interface AffiliateViewProps {
  hasInfluencer: boolean;
  codes: AffiliateCodeDto[];
  orders: AffiliateOrderDto[];
  payouts: AffiliatePayoutDto[];
  dailySeries: Array<{ date: string; clicks: number; orders: number }>;
}

const STATUS_STYLES: Record<InfluencerCodeStatus, string> = {
  NOT_STARTED: "bg-blue-100 text-blue-800",
  ACTIVE: "bg-emerald-100 text-emerald-800",
  EXPIRED: "bg-rose-100 text-rose-800",
  PAUSED: "bg-amber-100 text-amber-900",
};

export function AffiliateView({
  hasInfluencer,
  codes,
  orders,
  payouts,
  dailySeries,
}: AffiliateViewProps) {
  const [selectedCodeId, setSelectedCodeId] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [rangeDays, setRangeDays] = useState<7 | 30 | 90>(30);

  const selectedCode = useMemo(
    () => codes.find((c) => c.id === selectedCodeId) || null,
    [codes, selectedCodeId]
  );

  const filteredOrders = useMemo(() => {
    const cutoff = Date.now() - rangeDays * 86400000;
    return orders.filter((o) => {
      if (new Date(o.date).getTime() < cutoff) return false;
      if (selectedCode && o.code !== selectedCode.code) return false;
      return true;
    });
  }, [orders, rangeDays, selectedCode]);

  const filteredSeries = useMemo(() => {
    return dailySeries.slice(-rangeDays);
  }, [dailySeries, rangeDays]);

  const totals = useMemo(
    () =>
      codes.reduce(
        (acc, c) => ({
          clicks: acc.clicks + c.clicks,
          orders: acc.orders + c.orders,
          sales: acc.sales + c.sales,
          waiting: acc.waiting + c.waitingCommission,
          ready: acc.ready + c.readyCommission,
          paid: acc.paid + c.paidCommission,
        }),
        { clicks: 0, orders: 0, sales: 0, waiting: 0, ready: 0, paid: 0 }
      ),
    [codes]
  );

  if (!hasInfluencer) {
    return (
      <div className="rounded-2xl border border-line bg-white p-8 text-center space-y-2">
        <p className="text-base font-bold text-ink">Affiliate Portal</p>
        <p className="text-xs text-muted">
          You are not enrolled in the OZELIS creator program yet.
        </p>
      </div>
    );
  }

  const handleCopy = (key: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const handleWhatsAppShare = (c: AffiliateCodeDto) => {
    const url =
      typeof window !== "undefined" ? `${window.location.origin}/r/${c.slug}` : `/r/${c.slug}`;
    const msg = encodeURIComponent(
      `Use my OZELIS code ${c.code} for savings on clean botanical skincare: ${url}`
    );
    window.open(`https://wa.me/?text=${msg}`, "_blank", "noopener,noreferrer");
  };

  if (codes.length === 0) {
    return (
      <div className="rounded-2xl border border-line bg-white p-10 text-center space-y-3">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F7F5F3] text-[#162B1F]">
          <Clock className="h-6 w-6" />
        </div>
        <h1 className="font-heading text-xl font-bold text-ink">Affiliate Dashboard</h1>
        <p className="text-sm text-muted max-w-md mx-auto">
          Your code is being prepared. We will notify you when it is ready.
        </p>
      </div>
    );
  }

  // Inner Code Detail View
  if (selectedCode) {
    const shareUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}/r/${selectedCode.slug}`
        : `/r/${selectedCode.slug}`;
    const isExpired = selectedCode.status === "EXPIRED";
    const canShare = selectedCode.status === "ACTIVE";

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setSelectedCodeId(null)}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-line bg-white px-4 text-xs font-semibold text-ink hover:bg-[#F7F5F3]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to All Codes</span>
          </button>

          <div className="flex items-center gap-1 rounded-xl border border-line bg-white p-1">
            {([7, 30, 90] as const).map((days) => (
              <button
                key={days}
                type="button"
                onClick={() => setRangeDays(days)}
                className={cn(
                  "min-h-[38px] rounded-lg px-3 text-xs font-semibold transition-colors",
                  rangeDays === days ? "bg-[#162B1F] text-white" : "text-muted hover:text-ink"
                )}
              >
                Last {days} days
              </button>
            ))}
          </div>
        </div>

        {/* Selected Code Detail Card */}
        <div className="rounded-2xl border border-line bg-white p-5 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xl font-bold text-ink">{selectedCode.code}</span>
                <span
                  className={cn(
                    "rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase",
                    STATUS_STYLES[selectedCode.status]
                  )}
                >
                  {CODE_STATUS_LABELS[selectedCode.status]}
                </span>
              </div>
              <p className="text-xs font-medium text-ink">{selectedCode.name}</p>
              <p className="text-[11px] text-muted">
                {selectedCode.status === "NOT_STARTED" &&
                  `Starts on ${formatISTDate(selectedCode.startsAt)}`}
                {selectedCode.status === "EXPIRED" &&
                  `Ended on ${formatISTDate(selectedCode.endsAt)}`}
                {selectedCode.status === "PAUSED" && "Paused by admin"}
                {selectedCode.status === "ACTIVE" &&
                  `Active ${formatISTDate(selectedCode.startsAt)} – ${formatISTDate(
                    selectedCode.endsAt
                  )}`}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={!canShare}
                onClick={() => handleCopy(`code-${selectedCode.id}`, selectedCode.code)}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-line bg-[#F7F5F3] px-3.5 text-xs font-semibold text-ink disabled:opacity-40"
              >
                {copiedKey === `code-${selectedCode.id}` ? (
                  <Check className="h-3.5 w-3.5 text-emerald-700" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                <span>Copy Code</span>
              </button>
              <button
                type="button"
                disabled={!canShare}
                onClick={() => handleCopy(`link-${selectedCode.id}`, shareUrl)}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-line bg-[#F7F5F3] px-3.5 text-xs font-semibold text-ink disabled:opacity-40"
              >
                {copiedKey === `link-${selectedCode.id}` ? (
                  <Check className="h-3.5 w-3.5 text-emerald-700" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                <span>Copy Link</span>
              </button>
              <button
                type="button"
                disabled={isExpired || !canShare}
                onClick={() => handleWhatsAppShare(selectedCode)}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#162B1F] px-3.5 text-xs font-semibold text-white disabled:opacity-40"
              >
                <Share2 className="h-3.5 w-3.5" />
                <span>WhatsApp</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6 border-t border-line pt-4">
            <div className="rounded-xl bg-[#F7F5F3] p-3">
              <p className="text-[11px] font-semibold text-ink">Clicks</p>
              <p className="text-lg font-bold text-ink tabular-nums">{selectedCode.clicks}</p>
              <p className="text-[10px] text-muted">Unique visits from your link.</p>
            </div>
            <div className="rounded-xl bg-[#F7F5F3] p-3">
              <p className="text-[11px] font-semibold text-ink">Orders</p>
              <p className="text-lg font-bold text-ink tabular-nums">{selectedCode.orders}</p>
              <p className="text-[10px] text-muted">Valid orders using your code.</p>
            </div>
            <div className="rounded-xl bg-[#F7F5F3] p-3">
              <p className="text-[11px] font-semibold text-ink">Sales Brought</p>
              <p className="text-lg font-bold text-ink tabular-nums">
                {formatPrice(selectedCode.sales)}
              </p>
              <p className="text-[10px] text-muted">Total revenue from your orders.</p>
            </div>
            <div className="rounded-xl bg-amber-50/70 border border-amber-200 p-3">
              <p className="text-[11px] font-semibold text-amber-900">
                Waiting (return period not over)
              </p>
              <p className="text-lg font-bold text-amber-900 tabular-nums">
                {formatPrice(selectedCode.waitingCommission)}
              </p>
              <p className="text-[10px] text-amber-800">Approved 7 days after delivery.</p>
            </div>
            <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 p-3">
              <p className="text-[11px] font-semibold text-emerald-900">Ready to be paid</p>
              <p className="text-lg font-bold text-emerald-900 tabular-nums">
                {formatPrice(selectedCode.readyCommission)}
              </p>
              <p className="text-[10px] text-emerald-800">Cleared for your next payout.</p>
            </div>
            <div className="rounded-xl bg-[#F7F5F3] p-3">
              <p className="text-[11px] font-semibold text-ink">Paid</p>
              <p className="text-lg font-bold text-ink tabular-nums">
                {formatPrice(selectedCode.paidCommission)}
              </p>
              <p className="text-[10px] text-muted">Already sent to your account.</p>
            </div>
          </div>
        </div>

        {/* Chart */}
        <div className="rounded-2xl border border-line bg-white p-5">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="h-4 w-4 text-[#C9A24B]" />
            <h2 className="text-sm font-bold text-ink">Daily Clicks & Orders</h2>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={filteredSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EEF2EF" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#6B7280" }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#6B7280" }} />
                <Tooltip />
                <Bar dataKey="clicks" name="Clicks" fill="#CBD5E1" radius={[4, 4, 0, 0]} />
                <Bar dataKey="orders" name="Orders" fill="#162B1F" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Orders for selected code */}
        <div className="rounded-2xl border border-line bg-white overflow-x-auto">
          <div className="border-b border-line px-5 py-3.5">
            <h2 className="text-sm font-bold text-ink">
              Orders for {selectedCode.code} ({filteredOrders.length})
            </h2>
          </div>
          <table className="w-full text-left text-xs">
            <thead className="border-b border-line bg-[#F7F5F3] text-muted">
              <tr>
                <th className="py-2.5 px-4 font-semibold">Order #</th>
                <th className="py-2.5 px-4 font-semibold">Date</th>
                <th className="py-2.5 px-4 font-semibold">City</th>
                <th className="py-2.5 px-4 font-semibold">Status</th>
                <th className="py-2.5 px-4 font-semibold text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-muted">
                    No orders for this code in the selected period.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((o) => (
                  <tr key={o.id}>
                    <td className="py-2.5 px-4 font-semibold text-ink">#{o.orderNumber}</td>
                    <td className="py-2.5 px-4 text-muted">{formatISTDate(o.date)}</td>
                    <td className="py-2.5 px-4 text-ink">{o.city}</td>
                    <td className="py-2.5 px-4">{o.status}</td>
                    <td className="py-2.5 px-4 text-right font-bold tabular-nums">
                      {formatPrice(o.amount)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // Main Affiliate Overview: History Table of Codes + Summary KPIs + Payout History
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-ink">Affiliate Dashboard</h1>
        <p className="text-xs text-muted">
          Click any code below to view its detailed metrics, share links, and order history.
        </p>
      </div>

      {/* Overall Summary Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        <div className="rounded-xl border border-line bg-white p-3.5">
          <p className="text-[11px] font-semibold text-muted">Total Clicks</p>
          <p className="mt-1 text-lg font-bold text-ink tabular-nums">{totals.clicks}</p>
        </div>
        <div className="rounded-xl border border-line bg-white p-3.5">
          <p className="text-[11px] font-semibold text-muted">Total Orders</p>
          <p className="mt-1 text-lg font-bold text-ink tabular-nums">{totals.orders}</p>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5">
          <p className="text-[11px] font-semibold text-amber-900">Waiting Commission</p>
          <p className="mt-1 text-lg font-bold text-amber-900 tabular-nums">
            {formatPrice(totals.waiting)}
          </p>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5">
          <p className="text-[11px] font-semibold text-emerald-900">Ready to be Paid</p>
          <p className="mt-1 text-lg font-bold text-emerald-900 tabular-nums">
            {formatPrice(totals.ready)}
          </p>
        </div>
        <div className="rounded-xl border border-line bg-white p-3.5">
          <p className="text-[11px] font-semibold text-muted">Paid</p>
          <p className="mt-1 text-lg font-bold text-ink tabular-nums">
            {formatPrice(totals.paid)}
          </p>
        </div>
      </div>

      {/* Codes History Table */}
      <div className="rounded-2xl border border-line bg-white overflow-x-auto">
        <div className="border-b border-line px-5 py-3.5">
          <h2 className="text-sm font-bold text-ink">Your Campaign Codes ({codes.length})</h2>
        </div>
        <table className="w-full text-left text-xs">
          <thead className="border-b border-line bg-[#F7F5F3] text-muted">
            <tr>
              <th className="py-3 px-4 font-semibold">Code</th>
              <th className="py-3 px-4 font-semibold">Campaign</th>
              <th className="py-3 px-4 font-semibold">Status</th>
              <th className="py-3 px-4 font-semibold">Dates</th>
              <th className="py-3 px-4 font-semibold text-right">Clicks</th>
              <th className="py-3 px-4 font-semibold text-right">Orders</th>
              <th className="py-3 px-4 font-semibold text-right">Sales</th>
              <th className="py-3 px-4 font-semibold text-right">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {codes.map((c) => (
              <tr
                key={c.id}
                onClick={() => setSelectedCodeId(c.id)}
                className="cursor-pointer hover:bg-[#F7F5F3]/70 transition-colors"
              >
                <td className="py-3 px-4 font-mono font-bold text-ink">{c.code}</td>
                <td className="py-3 px-4 font-medium text-ink">{c.name}</td>
                <td className="py-3 px-4">
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase",
                      STATUS_STYLES[c.status]
                    )}
                  >
                    {CODE_STATUS_LABELS[c.status]}
                  </span>
                </td>
                <td className="py-3 px-4 text-[11px] text-muted">
                  {formatISTDate(c.startsAt)} – {formatISTDate(c.endsAt)}
                </td>
                <td className="py-3 px-4 text-right tabular-nums">{c.clicks}</td>
                <td className="py-3 px-4 text-right tabular-nums">{c.orders}</td>
                <td className="py-3 px-4 text-right font-semibold tabular-nums">
                  {formatPrice(c.sales)}
                </td>
                <td className="py-3 px-4 text-right">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedCodeId(c.id);
                    }}
                    className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-line bg-white px-3 text-xs font-semibold text-ink hover:bg-[#F7F5F3]"
                  >
                    <span>View</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Payout History Table */}
      <div className="rounded-2xl border border-line bg-white overflow-x-auto">
        <div className="border-b border-line px-5 py-3.5">
          <h2 className="text-sm font-bold text-ink">Payout History</h2>
        </div>
        <table className="w-full text-left text-xs">
          <thead className="border-b border-line bg-[#F7F5F3] text-muted">
            <tr>
              <th className="py-2.5 px-4 font-semibold">Date</th>
              <th className="py-2.5 px-4 font-semibold">Reference Number</th>
              <th className="py-2.5 px-4 font-semibold text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {payouts.length === 0 ? (
              <tr>
                <td colSpan={3} className="py-6 text-center text-muted">
                  No payouts sent yet.
                </td>
              </tr>
            ) : (
              payouts.map((p) => (
                <tr key={p.id}>
                  <td className="py-2.5 px-4 text-muted">{formatISTDate(p.date)}</td>
                  <td className="py-2.5 px-4 font-mono font-semibold text-ink">
                    {p.referenceNumber}
                  </td>
                  <td className="py-2.5 px-4 text-right font-bold text-ink tabular-nums">
                    {formatPrice(p.amount)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
