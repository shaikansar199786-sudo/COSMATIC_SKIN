"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Activity, RefreshCw, Search, Clock, User } from "lucide-react";
import { formatISTDateTime } from "@/lib/admin/dateRange";
import { cn } from "@/lib/utils";

interface ActivityAdmin {
  id: string;
  name: string;
  email: string;
  role: string;
}

interface ActivityLogRow {
  id: string;
  adminId: string | null;
  action: string;
  targetType: string;
  targetId: string | null;
  details: Record<string, any> | null;
  createdAt: string;
  admin: ActivityAdmin | null;
}

const ACTION_LABELS: Record<string, { label: string; tone: string }> = {
  CREATE_PRODUCT: { label: "Added Product", tone: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  UPDATE_PRODUCT: { label: "Edited Product", tone: "bg-amber-50 text-amber-800 border-amber-200" },
  DELETE_PRODUCT: { label: "Deleted Product", tone: "bg-rose-50 text-rose-700 border-rose-200" },
  SAVE_SECTION_DRAFT: { label: "Edited Section Draft", tone: "bg-amber-50 text-amber-800 border-amber-200" },
  PUBLISH_SECTION: { label: "Published Section", tone: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  PUBLISH_ALL: { label: "Published All Sections", tone: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  TOGGLE_VISIBILITY: { label: "Toggled Visibility", tone: "bg-slate-100 text-slate-700 border-slate-200" },
  REORDER: { label: "Reordered Sections", tone: "bg-slate-100 text-slate-700 border-slate-200" },
  UPDATE_PAGE_PERMISSIONS: { label: "Updated Team Access", tone: "bg-purple-50 text-purple-700 border-purple-200" },
};

function formatDetails(row: ActivityLogRow): string {
  const d = row.details || {};
  const parts: string[] = [];
  if (d.name) parts.push(String(d.name));
  if (d.title) parts.push(String(d.title));
  if (d.sectionKey) parts.push(`Section: ${d.sectionKey}`);
  if (d.pageKey) parts.push(`Page: ${d.pageKey}`);
  if (d.slug) parts.push(`Slug: ${d.slug}`);
  if (typeof d.price === "number") parts.push(`₹${d.price}`);
  if (parts.length > 0) return parts.join(" · ");
  if (row.targetId) return `ID: ${row.targetId}`;
  return "—";
}

export function ActivityLogView() {
  const [logs, setLogs] = useState<ActivityLogRow[]>([]);
  const [admins, setAdmins] = useState<ActivityAdmin[]>([]);
  const [loading, setLoading] = useState(true);
  const [range, setRange] = useState("7d");
  const [adminId, setAdminId] = useState("all");
  const [targetType, setTargetType] = useState("all");
  const [query, setQuery] = useState("");

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ range, adminId, targetType });
      const res = await fetch(`/api/admin/activity?${params.toString()}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const data = await res.json();
        setLogs(Array.isArray(data.adminLogs) ? data.adminLogs : []);
        setAdmins(Array.isArray(data.admins) ? data.admins : []);
      }
    } finally {
      setLoading(false);
    }
  }, [range, adminId, targetType]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  const filteredLogs = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return logs;
    return logs.filter((row) => {
      const hay = [
        row.admin?.name,
        row.admin?.email,
        row.action,
        row.targetType,
        row.targetId,
        JSON.stringify(row.details || {}),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [logs, query]);

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-[#0F2A1D] flex items-center gap-2">
            <Activity className="h-5 w-5 text-[#C9A24B]" />
            <span>Team Activity Log</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Track who added, edited, or published products, banners, and pages with date and time.
          </p>
        </div>
        <button
          type="button"
          onClick={fetchLogs}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-[#0F2A1D] hover:bg-slate-50"
        >
          <RefreshCw className={cn("h-3.5 w-3.5", loading && "animate-spin")} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 rounded-2xl border border-slate-200 bg-[#FAF9F7] p-4">
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
            Date Range
          </label>
          <select
            value={range}
            onChange={(e) => setRange(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-[#0F2A1D] focus:border-[#0F2A1D] focus:outline-none"
          >
            <option value="1d">Last 24 Hours</option>
            <option value="7d">Last 7 Days (Last Week)</option>
            <option value="30d">Last 30 Days</option>
            <option value="all">All Time</option>
          </select>
        </div>

        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
            Team Member
          </label>
          <select
            value={adminId}
            onChange={(e) => setAdminId(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-[#0F2A1D] focus:border-[#0F2A1D] focus:outline-none"
          >
            <option value="all">All Admins &amp; Employees</option>
            {admins.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name} ({a.role === "STAFF" ? "Employee" : "Admin"})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
            Section / Area
          </label>
          <select
            value={targetType}
            onChange={(e) => setTargetType(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-[#0F2A1D] focus:border-[#0F2A1D] focus:outline-none"
          >
            <option value="all">All Areas</option>
            <option value="PRODUCT">Products</option>
            <option value="CMS">Banners &amp; CMS Pages</option>
            <option value="CATEGORY">Categories</option>
            <option value="ORDER">Orders</option>
            <option value="COUPON">Coupons</option>
          </select>
        </div>

        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
            Search Item or Name
          </label>
          <div className="relative">
            <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Product name, section, user..."
              className="w-full rounded-xl border border-slate-200 bg-white pl-8 pr-3 py-2 text-xs text-[#0F2A1D] focus:border-[#0F2A1D] focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Activity Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-soft">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3">Date &amp; Time (IST)</th>
                <th className="px-4 py-3">Who</th>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Area</th>
                <th className="px-4 py-3">Item / Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-slate-400">
                    Loading activity logs...
                  </td>
                </tr>
              ) : filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-slate-400">
                    No activity found for the selected filters.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((row) => {
                  const meta = ACTION_LABELS[row.action] || {
                    label: row.action.replace(/_/g, " "),
                    tone: "bg-slate-100 text-slate-700 border-slate-200",
                  };
                  return (
                    <tr key={row.id} className="hover:bg-[#FAF9F7]/70">
                      <td className="px-4 py-3 whitespace-nowrap text-slate-600">
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="h-3.5 w-3.5 text-slate-400" />
                          {formatISTDateTime(row.createdAt)}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {row.admin ? (
                          <div className="flex items-center gap-2">
                            <User className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                            <div>
                              <p className="font-semibold text-[#0F2A1D]">
                                {row.admin.name}
                                <span className="ml-1.5 rounded bg-slate-100 px-1.5 py-0.5 text-[9px] font-bold uppercase text-slate-600">
                                  {row.admin.role === "STAFF" ? "Employee" : "Admin"}
                                </span>
                              </p>
                              <p className="text-[11px] text-slate-400">{row.admin.email}</p>
                            </div>
                          </div>
                        ) : (
                          <span className="text-slate-400">System</span>
                        )}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span
                          className={cn(
                            "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-bold",
                            meta.tone
                          )}
                        >
                          {meta.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-[11px] font-semibold text-slate-600">
                        {row.targetType}
                      </td>
                      <td className="px-4 py-3 text-slate-700 max-w-md truncate">
                        {formatDetails(row)}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

