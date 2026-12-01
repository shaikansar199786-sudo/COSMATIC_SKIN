import React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "gold";
  size?: "sm" | "md" | "lg";
  isLoading?: boolean;
}

export function Button({
  className,
  variant = "primary",
  size = "md",
  isLoading = false,
  children,
  disabled,
  ...props
}: ButtonProps) {
  // Mobile-first: 44px minimum touch target for accessibility
  const baseStyles =
    "inline-flex items-center justify-center font-medium rounded-full transition-all duration-200 active:scale-[0.98] focus:outline-none disabled:opacity-50 disabled:pointer-events-none disabled:active:scale-100 select-none";

  const variants = {
    primary: "bg-brand text-white hover:bg-brand-dark shadow-sm hover:shadow",
    secondary: "bg-ink text-white hover:bg-black shadow-sm",
    outline: "border border-line bg-surface text-ink hover:bg-canvas hover:border-muted",
    ghost: "text-ink hover:bg-canvas",
    gold: "bg-gold text-white hover:opacity-95 shadow-sm",
  };

  const sizes = {
    sm: "min-h-[36px] px-3.5 text-xs",
    md: "min-h-[44px] px-5 text-sm", // Standard 44px touch target
    lg: "min-h-[50px] px-7 text-base font-semibold",
  };

  return (
    <button
      className={cn(baseStyles, variants[variant], sizes[size], className)}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <span className="flex items-center gap-2">
          <svg className="h-4 w-4 animate-spin text-current" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
          </svg>
          <span>Loading...</span>
        </span>
      ) : (
        children
      )}
    </button>
  );
}
