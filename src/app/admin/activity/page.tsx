"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Activity, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatISTDateTime } from "@/lib/admin/dateRange";

export default function AdminActivityPage() {
  const [adminLogs, setAdminLogs] = useState<any[]>([]);
  const [statusLogs, setStatusLogs] = useState<any[]>([]);
  const [tab, setTab] = useState<"admin" | "orders">("admin");
  const [loading, setLoading] = useState(true);

  const loadLogs = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/activity");
      if (res.ok) {
        const json = await res.json();
        setAdminLogs(json.adminLogs || []);
        setStatusLogs(json.statusLogs || []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLogs();
  }, []);

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold text-[#0F2A1D]">Activity Log</h1>
          <p className="text-xs text-gray-600 mt-0.5">
            Audit trail of admin actions and order status changes.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setTab("admin")}
            className={cn(
              "min-h-[44px] rounded-xl px-4 text-xs font-semibold",
              tab === "admin"
                ? "bg-[#0F2A1D] text-white"
                : "border border-[#E8E2D9] bg-white text-gray-700"
            )}
          >
            Admin Actions
          </button>
          <button
            type="button"
            onClick={() => setTab("orders")}
            className={cn(
              "min-h-[44px] rounded-xl px-4 text-xs font-semibold",
              tab === "orders"
                ? "bg-[#0F2A1D] text-white"
                : "border border-[#E8E2D9] bg-white text-gray-700"
            )}
          >
            Order Status Changes
          </button>
          <button
            type="button"
            onClick={loadLogs}
            aria-label="Refresh activity log"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-[#E8E2D9] bg-white text-[#0F2A1D]"
          >
            <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
          </button>
        </div>
      </div>

      {loading ? (
        <div className="rounded-xl border border-[#E8E2D9] bg-white p-8 text-center text-xs text-gray-500">
          Loading activity logs...
        </div>
      ) : tab === "admin" ? (
        <div className="rounded-xl border border-[#E8E2D9] bg-white shadow-sm overflow-x-auto">
          {adminLogs.length === 0 ? (
            <div className="p-8 text-center text-xs text-gray-500">
              <Activity className="mx-auto h-6 w-6 text-gray-400 mb-2" />
              No admin actions logged yet.
            </div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E8E2D9] bg-[#FAF7F2] text-gray-600">
                <tr>
                  <th className="py-3 px-4 font-semibold">Time (IST)</th>
                  <th className="py-3 px-4 font-semibold">Admin</th>
                  <th className="py-3 px-4 font-semibold">Action</th>
                  <th className="py-3 px-4 font-semibold">Target</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {adminLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="py-3 px-4 text-gray-500 whitespace-nowrap">
                      {formatISTDateTime(log.createdAt)}
                    </td>
                    <td className="py-3 px-4 font-medium text-[#0F2A1D]">
                      {log.admin?.name || "System"}{" "}
                      <span className="text-[10px] text-gray-400">
                        ({log.admin?.role || "ADMIN"})
                      </span>
                    </td>
                    <td className="py-3 px-4 font-semibold text-[#0F2A1D]">{log.action}</td>
                    <td className="py-3 px-4 text-gray-600">
                      {log.targetType} {log.targetId ? `· ${log.targetId}` : ""}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      ) : (
        <div className="rounded-xl border border-[#E8E2D9] bg-white shadow-sm overflow-x-auto">
          {statusLogs.length === 0 ? (
            <div className="p-8 text-center text-xs text-gray-500">
              No order status transitions logged yet.
            </div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E8E2D9] bg-[#FAF7F2] text-gray-600">
                <tr>
                  <th className="py-3 px-4 font-semibold">Time (IST)</th>
                  <th className="py-3 px-4 font-semibold">Order</th>
                  <th className="py-3 px-4 font-semibold">From → To</th>
                  <th className="py-3 px-4 font-semibold">Changed By</th>
                  <th className="py-3 px-4 font-semibold">Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {statusLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="py-3 px-4 text-gray-500 whitespace-nowrap">
                      {formatISTDateTime(log.createdAt)}
                    </td>
                    <td className="py-3 px-4 font-bold text-[#0F2A1D]">
                      <Link href={`/admin/orders/${log.orderId}`} className="hover:underline">
                        #{log.order?.orderNumber || log.orderId}
                      </Link>
                    </td>
                    <td className="py-3 px-4 font-semibold text-[#0F2A1D]">
                      {log.from || "—"} → {log.to}
                    </td>
                    <td className="py-3 px-4 text-gray-700">{log.changedBy || "SYSTEM"}</td>
                    <td className="py-3 px-4 text-gray-500">{log.note || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}

