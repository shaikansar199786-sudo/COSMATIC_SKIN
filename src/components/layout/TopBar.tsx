"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  Search,
  ShoppingBag,
  Menu,
  X,
  ArrowRight,
  Sparkles,
  HelpCircle,
  Phone,
  User as UserIcon,
  Package,
  Wallet,
  LogOut,
  ChevronDown,
} from "lucide-react";
import { siteConfig } from "@/lib/site";
import { cn } from "@/lib/utils";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { NotificationBell } from "./NotificationBell";

export const NAV_ITEMS = [
  { label: "Home", href: "/" },
  { label: "Products", href: "/products" },
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
];

const ANNOUNCEMENT_OFFERS = siteConfig.announcements;

export function TopBar() {
  const pathname = usePathname();
  const router = useRouter();
  const { itemCount, openCart } = useCart();
  const { user, openLoginModal, logout } = useAuth();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [isInfluencer, setIsInfluencer] = useState(false);
  const [announcements, setAnnouncements] = useState<string[]>(ANNOUNCEMENT_OFFERS);
  const accountMenuRef = useRef<HTMLDivElement>(null);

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

  useEffect(() => {
    fetch("/api/settings/public")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data?.siteSettings?.announcementMessages) && data.siteSettings.announcementMessages.length > 0) {
          setAnnouncements(data.siteSettings.announcementMessages);
        }
      })
      .catch(() => {});
  }, []);

  // Close account dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        accountMenuRef.current &&
        !accountMenuRef.current.contains(event.target as Node)
      ) {
        setAccountMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Close mobile drawer and account menu on route navigation
  useEffect(() => {
    setMobileMenuOpen(false);
    setAccountMenuOpen(false);
  }, [pathname]);

  // Lock scroll when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  const isLinkActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  const handleAccountClick = () => {
    if (!user) {
      openLoginModal();
    } else {
      setAccountMenuOpen(!accountMenuOpen);
    }
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-surface shadow-soft border-b border-line">
        {/* 1. Deep Emerald Scrolling Offer Marquee Ticker */}
        <div
          className="relative w-full bg-moss text-gold-light text-[11px] sm:text-xs font-medium py-1.5 border-b border-gold/20 overflow-hidden select-none"
          aria-label="Current Offers and Announcements"
        >
          <div className="animate-marquee items-center gap-6 sm:gap-8">
            {/* Sequence 1 */}
            {announcements.map((offer, idx) => (
              <span
                key={`offer-1-${idx}`}
                className="inline-flex items-center gap-3 sm:gap-4 shrink-0 tracking-wider"
              >
                <span>{offer}</span>
                <span className="text-gold/60 text-[10px]">✦</span>
              </span>
            ))}
            {/* Duplicate sequence for smooth 100% infinite marquee loop */}
            {announcements.map((offer, idx) => (
              <span
                key={`offer-2-${idx}`}
                className="inline-flex items-center gap-3 sm:gap-4 shrink-0 tracking-wider"
              >
                <span>{offer}</span>
                <span className="text-gold/60 text-[10px]">✦</span>
              </span>
            ))}
          </div>
        </div>

        {/* 2. Main Navigation Bar */}
        <div className="mx-auto flex h-16 sm:h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            {/* Mobile Hamburger Button (< md) */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-ink hover:bg-canvas hover:text-moss active:scale-95 transition-all"
              aria-label="Open navigation menu"
              aria-expanded={mobileMenuOpen}
            >
              <Menu className="h-5 w-5" />
            </button>

            {/* Brand Logo (larger visual size without increasing header height) */}
            <Link
              href="/"
              className="flex items-center py-0.5 group overflow-visible"
              aria-label={`${siteConfig.name} Home`}
            >
              <div className="relative h-[4.5rem] w-40 sm:w-44 md:w-48 shrink-0">
                <Image
                  src={siteConfig.logo}
                  alt={siteConfig.name}
                  fill
                  sizes="(max-width: 640px) 160px, 192px"
                  className="object-contain object-left transition-transform duration-300 group-hover:scale-105"
                  priority
                />
              </div>
            </Link>
          </div>

          {/* Desktop Navigation Links (md: and above) */}
          <nav
            className="hidden md:flex items-center gap-6 lg:gap-8 h-full"
            aria-label="Primary Navigation"
          >
            {NAV_ITEMS.map((item) => {
              const active = isLinkActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  prefetch={true}
                  className={cn(
                    "group relative h-full py-4 min-h-[44px] flex items-center text-sm lg:text-base tracking-wide transition-colors",
                    active
                      ? "text-moss font-bold"
                      : "text-ink/80 hover:text-moss font-semibold"
                  )}
                  aria-current={active ? "page" : undefined}
                >
                  <span>{item.label}</span>
                  <span
                    className={cn(
                      "absolute bottom-0 left-0 right-0 h-[2.5px] rounded-full transition-all duration-300",
                      active
                        ? "bg-moss w-full"
                        : "bg-moss/60 w-0 group-hover:w-full"
                    )}
                  />
                </Link>
              );
            })}
          </nav>

          {/* Right side: Search, Account & Bag */}
          <div className="flex items-center gap-1 sm:gap-2">
            <Link
              href="/search"
              className="flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-ink hover:bg-canvas hover:text-moss active:scale-95 transition-all"
              aria-label="Search skincare products"
            >
              <Search className="h-5 w-5" />
            </Link>

            {/* Account Icon / Dropdown */}
            <div className="relative" ref={accountMenuRef}>
              <button
                type="button"
                onClick={handleAccountClick}
                className={cn(
                  "flex h-11 min-h-[44px] items-center gap-1.5 px-2.5 rounded-full text-ink hover:bg-canvas hover:text-moss active:scale-95 transition-all",
                  user && "border border-gold/30 bg-gold-surface/40"
                )}
                aria-label={user ? "My Account menu" : "Sign In to OZELIS"}
              >
                <div className="h-7 w-7 rounded-full bg-moss/10 flex items-center justify-center text-moss">
                  <UserIcon className="h-4 w-4" />
                </div>
                {user ? (
                  <span className="hidden sm:inline-block text-xs font-bold text-ink max-w-[80px] truncate">
                    {user.name ? user.name.split(" ")[0] : "Account"}
                  </span>
                ) : null}
                {user && <ChevronDown className="h-3 w-3 text-muted hidden sm:inline-block" />}
              </button>

              {/* Account Dropdown Menu */}
              {user && accountMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white p-2 shadow-float border border-gold/25 z-50 animate-in fade-in zoom-in-95 duration-150">
                  <div className="px-3 py-2 border-b border-line mb-1">
                    <p className="text-xs font-bold text-ink truncate">
                      {user.name || "OZELIS Member"}
                    </p>
                    <p className="text-[11px] text-muted truncate">
                      {user.phone || user.email}
                    </p>
                  </div>
                  <Link
                    href="/account/wallet"
                    onClick={() => setAccountMenuOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-ink hover:bg-gold-surface/50 hover:text-moss transition-colors"
                  >
                    <Wallet className="h-4 w-4 text-gold-dark" />
                    <span>Wallet</span>
                  </Link>
                  <Link
                    href="/account/collection"
                    onClick={() => setAccountMenuOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-ink hover:bg-gold-surface/50 hover:text-moss transition-colors"
                  >
                    <Sparkles className="h-4 w-4 text-gold-dark" />
                    <span>Collection</span>
                  </Link>
                  <Link
                    href="/account/orders"
                    onClick={() => setAccountMenuOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-ink hover:bg-gold-surface/50 hover:text-moss transition-colors"
                  >
                    <Package className="h-4 w-4 text-gold-dark" />
                    <span>Order List</span>
                  </Link>
                  {isInfluencer && (
                    <Link
                      href="/account/affiliate"
                      onClick={() => setAccountMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-ink hover:bg-gold-surface/50 hover:text-moss transition-colors"
                    >
                      <Sparkles className="h-4 w-4 text-gold-dark" />
                      <span>Affiliate</span>
                    </Link>
                  )}
                  <div className="border-t border-line mt-1 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setAccountMenuOpen(false);
                        logout();
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>Log Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {user && <NotificationBell />}

            {/* Shopping Bag Icon Button: Triggers Right-Side Drawer */}
            <button
              type="button"
              onClick={openCart}
              className="relative flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-ink hover:bg-canvas hover:text-moss active:scale-95 transition-all cursor-pointer"
              aria-label={`Shopping bag with ${itemCount} items`}
            >
              <ShoppingBag className="h-5 w-5" />
              {itemCount > 0 && (
                <span className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-gold text-[10px] font-bold text-white shadow-xs tabular-nums">
                  {itemCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* 3. Mobile Navigation Drawer Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex" role="dialog" aria-modal="true">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-ink/60 backdrop-blur-xs transition-opacity duration-300"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />

          {/* Drawer Panel */}
          <div className="relative z-50 flex h-full w-[82vw] max-w-sm flex-col bg-surface shadow-float border-r border-line p-5">
            {/* Drawer Header */}
            <div className="flex items-center justify-between border-b border-line pb-4">
              <Link
                href="/"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center min-h-[44px]"
                aria-label={siteConfig.name}
              >
                <div className="relative h-14 w-40 sm:w-44 shrink-0">
                  <Image
                    src={siteConfig.logo}
                    alt={siteConfig.name}
                    fill
                    sizes="176px"
                    className="object-contain object-left"
                  />
                </div>
              </Link>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-ink hover:bg-canvas active:scale-95 transition-all"
                aria-label="Close menu"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            {/* Mobile Account Section */}
            <div className="py-3 border-b border-line">
              {user ? (
                <div className="bg-gold-surface/40 border border-gold/25 rounded-2xl p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold text-ink">{user.name || "OZELIS Member"}</p>
                      <p className="text-[11px] text-muted">{user.phone || user.email}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        logout();
                      }}
                      className="text-xs text-red-600 font-semibold"
                    >
                      Logout
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-2 pt-2 border-t border-gold/20">
                    <Link
                      href="/account/wallet"
                      onClick={() => setMobileMenuOpen(false)}
                      className="text-[11px] font-bold text-moss flex items-center gap-1"
                    >
                      <Wallet className="h-3.5 w-3.5" />
                      <span>Wallet</span>
                    </Link>
                    <Link
                      href="/account/collection"
                      onClick={() => setMobileMenuOpen(false)}
                      className="text-[11px] font-bold text-moss flex items-center gap-1"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>Collection</span>
                    </Link>
                    <Link
                      href="/account/orders"
                      onClick={() => setMobileMenuOpen(false)}
                      className="text-[11px] font-bold text-moss flex items-center gap-1"
                    >
                      <Package className="h-3.5 w-3.5" />
                      <span>Order List</span>
                    </Link>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openLoginModal();
                  }}
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-moss text-white text-xs font-bold uppercase tracking-wider"
                >
                  <UserIcon className="h-4 w-4" />
                  <span>Login / Register</span>
                </button>
              )}
            </div>

            {/* Navigation Links */}
            <div className="py-4 flex-1 space-y-2 overflow-y-auto">
              <span className="text-xs uppercase font-bold tracking-wider text-muted px-3 block mb-2">
                Navigation
              </span>
              {NAV_ITEMS.map((item) => {
                const active = isLinkActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={cn(
                      "flex items-center justify-between px-4 py-3 min-h-[48px] rounded-2xl text-base font-bold transition-all",
                      active
                        ? "bg-gold-surface text-moss border border-gold/30"
                        : "text-ink hover:bg-canvas"
                    )}
                  >
                    <span>{item.label}</span>
                    <ArrowRight
                      className={cn(
                        "h-5 w-5 transition-transform",
                        active ? "text-gold translate-x-1" : "text-muted"
                      )}
                    />
                  </Link>
                );
              })}

              <div className="pt-4 mt-3 border-t border-line space-y-2">
                <span className="text-[10px] uppercase font-bold tracking-wider text-muted px-3 block mb-1">
                  Customer Care
                </span>
                <Link
                  href="/contact"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-4 py-2 min-h-[40px] rounded-xl text-xs font-medium text-ink hover:bg-canvas"
                >
                  <Phone className="h-4 w-4 text-gold" />
                  <span>Skincare Helpline</span>
                </Link>
                <Link
                  href="/track-order"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-4 py-2 min-h-[40px] rounded-xl text-xs font-medium text-ink hover:bg-canvas"
                >
                  <HelpCircle className="h-4 w-4 text-muted" />
                  <span>Track Order</span>
                </Link>
              </div>
            </div>

            {/* Bottom info in drawer */}
            <div className="pt-3 border-t border-line text-xs text-muted">
              <p className="font-semibold text-ink">{siteConfig.name} Skincare</p>
              <p className="text-[11px] mt-0.5 text-gold-dark font-medium">Rice Ferment, PDRN & Ceramides</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
