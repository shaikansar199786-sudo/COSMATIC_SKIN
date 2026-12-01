import React from "react";
import { TrendingUp, TrendingDown } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string;
  change?: string;
  isPositive?: boolean;
  sparkline?: number[];
}

export function StatCard({
  title,
  value,
  change,
  isPositive = true,
  sparkline = [20, 35, 28, 45, 60, 52, 70],
}: StatCardProps) {
  // Simple SVG sparkline
  const max = Math.max(...sparkline, 1);
  const min = Math.min(...sparkline, 0);
  const range = max - min || 1;

  const points = sparkline
    .map((val, idx) => {
      const x = (idx / (sparkline.length - 1)) * 100;
      const y = 30 - ((val - min) / range) * 24;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <div className="rounded-3xl border border-line bg-surface p-5 shadow-soft transition-all hover:shadow-card">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-muted">
          {title}
        </span>
        {change && (
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold ${
              isPositive
                ? "bg-emerald-50 text-emerald-800"
                : "bg-rose-50 text-rose-800"
            }`}
          >
            {isPositive ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
            <span>{change}</span>
          </span>
        )}
      </div>

      <div className="mt-3 flex items-end justify-between">
        <p className="font-heading text-2xl sm:text-3xl font-bold text-ink tabular-nums">
          {value}
        </p>

        {/* Mini Sparkline Chart */}
        <div className="w-24 h-8 shrink-0">
          <svg className="w-full h-full overflow-visible" viewBox="0 0 100 30">
            <polyline
              fill="none"
              stroke={isPositive ? "#2F7D5B" : "#D6334F"}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={points}
            />
          </svg>
        </div>
      </div>
    </div>
  );
}
