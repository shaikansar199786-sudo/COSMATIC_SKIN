"use client";

import React, { useEffect } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

interface SheetProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export function Sheet({ isOpen, onClose, title, children, footer }: SheetProps) {
  // Prevent body scroll when open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex animate-fade-up">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-ink/50 backdrop-blur-xs transition-opacity duration-300"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Sheet Content: Bottom sheet on mobile (swipeable feel), Right drawer on desktop */}
      <div
        className={cn(
          "relative z-50 flex w-full flex-col bg-surface shadow-float transition-all",
          // Mobile: slides from bottom with rounded top corners
          "bottom-0 mt-auto rounded-t-3xl max-h-[90vh]",
          // Desktop: side drawer on right
          "md:bottom-auto md:top-0 md:right-0 md:ml-auto md:h-full md:max-w-md md:rounded-l-2xl md:rounded-r-none"
        )}
      >
        {/* Mobile drag handle */}
        <div className="flex md:hidden justify-center pt-3 pb-1">
          <div className="h-1.5 w-12 rounded-full bg-line" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-line">
          {title ? (
            <h2 className="font-heading text-lg font-semibold text-ink">{title}</h2>
          ) : (
            <div />
          )}
          <button
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-full text-muted hover:bg-canvas hover:text-ink active:scale-95 transition-all"
            aria-label="Close dialog"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>

        {/* Optional Footer */}
        {footer && (
          <div className="border-t border-line bg-surface p-4">{footer}</div>
        )}
      </div>
    </div>
  );
}
