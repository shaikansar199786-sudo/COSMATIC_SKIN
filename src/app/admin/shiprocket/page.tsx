"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Truck,
  RefreshCw,
  PackageCheck,
  ExternalLink,
  Printer,
  Send,
  AlertTriangle,
} from "lucide-react";
import { cn, formatPrice } from "@/lib/utils";
import { formatISTDateTime } from "@/lib/admin/dateRange";

export default function AdminShiprocketPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"ready" | "active" | "completed">("ready");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const loadData = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await fetch("/api/admin/shiprocket", { cache: "no-store" });
      if (res.ok) {
        const json = await res.json();
        setData(json);
      }
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
    const interval = setInterval(() => {
      if (document.visibilityState === "visible") {
        loadData(true);
      }
    }, 30000);
    return () => clearInterval(interval);
  }, [loadData]);

  const handleCreateShipment = async (orderId: string, orderNumber: string) => {
    setBusyId(orderId);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/shiprocket", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "CREATE_SHIPMENT", orderId }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        setFeedback({
          type: "ok",
          text: json.shipment?.awb
            ? `Order #${orderNumber} shipped via ${json.shipment.courier} (AWB: ${json.shipment.awb}).`
            : `Shiprocket order created for #${orderNumber} (Shipment ID: ${json.shipment?.shipmentId}).`,
        });
        await loadData();
      } else {
        setFeedback({ type: "err", text: json.error || "Failed to create shipment." });
      }
    } catch {
      setFeedback({ type: "err", text: "Network error creating Shiprocket shipment." });
    } finally {
      setBusyId(null);
    }
  };

  const handleSyncAll = async () => {
    setSyncing(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/shiprocket", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "SYNC_TRACKING" }),
      });
      const json = await res.json();
      if (res.ok) {
        setFeedback({
          type: "ok",
          text: json.message || `Synced live tracking for ${json.syncedCount || 0} shipment(s).`,
        });
        await loadData();
      } else {
        setFeedback({ type: "err", text: json.error || "Sync failed." });
      }
    } finally {
      setSyncing(false);
    }
  };

  const handleLabel = async (shipmentId: string) => {
    setBusyId(shipmentId);
    try {
      const res = await fetch("/api/admin/shiprocket", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "GENERATE_LABEL", shipmentId }),
      });
      const json = await res.json();
      if (res.ok && json.labelUrl) {
        window.open(json.labelUrl, "_blank", "noopener,noreferrer");
      } else {
        setFeedback({ type: "err", text: json.error || "Label not available yet." });
      }
    } finally {
      setBusyId(null);
    }
  };

  const kpis = data?.kpis || {
    readyToShipCount: 0,
    activeCount: 0,
    deliveredTodayCount: 0,
    rtoCount: 0,
  };
  const rows =
    tab === "ready"
      ? data?.readyToShip || []
      : tab === "active"
      ? data?.activeShipments || []
      : data?.completedShipments || [];

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="font-heading text-2xl font-bold text-[#0F2A1D]">
              Shiprocket Shipping
            </h1>
            {data?.providerMode && (
              <span
                className={cn(
                  "rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase",
                  data.providerMode === "Shiprocket"
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-amber-100 text-amber-900"
                )}
              >
                {data.providerMode === "Shiprocket" ? "Live Connected" : "Mock Mode"}
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Create Shiprocket orders, assign AWB tracking numbers, download labels, and sync live courier status.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={syncing}
            onClick={handleSyncAll}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0F2A1D] px-4 text-xs font-semibold text-white hover:bg-black disabled:opacity-50"
          >
            <RefreshCw className={cn("h-4 w-4", syncing && "animate-spin")} />
            <span>{syncing ? "Syncing..." : "Sync Shiprocket Tracking"}</span>
          </button>
        </div>
      </div>

      {feedback && (
        <div
          className={cn(
            "rounded-xl border px-4 py-3 text-xs font-medium",
            feedback.type === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-900"
              : "border-rose-200 bg-rose-50 text-rose-800"
          )}
        >
          {feedback.text}
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-[11px] font-semibold text-slate-500">Ready to Ship</p>
          <p className="mt-1 text-2xl font-bold text-[#0F2A1D] tabular-nums">
            {kpis.readyToShipCount}
          </p>
          <p className="text-[11px] text-slate-500">Orders with no AWB yet</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-[11px] font-semibold text-slate-500">Active Shipments</p>
          <p className="mt-1 text-2xl font-bold text-[#0F2A1D] tabular-nums">
            {kpis.activeCount}
          </p>
          <p className="text-[11px] text-slate-500">Shipped or out for delivery</p>
        </div>
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4">
          <p className="text-[11px] font-semibold text-emerald-900">Delivered Today</p>
          <p className="mt-1 text-2xl font-bold text-emerald-900 tabular-nums">
            {kpis.deliveredTodayCount}
          </p>
          <p className="text-[11px] text-emerald-800">Completed deliveries (IST)</p>
        </div>
        <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-4">
          <p className="text-[11px] font-semibold text-amber-900">RTO / Returned</p>
          <p className="mt-1 text-2xl font-bold text-amber-900 tabular-nums">
            {kpis.rtoCount}
          </p>
          <p className="text-[11px] text-amber-800">Courier return exceptions</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { id: "ready" as const, label: `Ready to Ship (${kpis.readyToShipCount})` },
          { id: "active" as const, label: `In Transit (${kpis.activeCount})` },
          { id: "completed" as const, label: "Delivered & RTO" },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={cn(
              "min-h-[42px] rounded-xl px-4 text-xs font-semibold transition-colors",
              tab === t.id
                ? "bg-[#0F2A1D] text-white"
                : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Orders / Shipments Table */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
            <tr>
              <th className="py-3 px-4 font-semibold">Order</th>
              <th className="py-3 px-4 font-semibold">Customer & Destination</th>
              <th className="py-3 px-4 font-semibold">Payment</th>
              <th className="py-3 px-4 font-semibold">Courier / AWB</th>
              <th className="py-3 px-4 font-semibold">Status</th>
              <th className="py-3 px-4 font-semibold text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={6} className="py-10 text-center text-slate-500">
                  Loading shipments...
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-10 text-center text-slate-500">
                  <PackageCheck className="mx-auto h-6 w-6 text-slate-400 mb-2" />
                  No orders in this tab.
                </td>
              </tr>
            ) : (
              rows.map((o: any) => (
                <tr key={o.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4">
                    <Link
                      href={`/admin/orders/${o.id}`}
                      className="font-bold text-[#0F2A1D] hover:underline"
                    >
                      #{o.orderNumber}
                    </Link>
                    <p className="text-[10px] text-slate-500">
                      {formatISTDateTime(o.createdAt)}
                    </p>
                  </td>
                  <td className="py-3 px-4">
                    <p className="font-semibold text-[#0F2A1D]">
                      {o.address?.fullName || o.user?.name || "Customer"}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {o.address?.city}, {o.address?.state} · {o.address?.postalCode}
                    </p>
                  </td>
                  <td className="py-3 px-4 tabular-nums">
                    <p className="font-bold text-[#0F2A1D]">{formatPrice(o.total)}</p>
                    <span className="text-[10px] font-semibold text-slate-500">
                      {o.paymentMode}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    {o.awb ? (
                      <div>
                        <p className="font-mono font-bold text-[#0F2A1D]">{o.awb}</p>
                        <p className="text-[10px] text-slate-500">{o.courier || "Shiprocket"}</p>
                      </div>
                    ) : (
                      <span className="text-slate-400">Not assigned</span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#0F2A1D]">
                      {o.shipment?.trackingStatus || o.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-2">
                      {!o.shipment?.shipmentId &&
                        !o.awb &&
                        ["PLACED", "CONFIRMED", "PACKED"].includes(o.status) && (
                          <button
                            type="button"
                            disabled={busyId === o.id}
                            onClick={() => handleCreateShipment(o.id, o.orderNumber)}
                            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#0F2A1D] px-3 text-xs font-semibold text-white hover:bg-black disabled:opacity-50"
                          >
                            <Send className="h-3.5 w-3.5" />
                            <span>
                              {busyId === o.id ? "Sending..." : "Send to Shiprocket"}
                            </span>
                          </button>
                        )}
                      {o.shipment?.shipmentId && !o.awb && (
                        <a
                          href="https://app.shiprocket.in/seller/orders/new"
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          <span>Sent · Open Shiprocket</span>
                        </a>
                      )}
                      {o.shipment?.shipmentId && o.awb && (
                        <button
                          type="button"
                          disabled={busyId === o.shipment.shipmentId}
                          onClick={() => handleLabel(o.shipment.shipmentId)}
                          className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-[#0F2A1D] hover:bg-slate-50"
                        >
                          <Printer className="h-3.5 w-3.5" />
                          <span>Label</span>
                        </button>
                      )}
                      {o.trackingUrl && (
                        <a
                          href={o.trackingUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-[#0F2A1D] hover:bg-slate-50"
                        >
                          <Truck className="h-3.5 w-3.5" />
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Webhook Setup Note */}
      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600 flex items-start gap-3">
        <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-bold text-[#0F2A1D]">Shiprocket Webhook Endpoint</p>
          <p>
            In Shiprocket (<span className="font-semibold">Settings → API → Webhooks</span>), paste{" "}
            <code className="rounded bg-white px-1.5 py-0.5 border border-slate-200 font-mono text-[#0F2A1D]">
              https://your-domain.com/api/webhooks/shipping
            </code>{" "}
            (this path avoids Shiprocket&rsquo;s restricted keywords).
          </p>
        </div>
      </div>
    </div>
  );
}
