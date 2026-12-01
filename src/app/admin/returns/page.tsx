"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { RotateCcw, CheckCircle2, RefreshCw } from "lucide-react";
import { formatPrice, cn } from "@/lib/utils";
import { formatISTDateTime } from "@/lib/admin/dateRange";

export default function AdminReturnsPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/returns");
      if (res.ok) {
        const json = await res.json();
        setOrders(json.orders || []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleAction = async (
    orderId: string,
    action: "MARK_RETURNED" | "MARK_RTO" | "MARK_REFUNDED"
  ) => {
    setBusyId(orderId);
    try {
      const res = await fetch("/api/admin/returns", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, action }),
      });
      if (res.ok) {
        await loadOrders();
      }
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold text-[#0F2A1D]">
            Returns, Refunds & RTO
          </h1>
          <p className="text-xs text-gray-600 mt-0.5">
            Manage returned orders, RTO (returned to origin) parcels, and customer refunds.
          </p>
        </div>
        <button
          type="button"
          onClick={loadOrders}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#E8E2D9] bg-white px-4 text-xs font-semibold text-[#0F2A1D] hover:bg-[#FAF7F2]"
        >
          <RefreshCw className={cn("h-3.5 w-3.5", loading && "animate-spin")} />
          Refresh
        </button>
      </div>

      {loading ? (
        <div className="rounded-xl border border-[#E8E2D9] bg-white p-8 text-center text-xs text-gray-500">
          Loading returns and refund records...
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-8 text-center">
          <CheckCircle2 className="mx-auto h-7 w-7 text-emerald-700 mb-2" />
          <p className="text-sm font-semibold text-[#0F2A1D]">No returns or RTO orders</p>
          <p className="text-xs text-gray-600 mt-1">
            Cancelled, returned, or RTO orders will appear here.
          </p>
        </div>
      ) : (
        <div className="rounded-xl border border-[#E8E2D9] bg-white shadow-sm overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#E8E2D9] bg-[#FAF7F2] text-gray-600">
              <tr>
                <th className="py-3 px-4 font-semibold">Order</th>
                <th className="py-3 px-4 font-semibold">Customer</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold">Payment</th>
                <th className="py-3 px-4 font-semibold text-right">Amount</th>
                <th className="py-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {orders.map((ord) => (
                <tr key={ord.id} className="hover:bg-[#FAF7F2]/60">
                  <td className="py-3 px-4">
                    <Link
                      href={`/admin/orders/${ord.id}`}
                      className="font-bold text-[#0F2A1D] hover:underline"
                    >
                      #{ord.orderNumber}
                    </Link>
                    <p className="text-[10px] text-gray-500">
                      {formatISTDateTime(ord.updatedAt)}
                    </p>
                  </td>
                  <td className="py-3 px-4">
                    <p className="font-medium text-[#0F2A1D]">{ord.user?.name || "Customer"}</p>
                    <p className="text-[10px] text-gray-500">{ord.user?.phone || "-"}</p>
                  </td>
                  <td className="py-3 px-4">
                    <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-900">
                      {ord.status}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span className="text-gray-700 font-medium">
                      {ord.paymentMode} · {ord.payment?.status || "PENDING"}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right font-bold text-[#0F2A1D] tabular-nums">
                    {formatPrice(ord.total)}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="inline-flex flex-wrap justify-end gap-2">
                      {ord.status !== "RETURNED" && (
                        <button
                          type="button"
                          disabled={busyId === ord.id}
                          onClick={() => handleAction(ord.id, "MARK_RETURNED")}
                          className="min-h-[36px] rounded-lg border border-[#E8E2D9] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#0F2A1D] hover:bg-[#FAF7F2]"
                        >
                          Mark Returned
                        </button>
                      )}
                      {ord.payment && ord.payment.status !== "REFUNDED" && (
                        <button
                          type="button"
                          disabled={busyId === ord.id}
                          onClick={() => handleAction(ord.id, "MARK_REFUNDED")}
                          className="min-h-[36px] rounded-lg bg-[#0F2A1D] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-black"
                        >
                          <RotateCcw className="mr-1 inline h-3 w-3" />
                          Mark Refunded
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

