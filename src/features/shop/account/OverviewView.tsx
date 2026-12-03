"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  ShoppingBag,
  MapPin,
  Wallet,
  ArrowUpRight,
  ArrowRight,
  Pencil,
  HelpCircle,
  ShieldCheck,
  Bell,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { formatPrice } from "@/lib/utils";

export function OverviewView() {
  const { user, ensureFullProfile } = useAuth();
  const [totalOrders, setTotalOrders] = useState<number>(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user && user.addresses === undefined) {
      ensureFullProfile();
    }
  }, [user, ensureFullProfile]);

  useEffect(() => {
    async function fetchOverview() {
      try {
        setLoading(true);
        const res = await fetch("/api/orders?page=1&limit=1", {
          cache: "no-store",
        });
        if (res.ok) {
          const data = await res.json();
          setTotalOrders(data.pagination?.total || 0);
        }
      } catch (err) {
        console.error("Overview fetch error:", err);
      } finally {
        setLoading(false);
      }
    }

    if (user) {
      fetchOverview();
    }
  }, [user]);

  const savedAddressesCount = user?.addresses?.length || 0;
  const firstName = user?.name ? user.name.split(" ")[0] : "Member";

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "O";

  const memberSinceLabel = new Date().toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const padCount = (n: number) => String(n).padStart(2, "0");

  const displayEmail =
    user?.email && !user.email.startsWith("guest_")
      ? user.email
      : "Add email in profile";

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div>
        <h1 className="font-heading text-2xl sm:text-3xl font-semibold text-ink tracking-tight">
          Welcome back, {firstName}.
        </h1>
        <p className="text-sm text-muted mt-1">
          A little space, all yours.
        </p>
      </div>

      {/* Main Profile Summary Card */}
      <div className="rounded-xl border border-[#E5EAE7] bg-white p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#EEF2EF]">
          <div className="flex items-center gap-4">
            <div className="relative h-16 w-16 rounded-full bg-[#E7EFE9] text-[#162B1F] flex items-center justify-center text-xl font-bold border border-[#CFE0D4] shrink-0">
              {initials}
              <Link
                href="/account/profile"
                aria-label="Edit profile"
                className="absolute -bottom-0.5 -right-0.5 h-6 w-6 rounded-full bg-[#162B1F] text-white flex items-center justify-center border-2 border-white hover:bg-[#234230] transition-colors"
              >
                <Pencil className="h-3 w-3" />
              </Link>
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-semibold text-ink">
                {user?.name || "OZELIS Member"}
              </h2>
              <p className="text-xs text-muted mt-0.5">
                Member since {memberSinceLabel}
              </p>
            </div>
          </div>

          <Link
            href="/account/profile"
            className="inline-flex items-center justify-center px-4 py-2 rounded-lg border border-[#DCE3DF] bg-white text-xs font-medium text-ink hover:bg-gray-50 transition-colors self-start sm:self-auto"
          >
            Edit profile
          </Link>
        </div>

        {/* Metadata Columns */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pt-5">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">
              EMAIL ADDRESS
            </p>
            <p className="text-xs sm:text-sm font-medium text-ink mt-1 truncate">
              {displayEmail}
            </p>
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">
              MOBILE NUMBER
            </p>
            <p className="text-xs sm:text-sm font-medium text-ink mt-1 tabular-nums">
              {user?.phone ? `+91 ${user.phone}` : "Not linked"}
            </p>
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">
              ACCOUNT STATUS
            </p>
            <p className="text-xs sm:text-sm font-medium text-[#2E6F40] mt-1">
              Verified member
            </p>
          </div>
        </div>
      </div>

      {/* 3-Column KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Card 1: My orders */}
        <Link
          href="/account/orders"
          className="group rounded-xl border border-[#E5EAE7] bg-white p-5 hover:border-[#B9CCC0] transition-colors flex flex-col justify-between min-h-[140px]"
        >
          <div className="flex items-center justify-between text-[#4A5550]">
            <ShoppingBag className="h-4 w-4" />
            <ArrowUpRight className="h-4 w-4 text-muted group-hover:text-ink transition-colors" />
          </div>
          <div className="mt-5">
            <p className="text-2xl sm:text-3xl font-semibold text-ink tabular-nums">
              {loading ? "—" : padCount(totalOrders)}
            </p>
            <p className="text-xs font-semibold text-ink mt-1.5">My orders</p>
            <p className="text-[11px] text-muted mt-0.5">
              Orders on their way
            </p>
          </div>
        </Link>

        {/* Card 2: My addresses */}
        <Link
          href="/account/addresses"
          className="group rounded-xl border border-[#E5EAE7] bg-white p-5 hover:border-[#B9CCC0] transition-colors flex flex-col justify-between min-h-[140px]"
        >
          <div className="flex items-center justify-between text-[#4A5550]">
            <MapPin className="h-4 w-4" />
            <ArrowUpRight className="h-4 w-4 text-muted group-hover:text-ink transition-colors" />
          </div>
          <div className="mt-5">
            <p className="text-2xl sm:text-3xl font-semibold text-ink tabular-nums">
              {padCount(savedAddressesCount)}
            </p>
            <p className="text-xs font-semibold text-ink mt-1.5">My addresses</p>
            <p className="text-[11px] text-muted mt-0.5">
              Saved destinations
            </p>
          </div>
        </Link>

        {/* Card 3: Wallet */}
        <Link
          href="/account/wallet"
          className="group rounded-xl border border-[#E5EAE7] bg-white p-5 hover:border-[#B9CCC0] transition-colors flex flex-col justify-between min-h-[140px]"
        >
          <div className="flex items-center justify-between text-[#4A5550]">
            <Wallet className="h-4 w-4" />
            <ArrowUpRight className="h-4 w-4 text-muted group-hover:text-ink transition-colors" />
          </div>
          <div className="mt-5">
            <p className="text-2xl sm:text-3xl font-semibold text-ink tabular-nums">
              {formatPrice(0)}
            </p>
            <p className="text-xs font-semibold text-ink mt-1.5">OZELIS Wallet</p>
            <p className="text-[11px] text-muted mt-0.5">
              Store credits &amp; rewards
            </p>
          </div>
        </Link>
      </div>

      {/* Bottom 2-Column Info & Preferences */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Left: Account information */}
        <div className="rounded-xl border border-[#E5EAE7] bg-white p-5 sm:p-6">
          <h3 className="text-sm font-semibold text-ink mb-4">
            Account information
          </h3>
          <div className="divide-y divide-[#EEF2EF]">
            <Link
              href="/account/wallet"
              className="flex items-center justify-between py-3.5 first:pt-0 group"
            >
              <div>
                <p className="text-xs sm:text-sm font-medium text-ink">
                  Wallet &amp; store credits
                </p>
                <p className="text-[11px] text-muted mt-0.5">
                  Balance: {formatPrice(0)} • Instant checkout perks
                </p>
              </div>
              <ArrowRight className="h-4 w-4 text-[#4A5550] group-hover:translate-x-0.5 transition-transform" />
            </Link>

            <Link
              href="/account/addresses"
              className="flex items-center justify-between py-3.5 last:pb-0 group"
            >
              <div>
                <p className="text-xs sm:text-sm font-medium text-ink">
                  My addresses
                </p>
                <p className="text-[11px] text-muted mt-0.5">
                  Home and office, ready at checkout
                </p>
              </div>
              <ArrowRight className="h-4 w-4 text-[#4A5550] group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>
        </div>

        {/* Right: Preferences & support */}
        <div className="rounded-xl border border-[#E5EAE7] bg-white p-5 sm:p-6">
          <h3 className="text-sm font-semibold text-ink mb-4">
            Preferences &amp; support
          </h3>
          <div className="divide-y divide-[#EEF2EF]">
            <Link
              href="/account/profile"
              className="flex items-center justify-between py-3 first:pt-0 group"
            >
              <div className="flex items-center gap-3">
                <Bell className="h-4 w-4 text-[#4A5550]" />
                <span className="text-xs sm:text-sm font-medium text-ink">
                  Skin profile &amp; preferences
                </span>
              </div>
              <ArrowRight className="h-4 w-4 text-[#4A5550] group-hover:translate-x-0.5 transition-transform" />
            </Link>

            <Link
              href="/contact"
              className="flex items-center justify-between py-3 group"
            >
              <div className="flex items-center gap-3">
                <HelpCircle className="h-4 w-4 text-[#4A5550]" />
                <span className="text-xs sm:text-sm font-medium text-ink">
                  Help &amp; support
                </span>
              </div>
              <ArrowRight className="h-4 w-4 text-[#4A5550] group-hover:translate-x-0.5 transition-transform" />
            </Link>

            <Link
              href="/privacy"
              className="flex items-center justify-between py-3 last:pb-0 group"
            >
              <div className="flex items-center gap-3">
                <ShieldCheck className="h-4 w-4 text-[#4A5550]" />
                <span className="text-xs sm:text-sm font-medium text-ink">
                  Privacy &amp; security
                </span>
              </div>
              <ArrowRight className="h-4 w-4 text-[#4A5550] group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom Help Banner */}
      <div className="rounded-xl bg-[#E7EFE9] px-5 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3">
          <HelpCircle className="h-5 w-5 text-[#2E6F40] shrink-0 mt-0.5 sm:mt-0" />
          <div>
            <p className="text-xs sm:text-sm font-semibold text-ink">
              A little help, whenever you need it.
            </p>
            <p className="text-[11px] sm:text-xs text-[#4A5550] mt-0.5">
              Our care team is here for orders, returns and everything in between.
            </p>
          </div>
        </div>

        <Link
          href="/contact"
          className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-white border border-[#DCE3DF] text-xs font-medium text-ink hover:bg-gray-50 transition-colors shrink-0 self-start sm:self-auto"
        >
          Contact support
        </Link>
      </div>
    </div>
  );
}
