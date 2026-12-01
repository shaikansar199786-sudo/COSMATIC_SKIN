import React from "react";
import { cn } from "@/lib/utils";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: string;
  icon?: React.ReactNode;
}

export function Input({ className, error, icon, ...props }: InputProps) {
  return (
    <div className="w-full">
      <div className="relative flex items-center">
        {icon && (
          <div className="absolute left-3.5 flex items-center text-muted pointer-events-none">
            {icon}
          </div>
        )}
        <input
          className={cn(
            "flex min-h-[44px] w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-muted transition-colors focus:border-brand focus:ring-1 focus:ring-brand/30 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50",
            icon && "pl-10",
            error && "border-sale focus:border-sale focus:ring-sale/30",
            className
          )}
          {...props}
        />
      </div>
      {error && <p className="mt-1 text-xs text-sale font-medium">{error}</p>}
    </div>
  );
}
