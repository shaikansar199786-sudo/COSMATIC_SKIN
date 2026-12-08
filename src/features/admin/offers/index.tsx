"use client";

import React from "react";
import Link from "next/link";
import { Tag, ArrowRight } from "lucide-react";
import { CartTiersManager } from "./CartTiersManager";

export function AdminOffersView() {
  return (
    <div className="space-y-6 pb-20 w-full">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold text-[#0F2A1D]">
            Cart Bundle Tiers
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Configure the locking progress bar &amp; automatic rewards shown inside the customer&apos;s Cart.
          </p>
        </div>

        <Link
          href="/admin/coupons"
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#0F2A1D] hover:bg-slate-50 transition-colors self-start"
        >
          <Tag className="h-3.5 w-3.5 text-amber-600" />
          <span>Manage Coupon Codes</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <CartTiersManager />
    </div>
  );
}

export default AdminOffersView;
