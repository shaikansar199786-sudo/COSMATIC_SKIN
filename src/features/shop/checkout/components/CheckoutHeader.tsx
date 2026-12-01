"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Lock } from "lucide-react";
import { siteConfig } from "@/lib/site";

export function CheckoutHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-[#E8E8E8] bg-white/95 backdrop-blur-md">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 h-16 grid grid-cols-3 items-center">
        {/* Left: Back to Bag */}
        <div className="flex items-center justify-start">
          <Link
            href="/bag"
            className="inline-flex items-center gap-1.5 min-h-[44px] px-2 -ml-2 rounded-[12px] text-xs sm:text-sm font-medium text-[#0F2A1D] hover:text-[#997125] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A24B] transition-colors"
            aria-label="Back to shopping bag"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" />
            <span className="hidden xs:inline">Back to Bag</span>
            <span className="xs:hidden">Bag</span>
          </Link>
        </div>

        {/* Center: OZELIS Logo */}
        <div className="flex items-center justify-center">
          <Link
            href="/"
            className="inline-flex items-center justify-center min-h-[44px] px-2 rounded-[12px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A24B]"
            aria-label="OZELIS Home"
          >
            <div className="relative h-9 w-28 sm:h-10 sm:w-32">
              <Image
                src={siteConfig.logo}
                alt="OZELIS"
                fill
                sizes="(max-width: 640px) 112px, 128px"
                priority
                className="object-contain"
              />
            </div>
          </Link>
        </div>

        {/* Right: Secure Checkout */}
        <div className="flex items-center justify-end">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF8E7] border border-[#C9A24B]/40 px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-xs font-semibold text-[#0F2A1D]">
            <Lock className="h-3.5 w-3.5 text-[#C9A24B] shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Secure Checkout</span>
            <span className="sm:hidden">Secure</span>
          </div>
        </div>
      </div>
    </header>
  );
}

