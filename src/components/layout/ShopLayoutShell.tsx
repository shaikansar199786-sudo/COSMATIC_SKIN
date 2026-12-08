"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { TopBar, BottomNav } from "@/components/layout";
import { LiveStorefrontSync } from "@/components/layout/LiveStorefrontSync";

export function ShopLayoutShell({
  children,
  footer,
}: {
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  const pathname = usePathname();
  const isCheckout = pathname === "/checkout";

  if (isCheckout) {
    return (
      <div className="flex min-h-screen flex-col bg-white text-ink">
        <LiveStorefrontSync />
        <TopBar />
        <main className="flex-1 pb-24 md:pb-0">{children}</main>
        {footer}
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-white text-ink">
      <LiveStorefrontSync />
      <TopBar />
      <main className="flex-1 pb-24 md:pb-0">{children}</main>
      {footer}
      <BottomNav />
    </div>
  );
}

