"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Star, Check, EyeOff, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatISTDateTime } from "@/lib/admin/dateRange";

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<any[]>([]);
  const [filter, setFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadReviews = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/reviews?status=${filter}`);
      if (res.ok) {
        const json = await res.json();
        setReviews(json.reviews || []);
      }
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  const updateStatus = async (id: string, status: "APPROVED" | "HIDDEN") => {
    setBusyId(id);
    try {
      const res = await fetch("/api/admin/reviews", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      if (res.ok) {
        await loadReviews();
      }
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold text-[#0F2A1D]">Customer Reviews</h1>
          <p className="text-xs text-gray-600 mt-0.5">
            Approve or hide product reviews. Products display ratings once 3+ approved reviews exist.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {(["ALL", "PENDING", "APPROVED", "HIDDEN"] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setFilter(s)}
              className={cn(
                "min-h-[44px] rounded-xl px-3.5 text-xs font-semibold transition-colors",
                filter === s
                  ? "bg-[#0F2A1D] text-white"
                  : "border border-[#E8E2D9] bg-white text-gray-700 hover:bg-[#FAF7F2]"
              )}
            >
              {s === "ALL" ? "All" : s.charAt(0) + s.slice(1).toLowerCase()}
            </button>
          ))}
          <button
            type="button"
            onClick={loadReviews}
            aria-label="Refresh reviews"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-[#E8E2D9] bg-white text-[#0F2A1D]"
          >
            <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
          </button>
        </div>
      </div>

      {loading ? (
        <div className="rounded-xl border border-[#E8E2D9] bg-white p-8 text-center text-xs text-gray-500">
          Loading reviews...
        </div>
      ) : reviews.length === 0 ? (
        <div className="rounded-xl border border-[#E8E2D9] bg-white p-8 text-center text-xs text-gray-500">
          No customer reviews found in this filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {reviews.map((rev) => (
            <div
              key={rev.id}
              className="rounded-xl border border-[#E8E2D9] bg-white p-5 shadow-sm flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-[#0F2A1D]">{rev.userName}</p>
                    <p className="text-[11px] text-gray-500">
                      Product: {rev.productSlug} · {formatISTDateTime(rev.createdAt)}
                    </p>
                  </div>
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase",
                      rev.status === "APPROVED"
                        ? "bg-emerald-100 text-emerald-800"
                        : rev.status === "HIDDEN"
                        ? "bg-gray-200 text-gray-700"
                        : "bg-amber-100 text-amber-800"
                    )}
                  >
                    {rev.status}
                  </span>
                </div>

                <div className="mt-2 flex items-center gap-1 text-[#C9A24B]">
                  {Array.from({ length: rev.rating || 5 }).map((_, i) => (
                    <Star key={i} className="h-3.5 w-3.5 fill-current" />
                  ))}
                </div>
                {rev.title && <p className="mt-2 text-xs font-bold text-[#0F2A1D]">{rev.title}</p>}
                <p className="mt-1 text-xs text-gray-700 leading-relaxed">{rev.comment}</p>
              </div>

              <div className="flex items-center gap-2 border-t border-gray-100 pt-3">
                {rev.status !== "APPROVED" && (
                  <button
                    type="button"
                    disabled={busyId === rev.id}
                    onClick={() => updateStatus(rev.id, "APPROVED")}
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#0F2A1D] px-3 text-xs font-semibold text-white hover:bg-black"
                  >
                    <Check className="h-3.5 w-3.5" />
                    Approve
                  </button>
                )}
                {rev.status !== "HIDDEN" && (
                  <button
                    type="button"
                    disabled={busyId === rev.id}
                    onClick={() => updateStatus(rev.id, "HIDDEN")}
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#E8E2D9] bg-white px-3 text-xs font-semibold text-gray-700 hover:bg-[#FAF7F2]"
                  >
                    <EyeOff className="h-3.5 w-3.5" />
                    Hide
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

