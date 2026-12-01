"use client";

import React from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { formatPrice } from "@/lib/utils";
import type { DashboardData } from "./queries";

interface DashboardChartsProps {
  charts: DashboardData["charts"];
}

export function DashboardCharts({ charts }: DashboardChartsProps) {
  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      {/* 1. Daily Sales & Sign-ups */}
      <div className="rounded-xl border border-[#E8E2D9] bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-start justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[#0F2A1D]">Daily Sales & Sign-ups</h3>
            <p className="text-xs text-gray-500">
              Valid non-test order revenue and new sign-ups (IST; today shows activity recorded so far)
            </p>
          </div>
        </div>
        {charts.dailyTrend.length === 0 ? (
          <div className="flex h-56 items-center justify-center rounded-lg bg-[#FAF7F2] text-xs text-gray-500">
            No sales or sign-up activity in this date range.
          </div>
        ) : (
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={charts.dailyTrend} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="ozelisSalesGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0F2A1D" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#0F2A1D" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#EFECE6" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#6B7280" }} />
                <YAxis
                  tick={{ fontSize: 11, fill: "#6B7280" }}
                  tickFormatter={(v) => `₹${v}`}
                  width={56}
                />
                <Tooltip
                  formatter={(value: any, name: any) =>
                    name === "sales" ? [formatPrice(Number(value || 0)), "Sales"] : [value, "Sign-ups"]
                  }
                  contentStyle={{
                    borderRadius: "10px",
                    borderColor: "#E8E2D9",
                    fontSize: "12px",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="sales"
                  stroke="#0F2A1D"
                  strokeWidth={2}
                  fill="url(#ozelisSalesGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* 2. Orders by Status */}
      <div className="rounded-xl border border-[#E8E2D9] bg-white p-5 shadow-sm">
        <div className="mb-4">
          <h3 className="text-sm font-bold text-[#0F2A1D]">Orders by Status</h3>
          <p className="text-xs text-gray-500">
            Only statuses with active orders in this period are shown
          </p>
        </div>
        {charts.ordersByStatus.length === 0 ? (
          <div className="flex h-56 items-center justify-center rounded-lg bg-[#FAF7F2] text-xs text-gray-500">
            No orders yet in this period.
          </div>
        ) : (
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={charts.ordersByStatus}
                layout="vertical"
                margin={{ top: 4, right: 16, left: 10, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#EFECE6" horizontal={false} />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: "#6B7280" }} />
                <YAxis
                  type="category"
                  dataKey="label"
                  width={130}
                  tick={{ fontSize: 11, fill: "#0F2A1D" }}
                />
                <Tooltip
                  formatter={(value: any) => [value, "Orders"]}
                  contentStyle={{
                    borderRadius: "10px",
                    borderColor: "#E8E2D9",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="count" fill="#2E6F40" radius={[0, 6, 6, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* 3. Top 5 Selling Products */}
      <div className="rounded-xl border border-[#E8E2D9] bg-white p-5 shadow-sm">
        <div className="mb-4">
          <h3 className="text-sm font-bold text-[#0F2A1D]">Top 5 Selling Products</h3>
          <p className="text-xs text-gray-500">
            Published OZELIS products ranked by valid order revenue
          </p>
        </div>
        {charts.topProducts.length === 0 ? (
          <div className="flex h-52 items-center justify-center rounded-lg bg-[#FAF7F2] text-xs text-gray-500">
            No product sales recorded in this period.
          </div>
        ) : (
          <div className="space-y-3">
            {charts.topProducts.map((prod, idx) => {
              const maxRev = charts.topProducts[0]?.revenue || 1;
              const pct = Math.max(8, Math.round((prod.revenue / maxRev) * 100));
              return (
                <div key={prod.slug} className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#0F2A1D] truncate">
                      {idx + 1}. {prod.name}
                    </span>
                    <span className="shrink-0 font-bold text-[#0F2A1D] tabular-nums">
                      {formatPrice(prod.revenue)} · {prod.units} sold
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#F3EFE9]">
                    <div
                      className="h-full rounded-full bg-[#C9A24B]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 4. Coupon Usage */}
      <div className="rounded-xl border border-[#E8E2D9] bg-white p-5 shadow-sm">
        <div className="mb-4">
          <h3 className="text-sm font-bold text-[#0F2A1D]">Coupon Usage</h3>
          <p className="text-xs text-gray-500">
            Promo codes redeemed on valid orders in this date range
          </p>
        </div>
        {charts.couponUsage.length === 0 ? (
          <div className="flex h-52 items-center justify-center rounded-lg bg-[#FAF7F2] text-xs text-gray-500">
            No coupons used in this date range.
          </div>
        ) : (
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.couponUsage} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EFECE6" />
                <XAxis dataKey="code" tick={{ fontSize: 11, fill: "#0F2A1D" }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#6B7280" }} />
                <Tooltip
                  formatter={(value: any, name: any) =>
                    name === "uses" ? [value, "Orders"] : [formatPrice(Number(value || 0)), "Discount"]
                  }
                  contentStyle={{
                    borderRadius: "10px",
                    borderColor: "#E8E2D9",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="uses" fill="#0F2A1D" radius={[6, 6, 0, 0]} barSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}

