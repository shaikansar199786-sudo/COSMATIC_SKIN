"use client";

import React from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  LineChart,
  Line,
} from "recharts";
import { StatCard } from "@/components/admin/StatCard";

const MONTHLY_REVENUE = [
  { month: "Jun", gmv: 340000, net: 110000 },
  { month: "Jul", gmv: 420000, net: 135000 },
  { month: "Aug", gmv: 490000, net: 160000 },
  { month: "Sep", gmv: 580000, net: 195000 },
  { month: "Oct", gmv: 740000, net: 245000 },
  { month: "Nov", gmv: 984200, net: 320000 },
];

export function AdminRevenueView() {
  return (
    <div className="space-y-6 sm:space-y-8 pb-12">
      <div>
        <h1 className="font-heading text-2xl sm:text-3xl font-bold text-ink">
          Revenue & Financial Overview
        </h1>
        <p className="text-xs text-muted mt-0.5">
          Gross Merchandise Value (GMV), net margins, discount impact and refunds
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          title="Gross Merchandise Value (GMV)"
          value="₹9,84,200"
          change="+33% MoM growth"
          isPositive={true}
          sparkline={[34, 42, 49, 58, 74, 98]}
        />
        <StatCard
          title="Net Operating Margin"
          value="32.5%"
          change="+2.4% margin expansion"
          isPositive={true}
          sparkline={[28, 29, 30, 31, 31.8, 32.5]}
        />
        <StatCard
          title="Discount & Return Rate"
          value="4.2%"
          change="Low return rate"
          isPositive={true}
          sparkline={[6, 5.5, 5.1, 4.8, 4.4, 4.2]}
        />
      </div>

      {/* Monthly Revenue Bar Chart */}
      <div className="rounded-3xl border border-line bg-surface p-5 sm:p-6 shadow-soft">
        <h2 className="font-heading text-lg font-bold text-ink mb-4">
          Monthly Revenue Trajectory (GMV vs Net)
        </h2>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={MONTHLY_REVENUE}>
              <XAxis dataKey="month" stroke="#7E818C" fontSize={11} />
              <YAxis
                stroke="#7E818C"
                fontSize={11}
                tickFormatter={(v) => `₹${v / 1000}k`}
              />
              <Tooltip formatter={(value: any) => [`₹${Number(value).toLocaleString()}`, ""]} />
              <Bar dataKey="gmv" fill="#B4533C" name="GMV" radius={[6, 6, 0, 0]} />
              <Bar dataKey="net" fill="#C8A27A" name="Net Profit" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

export default AdminRevenueView;

