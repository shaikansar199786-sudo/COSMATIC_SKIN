"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  User as UserIcon,
  Package,
  MapPin,
  Wallet,
  Heart,
  HelpCircle,
  ShieldCheck,
  LogOut,
  Phone,
  ChevronRight,
  Sparkles,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

interface AccountLayoutProps {
  children: React.ReactNode;
}

export function AccountLayout({ children }: AccountLayoutProps) {
  const pathname = usePathname();
  const { user, isLoading, openLoginModal, logout } = useAuth();
  const [isInfluencer, setIsInfluencer] = useState(false);

  useEffect(() => {
    if (!user) {
      setIsInfluencer(false);
      return;
    }
    fetch("/api/account/notifications", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (typeof data?.isInfluencer === "boolean") {
          setIsInfluencer(data.isInfluencer);
        }
      })
      .catch(() => {});
  }, [user]);

  const SIDEBAR_ITEMS = [
    { label: "Account overview", href: "/account", icon: UserIcon, exact: true },
    { label: "My profile", href: "/account/profile", icon: UserIcon, exact: false },
    { label: "My orders", href: "/account/orders", icon: Package, exact: false },
    { label: "My addresses", href: "/account/addresses", icon: MapPin, exact: false },
    { label: "Wallet", href: "/account/wallet", icon: Wallet, exact: false },
    ...(isInfluencer
      ? [{ label: "Affiliate", href: "/account/affiliate", icon: Sparkles, exact: false }]
      : []),
    { label: "Wishlist / saved items", href: "/wishlist", icon: Heart, exact: false },
    { label: "Help & support", href: "/contact", icon: HelpCircle, exact: false },
    { label: "Privacy & security", href: "/privacy", icon: ShieldCheck, exact: false },
  ];

  if (isLoading) {
    return (
      <div className="min-h-[55vh] flex flex-col items-center justify-center p-6 text-center">
        <div className="h-9 w-9 border-2 border-[#162B1F] border-t-transparent rounded-full animate-spin mb-3" />
        <p className="text-xs font-bold text-muted uppercase tracking-wider">Loading your account...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 sm:py-24 text-center space-y-6">
        <div className="mx-auto h-16 w-16 rounded-full bg-[#E7EFE9] border border-[#CFE0D4] flex items-center justify-center text-[#162B1F] shadow-soft">
          <UserIcon className="h-8 w-8" />
        </div>
        <div className="space-y-2">
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-ink">
            Sign In to My Account
          </h1>
          <p className="text-xs sm:text-sm text-muted">
            Access your order history, wallet credits, shipment tracking, and saved delivery addresses.
          </p>
        </div>
        <Button
          onClick={() => openLoginModal(pathname || "/account")}
          className="w-full h-11 text-xs font-bold uppercase tracking-wider bg-[#162B1F] hover:bg-[#234230] text-white shadow-md"
        >
          <Phone className="h-4 w-4 mr-2" />
          Sign In with Mobile OTP
        </Button>
      </div>
    );
  }

  const memberSinceYear = new Date().getFullYear();

  const initials = user.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "O";

  return (
    <div className="bg-white min-h-[75vh]">
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8 pt-6 pb-20 md:pb-16">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-muted mb-7">
          <Link href="/" className="hover:text-ink transition-colors">
            Home
          </Link>
          <ChevronRight className="h-3 w-3 text-muted/70" />
          <span className="text-ink font-medium">My account</span>
        </nav>

        {/* Mobile Horizontal Nav */}
        <nav
          aria-label="Account sections"
          className="flex md:hidden gap-2 overflow-x-auto no-scrollbar border-b border-gray-200 pb-3 mb-6"
        >
          {SIDEBAR_ITEMS.slice(0, 6).map((tab) => {
            const Icon = tab.icon;
            const isActive = tab.exact
              ? pathname === tab.href
              : pathname.startsWith(tab.href);

            return (
              <Link
                key={tab.href}
                href={tab.href}
                prefetch={true}
                className={cn(
                  "flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium transition-all whitespace-nowrap",
                  isActive
                    ? "bg-[#E7EFE9] text-[#162B1F] font-semibold"
                    : "bg-gray-50 text-muted hover:text-ink border border-gray-200"
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
              </Link>
            );
          })}
          <button
            type="button"
            onClick={logout}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium text-red-600 bg-red-50/70 border border-red-200 whitespace-nowrap"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Logout</span>
          </button>
        </nav>

        {/* Desktop 2-Column Layout */}
        <div className="flex flex-col md:flex-row gap-8 lg:gap-14 items-start">
          {/* Left Sidebar (Desktop) */}
          <aside className="hidden md:block md:sticky md:top-28 self-start w-56 lg:w-60 shrink-0">
            {/* Sidebar User Mini Header */}
            <div className="flex items-center gap-3 px-2 pb-5 mb-3">
              <div className="h-10 w-10 rounded-full bg-[#E7EFE9] text-[#162B1F] flex items-center justify-center text-sm font-bold border border-[#CFE0D4] shrink-0">
                {initials}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-ink truncate">
                  {user.name || "OZELIS Member"}
                </p>
                <p className="text-[11px] text-muted">
                  Member since {memberSinceYear}
                </p>
              </div>
            </div>

            {/* Sidebar Nav Links */}
            <nav aria-label="Account navigation" className="space-y-1">
              {SIDEBAR_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = item.exact
                  ? pathname === item.href
                  : pathname.startsWith(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    prefetch={true}
                    className={cn(
                      "flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-[13px] transition-colors",
                      isActive
                        ? "bg-[#E7EFE9] text-[#162B1F] font-semibold"
                        : "text-[#4A5550] hover:bg-gray-50 hover:text-ink font-medium"
                    )}
                  >
                    <Icon
                      className={cn(
                        "h-4 w-4 shrink-0",
                        isActive ? "text-[#162B1F]" : "text-[#667266]"
                      )}
                    />
                    <span>{item.label}</span>
                  </Link>
                );
              })}

              <div className="pt-3 mt-3 border-t border-gray-200">
                <button
                  type="button"
                  onClick={logout}
                  className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-[13px] font-medium text-[#667266] hover:bg-red-50 hover:text-red-600 transition-colors text-left"
                >
                  <LogOut className="h-4 w-4 shrink-0" />
                  <span>Logout</span>
                </button>
              </div>
            </nav>
          </aside>

          {/* Main Content */}
          <main className="flex-1 min-w-0 w-full">{children}</main>
        </div>
      </div>
    </div>
  );
}

