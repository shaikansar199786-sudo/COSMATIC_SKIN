"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import {
  ArrowLeft,
  Plus,
  Copy,
  Check,
  QrCode,
  Pause,
  Play,
  CalendarPlus,
  Edit,
  Trash2,
  X,
  CheckCircle2,
  Wallet,
} from "lucide-react";
import { cn, formatPrice } from "@/lib/utils";
import {
  CODE_STATUS_LABELS,
  suggestCodeFromName,
  type InfluencerCodeStatus,
} from "@/lib/influencers";
import { formatISTDate, formatISTDateTime } from "@/lib/admin/dateRange";

const STATUS_STYLES: Record<InfluencerCodeStatus, string> = {
  NOT_STARTED: "bg-blue-100 text-blue-800",
  ACTIVE: "bg-emerald-100 text-emerald-800",
  EXPIRED: "bg-rose-100 text-rose-800",
  PAUSED: "bg-amber-100 text-amber-900",
};

export function InfluencerDetailView({ influencerId }: { influencerId: string }) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [qrCodeLabel, setQrCodeLabel] = useState<string>("");

  // Create / Edit Code modal
  const [codeModalOpen, setCodeModalOpen] = useState(false);
  const [editingCode, setEditingCode] = useState<any>(null);
  const [codeForm, setCodeForm] = useState({
    name: "",
    code: "",
    startsAt: "",
    endsAt: "",
    customerDiscountType: "PERCENT" as "PERCENT" | "FLAT",
    customerDiscountValue: "10",
    commissionType: "PERCENT" as "PERCENT" | "FLAT",
    commissionValue: "10",
    minOrder: "",
    usageLimit: "",
  });
  const [codeError, setCodeError] = useState<string | null>(null);
  const [savingCode, setSavingCode] = useState(false);

  // Payout confirmation modal
  const [payoutModalOpen, setPayoutModalOpen] = useState(false);
  const [payoutRef, setPayoutRef] = useState("");
  const [payoutNote, setPayoutNote] = useState("");
  const [payoutConfirmed, setPayoutConfirmed] = useState(false);
  const [paying, setPaying] = useState(false);
  const [payoutError, setPayoutError] = useState<string | null>(null);

  const loadDetail = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/influencers/${influencerId}`, { cache: "no-store" });
      if (res.ok) {
        const json = await res.json();
        setData(json);
      }
    } finally {
      setLoading(false);
    }
  }, [influencerId]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  const handleCopy = (key: string, value: string) => {
    navigator.clipboard.writeText(value);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const openQr = async (slug: string, label: string) => {
    const link = `${window.location.origin}/r/${slug}`;
    const url = await QRCode.toDataURL(link, { width: 260, margin: 2 });
    setQrCodeLabel(label);
    setQrDataUrl(url);
  };

  const openCreateCode = () => {
    const now = new Date();
    const in30 = new Date(now.getTime() + 30 * 86400000);
    const toLocalInput = (d: Date) =>
      new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);

    setEditingCode(null);
    setCodeForm({
      name: "",
      code: suggestCodeFromName(data?.influencer?.name || "OZELIS"),
      startsAt: toLocalInput(now),
      endsAt: toLocalInput(in30),
      customerDiscountType: "PERCENT",
      customerDiscountValue: "10",
      commissionType: "PERCENT",
      commissionValue: "10",
      minOrder: "",
      usageLimit: "",
    });
    setCodeError(null);
    setCodeModalOpen(true);
  };

  const openEditCode = (c: any) => {
    const toLocalInput = (iso: string) => {
      const d = new Date(iso);
      return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
    };
    setEditingCode(c);
    setCodeForm({
      name: c.name,
      code: c.code,
      startsAt: toLocalInput(c.startsAt),
      endsAt: toLocalInput(c.endsAt),
      customerDiscountType: c.customerDiscountType,
      customerDiscountValue: String(c.customerDiscountValue),
      commissionType: c.commissionType,
      commissionValue: String(c.commissionValue),
      minOrder: c.minOrder ? String(c.minOrder) : "",
      usageLimit: c.usageLimit ? String(c.usageLimit) : "",
    });
    setCodeError(null);
    setCodeModalOpen(true);
  };

  const handleSaveCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setCodeError(null);
    setSavingCode(true);
    try {
      const payload = {
        name: codeForm.name,
        code: codeForm.code.toUpperCase(),
        startsAt: codeForm.startsAt,
        endsAt: codeForm.endsAt,
        customerDiscountType: codeForm.customerDiscountType,
        customerDiscountValue: Number(codeForm.customerDiscountValue),
        commissionType: codeForm.commissionType,
        commissionValue: Number(codeForm.commissionValue),
        minOrder: codeForm.minOrder ? Number(codeForm.minOrder) : null,
        usageLimit: codeForm.usageLimit ? Number(codeForm.usageLimit) : null,
      };

      const url = editingCode
        ? `/api/admin/influencers/${influencerId}/codes/${editingCode.id}`
        : `/api/admin/influencers/${influencerId}/codes`;
      const method = editingCode ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        setCodeError(json.error || "Could not save code.");
        return;
      }
      setCodeModalOpen(false);
      await loadDetail();
    } catch {
      setCodeError("Network error saving code.");
    } finally {
      setSavingCode(false);
    }
  };

  const handlePauseToggle = async (c: any) => {
    await fetch(`/api/admin/influencers/${influencerId}/codes/${c.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isPaused: !c.isPaused }),
    });
    await loadDetail();
  };

  const handleExtend7Days = async (c: any) => {
    const nextEnd = new Date(new Date(c.endsAt).getTime() + 7 * 86400000).toISOString();
    await fetch(`/api/admin/influencers/${influencerId}/codes/${c.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ endsAt: nextEnd }),
    });
    await loadDetail();
  };

  const handleDeleteCode = async (c: any) => {
    if (!confirm(`Delete code "${c.code}"? This cannot be undone.`)) return;
    const res = await fetch(`/api/admin/influencers/${influencerId}/codes/${c.id}`, {
      method: "DELETE",
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      alert(json.error || "Failed to delete code.");
      return;
    }
    await loadDetail();
  };

  const handleApprovePending = async () => {
    await fetch(`/api/admin/influencers/${influencerId}/payouts`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "APPROVE_PENDING" }),
    });
    await loadDetail();
  };

  const handleConfirmPayout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payoutConfirmed) {
      setPayoutError("Please tick the confirmation checkbox.");
      return;
    }
    setPaying(true);
    setPayoutError(null);
    try {
      const approvedIds = (data?.orders || [])
        .filter((o: any) => o.commissionStatus === "APPROVED")
        .map((o: any) => o.id);
      const res = await fetch(`/api/admin/influencers/${influencerId}/payouts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "MARK_PAID",
          influencerOrderIds: approvedIds,
          referenceNumber: payoutRef,
          note: payoutNote,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setPayoutError(json.error || "Payout failed.");
        return;
      }
      setPayoutModalOpen(false);
      setPayoutRef("");
      setPayoutNote("");
      setPayoutConfirmed(false);
      await loadDetail();
    } finally {
      setPaying(false);
    }
  };

  if (loading || !data) {
    return (
      <div className="py-16 text-center text-xs text-slate-500">
        Loading influencer profile...
      </div>
    );
  }

  const { influencer, codes, totals, orders, payouts, dailyChart } = data;
  const approvedOrders = orders.filter((o: any) => o.commissionStatus === "APPROVED");
  const pendingDeliveredCount = orders.filter(
    (o: any) => o.commissionStatus === "PENDING" && o.orderStatus === "DELIVERED"
  ).length;

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-4">
        <div className="space-y-1">
          <Link
            href="/admin/influencers"
            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-[#0F2A1D]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Influencers</span>
          </Link>
          <h1 className="font-heading text-2xl font-bold text-[#0F2A1D]">
            {influencer.name}
          </h1>
          <p className="text-xs text-slate-500">
            {influencer.phone} · {influencer.email}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={openCreateCode}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#0F2A1D] px-4 text-xs font-semibold text-white hover:bg-black"
          >
            <Plus className="h-4 w-4" />
            <span>{codes.length === 0 ? "Set up code" : "Add another code"}</span>
          </button>
        </div>
      </div>

      {/* Overall KPIs */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-[11px] font-semibold text-slate-500">Total Clicks</p>
          <p className="mt-1 text-xl font-bold text-[#0F2A1D] tabular-nums">{totals.clicks}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-[11px] font-semibold text-slate-500">Valid Orders</p>
          <p className="mt-1 text-xl font-bold text-[#0F2A1D] tabular-nums">{totals.orders}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-[11px] font-semibold text-slate-500">Total Sales</p>
          <p className="mt-1 text-xl font-bold text-[#0F2A1D] tabular-nums">
            {formatPrice(totals.sales)}
          </p>
        </div>
        <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-4">
          <p className="text-[11px] font-semibold text-amber-900">
            Waiting (return period not over)
          </p>
          <p className="mt-1 text-xl font-bold text-amber-900 tabular-nums">
            {formatPrice(totals.waitingCommission)}
          </p>
        </div>
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
          <p className="text-[11px] font-semibold text-emerald-900">Ready to be paid</p>
          <p className="mt-1 text-xl font-bold text-emerald-900 tabular-nums">
            {formatPrice(totals.readyCommission)}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-[11px] font-semibold text-slate-500">Paid</p>
          <p className="mt-1 text-xl font-bold text-[#0F2A1D] tabular-nums">
            {formatPrice(totals.paidCommission)}
          </p>
        </div>
      </div>

      {/* Commission Action Bar */}
      {(pendingDeliveredCount > 0 || approvedOrders.length > 0) && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <p className="text-xs text-[#0F2A1D]">
            {approvedOrders.length > 0
              ? `${approvedOrders.length} order(s) ready to be paid (${formatPrice(
                  totals.readyCommission
                )}).`
              : `${pendingDeliveredCount} delivered order(s) awaiting 7-day return window or manual approval.`}
          </p>
          <div className="flex flex-wrap gap-2">
            {pendingDeliveredCount > 0 && (
              <button
                type="button"
                onClick={handleApprovePending}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#0F2A1D] bg-white px-4 text-xs font-semibold text-[#0F2A1D] hover:bg-slate-100"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>Approve Delivered Orders</span>
              </button>
            )}
            {approvedOrders.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setPayoutError(null);
                  setPayoutConfirmed(false);
                  setPayoutModalOpen(true);
                }}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#0F2A1D] px-4 text-xs font-semibold text-white hover:bg-black"
              >
                <Wallet className="h-4 w-4" />
                <span>Pay Commission ({formatPrice(totals.readyCommission)})</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Codes Section */}
      <div className="space-y-3">
        <h2 className="text-base font-bold text-[#0F2A1D]">
          Campaign Codes ({codes.length})
        </h2>

        {codes.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-8 text-center space-y-3">
            <p className="text-sm font-semibold text-[#0F2A1D]">No code set up yet</p>
            <p className="text-xs text-slate-500">
              Click &ldquo;Set up code&rdquo; to generate a coupon, referral link, and QR code.
            </p>
            <button
              type="button"
              onClick={openCreateCode}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#0F2A1D] px-5 text-xs font-semibold text-white"
            >
              <Plus className="h-4 w-4" />
              <span>Set up code</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {codes.map((c: any) => {
              const link =
                typeof window !== "undefined"
                  ? `${window.location.origin}/r/${c.slug}`
                  : `/r/${c.slug}`;
              return (
                <div
                  key={c.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-base font-bold text-[#0F2A1D]">
                          {c.code}
                        </span>
                        <span
                          className={cn(
                            "rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase",
                            STATUS_STYLES[c.status as InfluencerCodeStatus]
                          )}
                        >
                          {CODE_STATUS_LABELS[c.status as InfluencerCodeStatus]}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 mt-0.5">{c.name}</p>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        {formatISTDate(c.startsAt)} – {formatISTDate(c.endsAt)}
                      </p>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openQr(c.slug, c.code)}
                        title="Show QR Code"
                        className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50"
                      >
                        <QrCode className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditCode(c)}
                        title="Edit code"
                        className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handlePauseToggle(c)}
                        title={c.isPaused ? "Resume code" : "Pause code"}
                        className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50"
                      >
                        {c.isPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleExtend7Days(c)}
                        title="Extend end date by 7 days"
                        className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50"
                      >
                        <CalendarPlus className="h-4 w-4" />
                      </button>
                      {c.totalOrdersCount === 0 && (
                        <button
                          type="button"
                          onClick={() => handleDeleteCode(c)}
                          title="Delete code"
                          className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Copy link & code */}
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopy(`code-${c.id}`, c.code)}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-[#0F2A1D]"
                    >
                      {copiedKey === `code-${c.id}` ? <Check className="h-3.5 w-3.5 text-emerald-700" /> : <Copy className="h-3.5 w-3.5" />}
                      <span>Copy Code</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopy(`link-${c.id}`, link)}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-[#0F2A1D]"
                    >
                      {copiedKey === `link-${c.id}` ? <Check className="h-3.5 w-3.5 text-emerald-700" /> : <Copy className="h-3.5 w-3.5" />}
                      <span>Copy Link (/r/{c.slug})</span>
                    </button>
                  </div>

                  {/* Per-code metrics */}
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 border-t border-slate-100 pt-3 text-xs">
                    <div>
                      <p className="text-[10px] text-slate-500">Clicks</p>
                      <p className="font-bold tabular-nums">{c.clicksCount}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-500">Orders</p>
                      <p className="font-bold tabular-nums">{c.ordersCount}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-500">Sales</p>
                      <p className="font-bold tabular-nums">{formatPrice(c.sales)}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-amber-800">Waiting</p>
                      <p className="font-bold text-amber-900 tabular-nums">
                        {formatPrice(c.waitingCommission)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-emerald-800">Ready</p>
                      <p className="font-bold text-emerald-900 tabular-nums">
                        {formatPrice(c.readyCommission)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-500">Paid</p>
                      <p className="font-bold tabular-nums">{formatPrice(c.paidCommission)}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Daily Chart */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <h3 className="text-sm font-bold text-[#0F2A1D] mb-4">14-Day Clicks & Orders</h3>
        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={dailyChart}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#64748B" }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#64748B" }} />
              <Tooltip />
              <Bar dataKey="clicks" name="Clicks" fill="#94A3B8" radius={[4, 4, 0, 0]} />
              <Bar dataKey="orders" name="Orders" fill="#0F2A1D" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Orders & Payout History */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white overflow-x-auto">
          <div className="border-b border-slate-200 px-5 py-3.5">
            <h3 className="text-sm font-bold text-[#0F2A1D]">Attributed Orders ({orders.length})</h3>
          </div>
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
              <tr>
                <th className="py-2.5 px-4 font-semibold">Order</th>
                <th className="py-2.5 px-4 font-semibold">Code</th>
                <th className="py-2.5 px-4 font-semibold">Order Status</th>
                <th className="py-2.5 px-4 font-semibold">Commission</th>
                <th className="py-2.5 px-4 font-semibold text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-500">
                    No attributed orders yet.
                  </td>
                </tr>
              ) : (
                orders.map((o: any) => (
                  <tr key={o.id}>
                    <td className="py-2.5 px-4">
                      <Link
                        href={`/admin/orders/${o.orderId}`}
                        className="font-bold text-[#0F2A1D] hover:underline"
                      >
                        #{o.orderNumber}
                      </Link>
                      <p className="text-[10px] text-slate-500">
                        {formatISTDate(o.createdAt)} · {o.city}
                      </p>
                    </td>
                    <td className="py-2.5 px-4 font-mono font-semibold">{o.code}</td>
                    <td className="py-2.5 px-4">{o.orderStatus}</td>
                    <td className="py-2.5 px-4">
                      <span className="font-semibold">{formatPrice(o.commissionAmount)}</span>{" "}
                      <span className="text-[10px] text-slate-500">({o.commissionStatus})</span>
                    </td>
                    <td className="py-2.5 px-4 text-right font-bold tabular-nums">
                      {formatPrice(o.orderAmount)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
          <h3 className="text-sm font-bold text-[#0F2A1D]">Payout History</h3>
          {payouts.length === 0 ? (
            <p className="text-xs text-slate-500">No payouts recorded yet.</p>
          ) : (
            <div className="space-y-2">
              {payouts.map((p: any) => (
                <div key={p.id} className="rounded-xl border border-slate-200 p-3 text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#0F2A1D]">{formatPrice(p.amount)}</span>
                    <span className="text-[10px] text-slate-500">{formatISTDate(p.createdAt)}</span>
                  </div>
                  <p className="text-[11px] text-slate-600">
                    Ref: <span className="font-mono font-semibold">{p.referenceNumber}</span>
                  </p>
                  <p className="text-[10px] text-slate-400">{p.ordersCount} orders settled</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Create/Edit Code Modal */}
      {codeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/40" onClick={() => setCodeModalOpen(false)} />
          <div className="relative z-10 w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-base font-bold text-[#0F2A1D]">
                {editingCode ? `Edit Code: ${editingCode.code}` : "Set Up Influencer Code"}
              </h3>
              <button
                type="button"
                onClick={() => setCodeModalOpen(false)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-400"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {codeError && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
                {codeError}
              </div>
            )}

            <form onSubmit={handleSaveCode} className="space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="space-y-1">
                  <span className="font-semibold text-[#0F2A1D]">Campaign Label *</span>
                  <input
                    type="text"
                    required
                    value={codeForm.name}
                    onChange={(e) => setCodeForm({ ...codeForm, name: e.target.value })}
                    placeholder="e.g. Diwali 2026"
                    className="w-full min-h-[42px] rounded-xl border border-slate-200 px-3"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-[#0F2A1D]">Code (A–Z, 0–9) *</span>
                  <input
                    type="text"
                    required
                    disabled={Boolean(editingCode)}
                    value={codeForm.code}
                    onChange={(e) =>
                      setCodeForm({
                        ...codeForm,
                        code: e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""),
                      })
                    }
                    className="w-full min-h-[42px] rounded-xl border border-slate-200 px-3 font-mono font-bold uppercase disabled:bg-slate-100"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="space-y-1">
                  <span className="font-semibold text-[#0F2A1D]">Start Date & Time (IST) *</span>
                  <input
                    type="datetime-local"
                    required
                    value={codeForm.startsAt}
                    onChange={(e) => setCodeForm({ ...codeForm, startsAt: e.target.value })}
                    className="w-full min-h-[42px] rounded-xl border border-slate-200 px-3"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-[#0F2A1D]">End Date & Time (IST) *</span>
                  <input
                    type="datetime-local"
                    required
                    value={codeForm.endsAt}
                    onChange={(e) => setCodeForm({ ...codeForm, endsAt: e.target.value })}
                    className="w-full min-h-[42px] rounded-xl border border-slate-200 px-3"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="space-y-1">
                  <span className="font-semibold text-[#0F2A1D]">Customer Discount Type</span>
                  <select
                    value={codeForm.customerDiscountType}
                    onChange={(e) =>
                      setCodeForm({
                        ...codeForm,
                        customerDiscountType: e.target.value as "PERCENT" | "FLAT",
                      })
                    }
                    className="w-full min-h-[42px] rounded-xl border border-slate-200 px-3"
                  >
                    <option value="PERCENT">Percent (%)</option>
                    <option value="FLAT">Flat (₹)</option>
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-[#0F2A1D]">Customer Discount Value</span>
                  <input
                    type="number"
                    min={0}
                    required
                    value={codeForm.customerDiscountValue}
                    onChange={(e) =>
                      setCodeForm({ ...codeForm, customerDiscountValue: e.target.value })
                    }
                    className="w-full min-h-[42px] rounded-xl border border-slate-200 px-3"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="space-y-1">
                  <span className="font-semibold text-[#0F2A1D]">Commission Type</span>
                  <select
                    value={codeForm.commissionType}
                    onChange={(e) =>
                      setCodeForm({
                        ...codeForm,
                        commissionType: e.target.value as "PERCENT" | "FLAT",
                      })
                    }
                    className="w-full min-h-[42px] rounded-xl border border-slate-200 px-3"
                  >
                    <option value="PERCENT">Percent (%)</option>
                    <option value="FLAT">Flat (₹)</option>
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-[#0F2A1D]">Commission Value</span>
                  <input
                    type="number"
                    min={0}
                    required
                    value={codeForm.commissionValue}
                    onChange={(e) => setCodeForm({ ...codeForm, commissionValue: e.target.value })}
                    className="w-full min-h-[42px] rounded-xl border border-slate-200 px-3"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="space-y-1">
                  <span className="font-semibold text-[#0F2A1D]">Min Order (₹, optional)</span>
                  <input
                    type="number"
                    min={0}
                    value={codeForm.minOrder}
                    onChange={(e) => setCodeForm({ ...codeForm, minOrder: e.target.value })}
                    className="w-full min-h-[42px] rounded-xl border border-slate-200 px-3"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-[#0F2A1D]">Usage Limit (optional)</span>
                  <input
                    type="number"
                    min={1}
                    value={codeForm.usageLimit}
                    onChange={(e) => setCodeForm({ ...codeForm, usageLimit: e.target.value })}
                    className="w-full min-h-[42px] rounded-xl border border-slate-200 px-3"
                  />
                </label>
              </div>

              <button
                type="submit"
                disabled={savingCode}
                className="w-full min-h-[44px] rounded-xl bg-[#0F2A1D] font-semibold text-white hover:bg-black"
              >
                {savingCode ? "Saving..." : editingCode ? "Save Changes" : "Create Code & Link Coupon"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* QR Code Modal */}
      {qrDataUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/50" onClick={() => setQrDataUrl(null)} />
          <div className="relative z-10 rounded-2xl bg-white p-6 text-center shadow-2xl space-y-3">
            <h3 className="text-sm font-bold text-[#0F2A1D]">QR Code for {qrCodeLabel}</h3>
            <img src={qrDataUrl} alt={`QR ${qrCodeLabel}`} className="mx-auto h-56 w-56" />
            <a
              href={qrDataUrl}
              download={`ozelis-${qrCodeLabel.toLowerCase()}-qr.png`}
              className="inline-flex min-h-[44px] items-center rounded-xl bg-[#0F2A1D] px-4 text-xs font-semibold text-white"
            >
              Download PNG
            </a>
          </div>
        </div>
      )}

      {/* Payout Confirmation Modal */}
      {payoutModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/40" onClick={() => setPayoutModalOpen(false)} />
          <div className="relative z-10 w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-base font-bold text-[#0F2A1D]">Confirm Commission Payout</h3>
              <button
                type="button"
                onClick={() => setPayoutModalOpen(false)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-400"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-44 overflow-y-auto rounded-xl border border-slate-200 divide-y divide-slate-100 text-xs">
              {approvedOrders.map((o: any) => (
                <div key={o.id} className="flex items-center justify-between px-3 py-2">
                  <span>
                    #{o.orderNumber} ({o.code})
                  </span>
                  <span className="font-bold tabular-nums">{formatPrice(o.commissionAmount)}</span>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between rounded-xl bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-900">
              <span>Total Payout ({approvedOrders.length} orders)</span>
              <span>{formatPrice(totals.readyCommission)}</span>
            </div>

            {payoutError && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
                {payoutError}
              </div>
            )}

            <form onSubmit={handleConfirmPayout} className="space-y-3 text-xs">
              <label className="block space-y-1">
                <span className="font-semibold text-[#0F2A1D]">Payment Reference Number *</span>
                <input
                  type="text"
                  required
                  value={payoutRef}
                  onChange={(e) => setPayoutRef(e.target.value)}
                  placeholder="e.g. UTR4029182736"
                  className="w-full min-h-[42px] rounded-xl border border-slate-200 px-3"
                />
              </label>
              <label className="block space-y-1">
                <span className="font-semibold text-[#0F2A1D]">Note (optional)</span>
                <input
                  type="text"
                  value={payoutNote}
                  onChange={(e) => setPayoutNote(e.target.value)}
                  placeholder="UPI / Bank transfer note"
                  className="w-full min-h-[42px] rounded-xl border border-slate-200 px-3"
                />
              </label>
              <label className="flex min-h-[44px] items-center gap-2 font-medium text-[#0F2A1D]">
                <input
                  type="checkbox"
                  checked={payoutConfirmed}
                  onChange={(e) => setPayoutConfirmed(e.target.checked)}
                />
                <span>I confirm the transfer of {formatPrice(totals.readyCommission)} is complete.</span>
              </label>
              <button
                type="submit"
                disabled={paying}
                className="w-full min-h-[44px] rounded-xl bg-[#0F2A1D] font-semibold text-white hover:bg-black"
              >
                {paying ? "Recording Payout..." : "Mark Commission as Paid"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

