"use client";

import React from "react";
import Link from "next/link";

export default function AdminError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto max-w-xl px-4 py-16 text-center space-y-4">
      <h1 className="font-heading text-xl font-bold text-[#0F2A1D]">
        Admin view encountered an error
      </h1>
      <p className="text-xs text-slate-600">
        Please retry or return to the Admin Dashboard.
      </p>
      <div className="flex items-center justify-center gap-3 pt-2">
        <button
          type="button"
          onClick={reset}
          className="min-h-[36px] rounded-lg bg-[#0F2A1D] px-4 text-xs font-semibold text-white hover:bg-black"
        >
          Retry
        </button>
        <Link
          href="/admin"
          className="inline-flex min-h-[36px] items-center rounded-lg border border-slate-200 bg-white px-4 text-xs font-semibold text-[#0F2A1D] hover:bg-slate-50"
        >
          Dashboard
        </Link>
      </div>
    </div>
  );
}

