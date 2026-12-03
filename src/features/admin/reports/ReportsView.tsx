"use client";

import React, { useState, useEffect } from "react";
import { BarChart3, Download, Calendar, TrendingUp, IndianRupee, Users, PackageCheck } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";

const TABS = [
  { id: "sales", label: "Sales & Revenue" },
  { id: "payments", label: "Payments" },
  { id: "status", label: "Orders by Status" },
  { id: "products", label: "Product-wise" },
  { id: "cities", label: "City-wise" },
  { id: "coupons", label: "Coupon Usage" },
  { id: "users", label: "Signups & Logins" },
  { id: "mode", label: "Prepaid vs COD" },
  { id: "rto", label: "RTO & Returns" },
];

export function ReportsView() {
  const { success, error } = useToast();
  const [activeTab, setActiveTab] = useState("sales");
  const [data, setData] = useState<any>({ orders: [], payments: [], users: [], logins: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const res = await fetch("/api/admin/reports");
        const json = await res.json();
        if (json.success) {
          setData(json);
        } else {
          error(json.error || "Failed to load reports");
        }
      } catch (e) {
        error("Network error fetching report data");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const exportCsv = (filename: string, headers: string[], rows: (string | number)[][]) => {
    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${filename}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    success(`Exported ${filename}.csv`);
  };

  const totalRevenue = (data.orders || []).reduce(
    (acc: number, o: any) => acc + (o.status !== "CANCELLED" ? o.totalAmount : 0),
    0
  );
  const totalOrders = (data.orders || []).length;
  const prepaidCount = (data.orders || []).filter((o: any) => o.paymentMode === "PREPAID").length;
  const codCount = (data.orders || []).filter((o: any) => o.paymentMode === "COD").length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-gold/20 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <BarChart3 className="h-6 w-6 text-gold-dark" />
            <h1 className="font-heading text-2xl font-bold text-ink">Business Reports & Analytics</h1>
          </div>
          <p className="text-xs text-muted mt-1">
            Tabular breakdowns, analytics, and CSV exports across all OZELIS sales channels.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            onClick={() => {
              const rows = (data.refunds || []).map((r: any) => [
                r.order?.orderNumber || r.id,
                new Date(r.createdAt).toISOString().split("T")[0],
                r.amount,
                r.destination,
                r.status,
                r.razorpayRefundId || "",
              ]);
              exportCsv(
                "ozelis_refunds_report",
                ["Order", "Date", "Amount", "Destination", "Status", "RazorpayRefundId"],
                rows
              );
            }}
            className="min-h-[44px] flex items-center gap-2"
          >
            <Download className="h-4 w-4" />
            <span>Export Refunds CSV</span>
          </Button>
          <Button
            onClick={() => {
              const rows = (data.orders || []).map((o: any) => [
                o.id,
                o.status,
                o.paymentMode,
                o.totalAmount,
                o.city || "N/A",
                new Date(o.createdAt).toLocaleDateString(),
              ]);
              exportCsv(`ozelis_${activeTab}_report`, ["Order ID", "Status", "Payment", "Amount", "City", "Date"], rows);
            }}
            className="min-h-[44px] flex items-center gap-2 shadow-gold"
          >
            <Download className="h-4 w-4" />
            <span>Export CSV</span>
          </Button>
        </div>
      </div>

      {/* Top Stat Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-gold/20 bg-white p-4 shadow-soft">
          <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Total Net Sales</p>
          <p className="text-xl font-extrabold text-ink mt-1">₹{totalRevenue.toLocaleString("en-IN")}</p>
        </div>
        <div className="rounded-2xl border border-gold/20 bg-white p-4 shadow-soft">
          <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Total Orders</p>
          <p className="text-xl font-extrabold text-ink mt-1">{totalOrders}</p>
        </div>
        <div className="rounded-2xl border border-gold/20 bg-white p-4 shadow-soft">
          <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Prepaid / COD</p>
          <p className="text-xl font-extrabold text-ink mt-1">
            {prepaidCount} <span className="text-xs text-muted font-normal">/ {codCount}</span>
          </p>
        </div>
        <div className="rounded-2xl border border-gold/20 bg-white p-4 shadow-soft">
          <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Total Users</p>
          <p className="text-xl font-extrabold text-ink mt-1">{(data.users || []).length}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2 border-b border-gold/15 no-scrollbar">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
              activeTab === tab.id
                ? "bg-gold text-ink font-extrabold shadow-xs"
                : "bg-white text-muted border border-gold/20 hover:text-ink hover:border-gold"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Table Content */}
      <div className="rounded-2xl border border-gold/20 bg-white overflow-hidden shadow-soft">
        <div className="px-5 py-3.5 border-b border-gold/15 bg-[#FAF7F2] font-bold text-xs uppercase tracking-wider text-bronze-dark">
          {TABS.find((t) => t.id === activeTab)?.label} Data
        </div>

        {loading ? (
          <div className="p-12 text-center text-sm text-muted">Loading metrics...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAF8F5] border-b border-gold/15 text-muted uppercase tracking-wider">
                <tr>
                  <th className="p-3.5">ID / Reference</th>
                  <th className="p-3.5">Date</th>
                  <th className="p-3.5">Metric / Mode</th>
                  <th className="p-3.5">Value</th>
                  <th className="p-3.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gold/10">
                {(data.orders || []).slice(0, 15).map((o: any) => (
                  <tr key={o.id} className="hover:bg-[#FAF8F5]">
                    <td className="p-3.5 font-mono text-[11px] font-bold text-ink">{o.id}</td>
                    <td className="p-3.5 text-muted">{new Date(o.createdAt).toLocaleDateString()}</td>
                    <td className="p-3.5 font-semibold text-ink">{o.paymentMode}</td>
                    <td className="p-3.5 font-bold text-ink">₹{o.totalAmount}</td>
                    <td className="p-3.5">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-moss/15 text-moss">
                        {o.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

