"use client";

import React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { X } from "lucide-react";

export function ActiveFilterChips() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const activeFilters = [
    { key: "category", label: searchParams.get("category") },
    { key: "size", label: searchParams.get("size") },
    { key: "color", label: searchParams.get("color") },
    {
      key: "maxPrice",
      label: searchParams.get("maxPrice") ? `≤ ₹${searchParams.get("maxPrice")}` : null,
    },
  ].filter((f) => f.label);

  if (!activeFilters.length) return null;

  const removeFilter = (key: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete(key);
    router.push(`/products?${params.toString()}`);
  };

  return (
    <div className="flex flex-wrap items-center gap-2 py-2">
      <span className="text-xs font-medium text-muted">Filters:</span>
      {activeFilters.map((f) => (
        <span
          key={f.key}
          className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium text-ink shadow-xs"
        >
          <span className="capitalize">{f.label}</span>
          <button
            onClick={() => removeFilter(f.key)}
            className="text-muted hover:text-ink"
            aria-label={`Remove filter ${f.label}`}
          >
            <X className="h-3 w-3" />
          </button>
        </span>
      ))}
      <button
        onClick={() => router.push("/products")}
        className="text-xs font-semibold text-brand hover:underline ml-1"
      >
        Clear All
      </button>
    </div>
  );
}

