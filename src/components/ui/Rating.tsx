import React from "react";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface RatingProps {
  value: number; // e.g. 4.8
  count?: number; // e.g. 142 reviews
  size?: "sm" | "md";
  className?: string;
}

export function Rating({ value, count, size = "sm", className }: RatingProps) {
  return (
    <div className={cn("inline-flex items-center gap-1.5", className)}>
      <span className="flex items-center gap-1 rounded bg-emerald-50 px-1.5 py-0.5 text-xs font-semibold text-emerald-800">
        <span className="tabular-nums">{value.toFixed(1)}</span>
        <Star className={cn("fill-current text-emerald-700", size === "sm" ? "h-3 w-3" : "h-3.5 w-3.5")} />
      </span>
      {count !== undefined && (
        <span className="text-xs text-muted tabular-nums">({count})</span>
      )}
    </div>
  );
}

