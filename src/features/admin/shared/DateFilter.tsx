"use client";

import React, { useState } from "react";
import { Calendar, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export type DateFilterPreset = "today" | "yesterday" | "7d" | "30d" | "this_month" | "custom";

interface DateFilterProps {
  value: DateFilterPreset;
  customStart?: string;
  customEnd?: string;
  onChange: (preset: DateFilterPreset, customStart?: string, customEnd?: string) => void;
  className?: string;
}

const PRESETS: { id: DateFilterPreset; label: string }[] = [
  { id: "today", label: "Today" },
  { id: "yesterday", label: "Yesterday" },
  { id: "7d", label: "7 Days" },
  { id: "30d", label: "30 Days" },
  { id: "this_month", label: "This Month" },
  { id: "custom", label: "Custom" },
];

export function DateFilter({
  value,
  customStart = "",
  customEnd = "",
  onChange,
  className,
}: DateFilterProps) {
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [startInput, setStartInput] = useState(customStart);
  const [endInput, setEndInput] = useState(customEnd);

  const handlePresetClick = (preset: DateFilterPreset) => {
    if (preset === "custom") {
      setShowCustomModal(true);
    } else {
      setShowCustomModal(false);
      onChange(preset);
    }
  };

  const handleApplyCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (startInput && endInput) {
      onChange("custom", startInput, endInput);
      setShowCustomModal(false);
    }
  };

  return (
    <div className={cn("relative flex flex-wrap items-center gap-1.5", className)}>
      <div className="flex flex-wrap items-center gap-0.5 rounded-xl border border-slate-200 bg-slate-50/90 p-1 shadow-xs">
        <Calendar className="ml-2 mr-1.5 h-3.5 w-3.5 text-[#0F2A1D]/60" />
        {PRESETS.map((p) => {
          const isActive = value === p.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => handlePresetClick(p.id)}
              className={cn(
                "min-h-[34px] rounded-lg px-3 py-1 text-xs font-medium transition-all",
                isActive
                  ? "bg-[#0F2A1D] text-white shadow-sm font-semibold"
                  : "text-slate-600 hover:bg-white hover:text-[#0F2A1D]"
              )}
            >
              {p.label}
            </button>
          );
        })}
      </div>

      {/* Custom Date Range Popover */}
      {showCustomModal && (
        <div className="absolute right-0 top-full z-30 mt-2 w-72 rounded-xl border border-[#C9A24B]/30 bg-white p-4 shadow-xl">
          <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#0F2A1D]">
            Select Custom Range (IST)
          </div>
          <form onSubmit={handleApplyCustom} className="space-y-3">
            <div>
              <label className="mb-1 block text-[11px] font-medium text-gray-600">
                Start Date
              </label>
              <input
                type="date"
                value={startInput}
                onChange={(e) => setStartInput(e.target.value)}
                required
                className="w-full rounded-md border border-[#E8E2D9] px-2.5 py-1.5 text-xs text-gray-800 focus:border-[#C9A24B] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-medium text-gray-600">
                End Date
              </label>
              <input
                type="date"
                value={endInput}
                onChange={(e) => setEndInput(e.target.value)}
                required
                className="w-full rounded-md border border-[#E8E2D9] px-2.5 py-1.5 text-xs text-gray-800 focus:border-[#C9A24B] focus:outline-none"
              />
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowCustomModal(false)}
                className="rounded-md px-2.5 py-1 text-xs text-gray-500 hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-md bg-[#0F2A1D] px-3 py-1 text-xs font-medium text-[#FAF7F2] hover:bg-[#0F2A1D]/90"
              >
                Apply Range
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

