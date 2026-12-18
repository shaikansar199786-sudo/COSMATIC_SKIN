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
  MapPin,
  Heart,
  ShieldCheck,
} from "lucide-react";
import { siteConfig } from "@/lib/site";
import { cn } from "@/lib/utils";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { usePublicSettings } from "@/context/PublicSettingsContext";
import { searchAction } from "@/features/shop/search/actions";
import { NotificationBell } from "./NotificationBell";

export const NAV_ITEMS = [
  { label: "Home", href: "/" },
  { label: "Products", href: "/products" },
  { label: "Offers", href: "/offers" },
  { label: "Blog", href: "/blog" },
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
];

const ANNOUNCEMENT_OFFERS = siteConfig.announcements;

export function TopBar() {
  const pathname = usePathname();
  const router = useRouter();
  const { itemCount, openCart } = useCart();
  const { user, isInfluencer, openLoginModal, logout } = useAuth();
  const { siteSettings } = usePublicSettings();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<{
    products: any[];
    categories: any[];
  }>({ products: [], categories: [] });
  const [isSearching, setIsSearching] = useState(false);
  const [searchDropdownOpen, setSearchDropdownOpen] = useState(false);
  const announcements = Array.isArray(siteSettings.announcementMessages)
    ? siteSettings.announcementMessages.filter((m) => typeof m === "string" && m.trim().length > 0)
    : ANNOUNCEMENT_OFFERS;
  const accountMenuRef = useRef<HTMLDivElement>(null);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const mobileSearchRef = useRef<HTMLDivElement>(null);

  // Close account & search dropdowns on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        accountMenuRef.current &&
        !accountMenuRef.current.contains(event.target as Node)
      ) {
        setAccountMenuOpen(false);
      }
      const inDesktopSearch = searchContainerRef.current?.contains(event.target as Node);
      const inMobileSearch = mobileSearchRef.current?.contains(event.target as Node);
      if (!inDesktopSearch && !inMobileSearch) {
        setSearchDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Close mobile drawer, search dropdown, and account menu on route navigation
  useEffect(() => {
    setMobileMenuOpen(false);
    setAccountMenuOpen(false);
    setSearchDropdownOpen(false);
    setMobileSearchOpen(false);
  }, [pathname]);

  // Debounced live header search
  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      setSearchResults({ products: [], categories: [] });
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    const timer = setTimeout(async () => {
      try {
        const res = await searchAction(trimmed);
        setSearchResults(res);
      } catch {
        setSearchResults({ products: [], categories: [] });
      } finally {
        setIsSearching(false);
      }
    }, 220);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleHeaderSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      router.push("/search");
      return;
    }
    setSearchDropdownOpen(false);
    setMobileSearchOpen(false);
    router.push(`/products?search=${encodeURIComponent(trimmed)}`);
  };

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
        {/* 1. Deep Emerald Offer / Announcement Bar */}
        {announcements.length > 0 && (
          <div
            className="relative w-full bg-moss text-gold-light text-[11px] sm:text-xs font-medium py-1.5 border-b border-gold/20 overflow-hidden select-none"
            aria-label="Current Offers and Announcements"
          >
            {announcements.length === 1 ? (
              <div className="px-4 text-center tracking-wider truncate">
                {announcements[0]}
              </div>
            ) : (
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
            )}
          </div>
        )}

        {/* 2. Main Navigation Bar */}
        <div className="relative mx-auto flex h-16 sm:h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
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

            {/* Desktop Brand Logo (md: and above, unchanged) */}
            <Link
              href="/"
              className="hidden md:flex items-center py-0.5 group overflow-visible"
              aria-label={`${siteConfig.name} Home`}
            >
              <div className="relative h-[4.5rem] w-48 shrink-0">
                <Image
                  src={siteConfig.logo}
                  alt={siteConfig.name}
                  fill
                  sizes="192px"
                  className="object-contain object-left transition-transform duration-300 group-hover:scale-105"
                  priority
                />
              </div>
            </Link>
          </div>

          {/* Mobile Centered Brand Logo (< md) */}
          <Link
            href="/"
            className="md:hidden absolute left-1/2 -translate-x-1/2 flex items-center justify-center py-0.5 group"
            aria-label={`${siteConfig.name} Home`}
          >
            <div className="relative h-14 w-44 sm:h-16 sm:w-48 shrink-0">
              <Image
                src={siteConfig.logo}
                alt={siteConfig.name}
                fill
                sizes="192px"
                className="object-contain object-center transition-transform duration-300 group-hover:scale-105"
                priority
              />
            </div>
          </Link>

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
            {/* Desktop Inline Header Search Bar */}
            <div ref={searchContainerRef} className="relative hidden lg:block">
              <form onSubmit={handleHeaderSearchSubmit} className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onFocus={() => setSearchDropdownOpen(true)}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setSearchDropdownOpen(true);
                  }}
                  placeholder="Search skincare..."
                  aria-label="Search skincare products"
                  className="w-52 xl:w-64 rounded-full border border-line bg-beige-50/70 pl-9 pr-8 py-2 text-xs text-ink placeholder:text-muted outline-none transition-all focus:w-64 xl:focus:w-72 focus:border-gold focus:bg-white focus:ring-2 focus:ring-gold/20"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery("");
                      setSearchResults({ products: [], categories: [] });
                    }}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted hover:text-ink"
                    aria-label="Clear search"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </form>

              {/* Desktop Live Search Results Dropdown */}
              {searchDropdownOpen && searchQuery.trim().length > 0 && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white p-3 shadow-card border border-line z-50">
                  {isSearching ? (
                    <p className="py-4 text-center text-xs text-muted">Searching...</p>
                  ) : searchResults.products.length === 0 && searchResults.categories.length === 0 ? (
                    <div className="py-4 text-center space-y-2">
                      <p className="text-xs font-medium text-muted">
                        No matches for &ldquo;{searchQuery.trim()}&rdquo;
                      </p>
                      <Link
                        href="/products"
                        onClick={() => setSearchDropdownOpen(false)}
                        className="inline-flex items-center gap-1 text-xs font-bold text-moss hover:underline"
                      >
                        <span>Browse all products</span>
                        <ArrowRight className="h-3 w-3" />
                      </Link>
                    </div>
                  ) : (
                    <div className="space-y-3 max-h-80 overflow-y-auto">
                      {searchResults.categories.length > 0 && (
                        <div>
                          <p className="px-2 text-[10px] font-bold uppercase tracking-wider text-muted mb-1">
                            Categories
                          </p>
                          <div className="space-y-0.5">
                            {searchResults.categories.map((c) => (
                              <Link
                                key={c.id}
                                href={`/products?category=${c.slug}`}
                                onClick={() => setSearchDropdownOpen(false)}
                                className="flex items-center justify-between rounded-xl px-2.5 py-1.5 text-xs font-semibold text-ink hover:bg-beige-50 hover:text-moss transition-colors"
                              >
                                <span>{c.name}</span>
                                <ArrowRight className="h-3.5 w-3.5 text-muted" />
                              </Link>
                            ))}
                          </div>
                        </div>
                      )}

                      {searchResults.products.length > 0 && (
                        <div>
                          <p className="px-2 text-[10px] font-bold uppercase tracking-wider text-muted mb-1">
                            Products
                          </p>
                          <div className="space-y-1">
                            {searchResults.products.map((p) => (
                              <Link
                                key={p.id}
                                href={`/products/${p.slug}`}
                                onClick={() => setSearchDropdownOpen(false)}
                                className="flex items-center gap-3 rounded-xl px-2 py-1.5 hover:bg-beige-50 transition-colors"
                              >
                                <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-line bg-beige-50">
                                  <Image
                                    src={p.images?.[0]?.url || "/images/products/p-1.webp"}
                                    alt={p.name}
                                    fill
                                    sizes="40px"
                                    className="object-cover"
                                  />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <p className="text-xs font-semibold text-ink truncate">{p.name}</p>
                                  <p className="text-[11px] font-bold text-moss tabular-nums">
                                    ₹{p.price || p.variants?.[0]?.price || 0}
                                  </p>
                                </div>
                              </Link>
                            ))}
                          </div>
                        </div>
                      )}

                      <Link
                        href={`/products?search=${encodeURIComponent(searchQuery.trim())}`}
                        onClick={() => setSearchDropdownOpen(false)}
                        className="flex items-center justify-center gap-1.5 rounded-xl bg-beige-50 py-2 text-xs font-bold text-moss hover:bg-gold/15 transition-colors"
                      >
                        <span>View all results for &ldquo;{searchQuery.trim()}&rdquo;</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Mobile/Tablet Search Toggle Button */}
            <button
              type="button"
              onClick={() => {
                setMobileSearchOpen((prev) => !prev);
                setSearchDropdownOpen(true);
              }}
              className="lg:hidden flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-ink hover:bg-canvas hover:text-moss active:scale-95 transition-all"
              aria-label="Search skincare products"
              aria-expanded={mobileSearchOpen}
            >
              {mobileSearchOpen ? <X className="h-5 w-5" /> : <Search className="h-5 w-5" />}
            </button>

            {/* Account Icon / Dropdown (Hidden on mobile < md) */}
            <div className="hidden md:block relative" ref={accountMenuRef}>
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

            {user && (
              <div className="hidden md:flex items-center">
                <NotificationBell />
              </div>
            )}

            {/* Shopping Bag Icon Button: Triggers Right-Side Drawer (Hidden on mobile < md) */}
            <button
              type="button"
              onClick={openCart}
              className="hidden md:flex relative h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-ink hover:bg-canvas hover:text-moss active:scale-95 transition-all cursor-pointer"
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

        {/* Expandable Mobile/Tablet Search Bar */}
        {mobileSearchOpen && (
          <div
            ref={mobileSearchRef}
            className="lg:hidden border-t border-line bg-surface px-4 py-3"
          >
            <form onSubmit={handleHeaderSearchSubmit} className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted pointer-events-none" />
              <input
                type="search"
                autoFocus
                value={searchQuery}
                onFocus={() => setSearchDropdownOpen(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchDropdownOpen(true);
                }}
                placeholder="Search cleansers, serums, sunscreen..."
                aria-label="Search skincare products"
                className="w-full rounded-full border border-line bg-beige-50/70 pl-10 pr-20 py-2.5 text-xs text-ink placeholder:text-muted outline-none focus:border-gold focus:bg-white"
              />
              <button
                type="submit"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-full bg-moss px-3.5 py-1.5 text-[11px] font-bold text-gold-light hover:bg-moss-dark transition-colors"
              >
                Search
              </button>
            </form>

            {searchDropdownOpen && searchQuery.trim().length > 0 && (
              <div className="mt-2.5 rounded-2xl border border-line bg-white p-2.5 shadow-card max-h-72 overflow-y-auto space-y-2">
                {isSearching ? (
                  <p className="py-3 text-center text-xs text-muted">Searching...</p>
                ) : searchResults.products.length === 0 && searchResults.categories.length === 0 ? (
                  <p className="py-3 text-center text-xs text-muted">
                    No matches for &ldquo;{searchQuery.trim()}&rdquo;
                  </p>
                ) : (
                  <>
                    {searchResults.categories.map((c) => (
                      <Link
                        key={c.id}
                        href={`/products?category=${c.slug}`}
                        onClick={() => setMobileSearchOpen(false)}
                        className="flex items-center justify-between rounded-xl px-2.5 py-1.5 text-xs font-semibold text-ink hover:bg-beige-50"
                      >
                        <span>Category: {c.name}</span>
                        <ArrowRight className="h-3.5 w-3.5 text-muted" />
                      </Link>
                    ))}
                    {searchResults.products.map((p) => (
                      <Link
                        key={p.id}
                        href={`/products/${p.slug}`}
                        onClick={() => setMobileSearchOpen(false)}
                        className="flex items-center gap-3 rounded-xl px-2 py-1.5 hover:bg-beige-50"
                      >
                        <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-line bg-beige-50">
                          <Image
                            src={p.images?.[0]?.url || "/images/products/p-1.webp"}
                            alt={p.name}
                            fill
                            sizes="36px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold text-ink truncate">{p.name}</p>
                          <p className="text-[11px] font-bold text-moss tabular-nums">
                            ₹{p.price || p.variants?.[0]?.price || 0}
                          </p>
                        </div>
                      </Link>
                    ))}
                    <Link
                      href={`/products?search=${encodeURIComponent(searchQuery.trim())}`}
                      onClick={() => setMobileSearchOpen(false)}
                      className="flex items-center justify-center gap-1.5 rounded-xl bg-beige-50 py-2 text-xs font-bold text-moss"
                    >
                      <span>View all results</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </>
                )}
              </div>
            )}
          </div>
        )}
      </header>

      {/* 3. Mobile Navigation Drawer Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[60] md:hidden flex" role="dialog" aria-modal="true">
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

            {/* Scrollable Drawer Body */}
            <div className="flex-1 overflow-y-auto py-3 space-y-4">
              {/* Mobile User / Login Header */}
              <div className="pb-3 border-b border-line">
                {user ? (
                  <div className="bg-gold-surface/40 border border-gold/25 rounded-2xl p-3 flex items-center justify-between">
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-ink truncate">
                        {user.name || "OZELIS Member"}
                      </p>
                      <p className="text-[11px] text-muted truncate">
                        {user.phone || user.email}
                      </p>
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

              {/* Navigation Links (First, matching account font size & style) */}
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold tracking-wider text-muted px-3 block mb-1">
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
                        "flex items-center justify-between px-3 py-2.5 min-h-[40px] rounded-xl text-xs font-semibold transition-all",
                        active
                          ? "bg-gold-surface text-moss border border-gold/30 font-bold"
                          : "text-ink hover:bg-canvas"
                      )}
                    >
                      <span>{item.label}</span>
                      <ArrowRight
                        className={cn(
                          "h-4 w-4 transition-transform",
                          active ? "text-gold translate-x-0.5" : "text-muted"
                        )}
                      />
                    </Link>
                  );
                })}
              </div>

              {/* Mobile Account Section (Same font size & style) */}
              {user && (
                <div className="pt-3 border-t border-line space-y-1">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-muted px-3 block mb-1">
                    My Account
                  </span>
                  {[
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
                  ].map((item) => {
                    const Icon = item.icon;
                    const active = item.exact
                      ? pathname === item.href
                      : pathname.startsWith(item.href);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className={cn(
                          "flex items-center gap-3 px-3 py-2.5 min-h-[40px] rounded-xl text-xs font-semibold transition-all",
                          active
                            ? "bg-gold-surface text-moss border border-gold/30 font-bold"
                            : "text-ink hover:bg-canvas"
                        )}
                      >
                        <Icon className="h-4 w-4 text-moss shrink-0" />
                        <span>{item.label}</span>
                      </Link>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      logout();
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2.5 min-h-[40px] rounded-xl text-xs font-semibold text-red-600 hover:bg-red-50 transition-all"
                  >
                    <LogOut className="h-4 w-4 shrink-0" />
                    <span>Logout</span>
                  </button>
                </div>
              )}

              {/* Customer Care */}
              <div className="pt-3 border-t border-line space-y-1">
                <span className="text-[10px] uppercase font-bold tracking-wider text-muted px-3 block mb-1">
                  Customer Care
                </span>
                <Link
                  href="/contact"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2 min-h-[40px] rounded-xl text-xs font-semibold text-ink hover:bg-canvas"
                >
                  <Phone className="h-4 w-4 text-gold" />
                  <span>Skincare Helpline</span>
                </Link>
                <Link
                  href="/track-order"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2 min-h-[40px] rounded-xl text-xs font-semibold text-ink hover:bg-canvas"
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
