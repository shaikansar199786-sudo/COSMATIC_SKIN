import React from "react";
import { cn } from "@/lib/utils";

interface BadgeProps {
  children: React.ReactNode;
  variant?: "brand" | "sale" | "gold" | "success" | "outline" | "secondary";
  className?: string;
}

export function Badge({ children, variant = "brand", className }: BadgeProps) {
  const variants = {
    brand: "bg-brand/10 text-brand border-brand/20",
    sale: "bg-sale text-white font-semibold",
    gold: "bg-gold/15 text-gold border-gold/30 font-medium",
    success: "bg-success/10 text-success border-success/20",
    outline: "border-line text-muted bg-surface",
    secondary: "bg-canvas text-ink border-line",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-wide uppercase tabular-nums",
        variants[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
