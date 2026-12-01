"use client";

import React from "react";
import { Info, LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  tooltip?: string;
  icon?: LucideIcon;
  trend?: {
    value: string;
    isPositive?: boolean;
    label?: string;
  };
  highlight?: boolean;
  className?: string;
}

export function StatCard({
  title,
  value,
  subtitle,
  tooltip,
  icon: Icon,
  trend,
  highlight = false,
  className,
}: StatCardProps) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl border p-5 transition-all duration-200",
        highlight
          ? "border-[#0F2A1D] bg-gradient-to-br from-[#0F2A1D] to-[#163827] text-white shadow-md"
          : "border-slate-200/90 bg-white text-[#0F2A1D] shadow-[0_1px_3px_rgba(15,23,42,0.05)] hover:border-slate-300",
        className
      )}
    >
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <p
            className={cn(
              "text-[11px] font-semibold uppercase tracking-wider flex items-center gap-1",
              highlight ? "text-[#C9A24B]" : "text-gray-500"
            )}
          >
            <span>{title}</span>
            {tooltip && (
              <span title={tooltip} className="cursor-help inline-flex items-center">
                <Info className="h-3 w-3 opacity-75" aria-label={tooltip} />
              </span>
            )}
          </p>
          <p
            className={cn(
              "text-2xl font-bold tracking-tight",
              highlight ? "text-white" : "text-[#0F2A1D]"
            )}
          >
            {value}
          </p>
        </div>

        {Icon && (
          <div
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-lg",
              highlight
                ? "bg-white/10 text-[#C9A24B]"
                : "bg-[#FAF7F2] text-[#0F2A1D] border border-[#E8E2D9]"
            )}
          >
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>

      {(subtitle || trend) && (
        <div className="mt-3 flex items-center gap-2 text-xs">
          {trend && (
            <span
              className={cn(
                "inline-flex items-center font-semibold",
                trend.isPositive ? "text-emerald-500" : "text-rose-500"
              )}
            >
              {trend.value}
            </span>
          )}
          {subtitle && (
            <span
              className={cn(
                "text-[11px]",
                highlight ? "text-white/70" : "text-gray-500"
              )}
            >
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

