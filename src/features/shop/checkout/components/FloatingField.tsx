"use client";

import React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface FloatingFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
  error?: string;
  isValid?: boolean;
  prefixText?: string;
  rightAdornment?: React.ReactNode;
}

export const FloatingField = React.forwardRef<HTMLInputElement, FloatingFieldProps>(
  ({ id, label, error, isValid, prefixText, rightAdornment, className, value, ...props }, ref) => {
    const hasValue = value !== undefined && value !== null && String(value).length > 0;
    const errorId = `${id}-error`;

    return (
      <div className="w-full">
        <div className="relative">
          {prefixText && (
            <span
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 pt-2 text-xs font-bold text-[#667266]"
              aria-hidden="true"
            >
              {prefixText}
            </span>
          )}

          <input
            ref={ref}
            id={id}
            value={value}
            placeholder=" "
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : undefined}
            className={cn(
              "peer w-full min-h-[50px] rounded-[12px] border bg-white pt-5 pb-1.5 text-sm text-[#0F2A1D] transition-colors duration-200",
              "focus:outline-none focus:ring-2 focus:ring-[#C9A24B]/30 focus:border-[#C9A24B]",
              prefixText ? "pl-12 pr-10" : "px-3.5 pr-10",
              error
                ? "border-red-500 focus:border-red-500 focus:ring-red-200"
                : isValid
                  ? "border-emerald-600/60"
                  : "border-[#E8E8E8]",
              className
            )}
            {...props}
          />

          <label
            htmlFor={id}
            className={cn(
              "pointer-events-none absolute top-1.5 text-[11px] font-semibold transition-all duration-200",
              "peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:text-xs peer-placeholder-shown:font-medium",
              "peer-focus:top-1.5 peer-focus:translate-y-0 peer-focus:text-[11px] peer-focus:font-semibold",
              prefixText
                ? hasValue
                  ? "left-12"
                  : "left-12 peer-focus:left-12"
                : "left-3.5",
              error
                ? "text-red-600"
                : "text-[#667266] peer-focus:text-[#0F2A1D]"
            )}
          >
            {label}
          </label>

          <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
            {rightAdornment}
            {!rightAdornment && isValid && !error && (
              <span
                className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-50 text-emerald-700"
                aria-hidden="true"
              >
                <Check className="h-3.5 w-3.5 stroke-[2.5]" />
              </span>
            )}
          </div>
        </div>

        {error && (
          <p id={errorId} role="alert" className="mt-1.5 text-[11px] font-medium text-red-600">
            {error}
          </p>
        )}
      </div>
    );
  }
);

FloatingField.displayName = "FloatingField";

