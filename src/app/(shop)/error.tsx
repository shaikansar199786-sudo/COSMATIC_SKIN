"use client";

import React from "react";
import Link from "next/link";

export default function ShopError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center space-y-4">
      <h1 className="font-heading text-2xl font-bold text-[#0F2A1D]">
        Something went wrong
      </h1>
      <p className="text-xs text-slate-600">
        We couldn&apos;t load this page right now. Please try again or return home.
      </p>
      <div className="flex items-center justify-center gap-3 pt-2">
        <button
          type="button"
          onClick={reset}
          className="min-h-[40px] rounded-xl bg-[#0F2A1D] px-5 text-xs font-semibold text-white hover:bg-black"
        >
          Try Again
        </button>
        <Link
          href="/"
          className="inline-flex min-h-[40px] items-center rounded-xl border border-slate-200 bg-white px-5 text-xs font-semibold text-[#0F2A1D] hover:bg-slate-50"
        >
          Back to Home
        </Link>
      </div>
    </div>
  );
}

