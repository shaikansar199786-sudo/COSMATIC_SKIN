"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  ShoppingBag,
  CreditCard,
  Users,
  Package,
  Layers,
  FolderTree,
  Home,
  Tag,
  BarChart3,
  LogOut,
  Search,
  Menu,
  X,
  Shield,
  ExternalLink,
  PanelLeftClose,
  PanelLeftOpen,
  Truck,
  RotateCcw,
  Sparkles,
  Star,
  Mail,
  Settings,
  UserCog,
  Activity,
  Maximize2,
  Minimize2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  getDefaultPathForStaff,
  getPermissionKeyForAdminPath,
} from "@/lib/admin/permissions";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  adminOnly?: boolean;
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

const ADMIN_NAV_GROUPS: NavGroup[] = [
  {
    title: "Overview",
    items: [{ href: "/admin", label: "Dashboard", icon: LayoutDashboard }],
  },
  {
    title: "Sales",
    items: [
      { href: "/admin/orders", label: "Orders", icon: ShoppingBag },
      { href: "/admin/shiprocket", label: "Shipping", icon: Truck },
      { href: "/admin/payments", label: "Payments", icon: CreditCard },
      { href: "/admin/returns", label: "Returns", icon: RotateCcw },
    ],
  },
  {
    title: "Catalog",
    items: [
      { href: "/admin/products", label: "Products", icon: Package },
      { href: "/admin/stock", label: "Stock", icon: Layers },
      { href: "/admin/categories", label: "Categories", icon: FolderTree },
    ],
  },
  {
    title: "Marketing",
    items: [
      { href: "/admin/coupons", label: "Coupons", icon: Tag },
      { href: "/admin/offers", label: "Cart Bundle Tiers", icon: Sparkles },
      { href: "/admin/reviews", label: "Reviews", icon: Star },
      { href: "/admin/influencers", label: "Influencers", icon: Users, adminOnly: true },
    ],
  },
  {
    title: "Customers",
    items: [
      { href: "/admin/customers", label: "Customers", icon: Users },
    ],
  },
  {
    title: "Pages",
    items: [
      { href: "/admin/pages/home", label: "Home", icon: Home },
      { href: "/admin/pages/about", label: "About Us", icon: Sparkles },
      { href: "/admin/pages/contact", label: "Contact", icon: Mail },
      { href: "/admin/pages/products", label: "Products page", icon: Package },
      { href: "/admin/pages/offers", label: "Offers page", icon: Tag },
      { href: "/admin/pages/permissions", label: "Team & Access", icon: UserCog, adminOnly: true },
      { href: "/admin/activity", label: "Activity Log", icon: Activity, adminOnly: true },
    ],
  },
];

export interface AdminSessionUser {
  id?: string;
  name?: string;
  email?: string;
  role?: string;
  allowedPages?: string[];
}

export default function AdminLayoutClient({
  children,
  initialAdminUser = null,
}: {
  children: React.ReactNode;
  initialAdminUser?: AdminSessionUser | null;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [adminUser, setAdminUser] = useState<AdminSessionUser | null>(initialAdminUser);
  const [searchQuery, setSearchQuery] = useState("");
  const [navigatingTo, setNavigatingTo] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {}
  };

  useEffect(() => {
    setNavigatingTo(null);
  }, [pathname]);

  useEffect(() => {
    if (pathname === "/admin/login" || adminUser) return;
    fetch("/api/admin/auth/session")
      .then((res) => res.json())
      .then((data) => {
        if (data?.admin) {
          setAdminUser(data.admin);
        }
      })
      .catch(() => {});
  }, [pathname, adminUser]);

  const handleLogout = async () => {
    const logoutTarget = isStaff ? "/employee/login" : "/admin/login";
    try {
      await fetch("/api/admin/auth/logout", { method: "POST" });
      router.push(logoutTarget);
      router.refresh();
    } catch (err) {
      console.error("Logout failed:", err);
      window.location.href = logoutTarget;
    }
  };

  const handleGlobalSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    router.push(`/admin/orders?q=${encodeURIComponent(searchQuery.trim())}`);
  };

  const isStaff = adminUser?.role === "STAFF";
  const staffAllowed = Array.isArray(adminUser?.allowedPages) ? adminUser.allowedPages : null;

  useEffect(() => {
    if (!isStaff || !staffAllowed || pathname === "/admin/login") return;
    const neededKey = getPermissionKeyForAdminPath(pathname);
    if (neededKey && !staffAllowed.includes(neededKey)) {
      const fallbackPath = getDefaultPathForStaff(staffAllowed);
      if (fallbackPath && fallbackPath !== pathname) {
        router.replace(fallbackPath);
      }
    }
  }, [isStaff, staffAllowed, pathname, router]);

  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  if (!adminUser) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#C9A24B] border-t-transparent" />
      </div>
    );
  }

  const activePath = navigatingTo || pathname;

  const visibleGroups = ADMIN_NAV_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((item) => {
      if (!isStaff) return true;
      if (item.adminOnly) return false;
      if (!staffAllowed) return true;
      const key = getPermissionKeyForAdminPath(item.href);
      return key ? staffAllowed.includes(key) : true;
    }),
  })).filter((group) => group.items.length > 0);

  return (
    <div className="admin-inter flex min-h-screen bg-white text-[#0F2A1D]">
      {/* Desktop Sticky Collapsible Sidebar (md+) */}
      <aside
        className={cn(
          "hidden md:flex md:sticky md:top-0 md:h-screen shrink-0 flex-col border-r border-slate-200/80 bg-[#FAFAFA] transition-all duration-200 z-30",
          isSidebarCollapsed ? "w-14" : "w-48"
        )}
      >
        <div
          className={cn(
            "flex h-16 items-center border-b border-slate-200/80 bg-white/60",
            isSidebarCollapsed ? "justify-center px-1.5" : "justify-between px-3.5"
          )}
        >
          {!isSidebarCollapsed && (
            <Link href="/admin" className="flex items-center gap-1.5">
              <span className="font-serif text-base font-bold tracking-widest text-[#0F2A1D]">
                OZELIS
              </span>
              <span className="rounded bg-[#C9A24B]/15 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-[#C9A24B]">
                {isStaff ? "Employee" : "Admin"}
              </span>
            </Link>
          )}
          <div className="flex items-center gap-0.5">
            {!isSidebarCollapsed && (
              <Link
                href="/"
                target="_blank"
                title="Open Customer Storefront"
                className="p-1.5 rounded-lg text-gray-400 hover:bg-[#FAF7F2] hover:text-[#0F2A1D]"
              >
                <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            )}
            <button
              type="button"
              onClick={() => setIsSidebarCollapsed((prev) => !prev)}
              title={isSidebarCollapsed ? "Open Sidebar" : "Close Sidebar"}
              aria-label={isSidebarCollapsed ? "Open Sidebar" : "Close Sidebar"}
              className="p-1.5 rounded-lg text-gray-500 hover:bg-[#FAF7F2] hover:text-[#0F2A1D] transition-colors"
            >
              {isSidebarCollapsed ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Grouped Navigation Links */}
        <nav className="flex-1 space-y-3.5 overflow-y-auto p-2.5">
          {visibleGroups.map((group) => (
            <div key={group.title} className="space-y-0.5">
              {!isSidebarCollapsed && (
                <p className="px-2.5 pb-1 text-[9px] font-bold uppercase tracking-wider text-gray-400">
                  {group.title}
                </p>
              )}
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive =
                  item.href === "/admin"
                    ? activePath === "/admin"
                    : activePath.startsWith(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    prefetch={true}
                    onClick={() => {
                      if (item.href !== pathname) setNavigatingTo(item.href);
                    }}
                    title={isSidebarCollapsed ? item.label : undefined}
                    className={cn(
                      "group flex min-h-[36px] items-center rounded-lg py-1.5 text-[11px] font-medium transition-all duration-150",
                      isSidebarCollapsed ? "justify-center px-1.5" : "gap-2.5 px-2.5",
                      isActive
                        ? "bg-[#0F2A1D] text-[#FAF7F2] font-semibold shadow-sm"
                        : "text-gray-600 hover:bg-[#FAF7F2] hover:text-[#0F2A1D]"
                    )}
                  >
                    <Icon
                      className={cn(
                        "h-4 w-4 shrink-0 transition-colors",
                        isActive ? "text-[#C9A24B]" : "text-gray-400 group-hover:text-[#0F2A1D]"
                      )}
                    />
                    {!isSidebarCollapsed && <span className="flex-1 truncate">{item.label}</span>}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Footer Admin User / Logout */}
        <div className="border-t border-[#E8E2D9] p-3">
          <div
            className={cn(
              "flex items-center rounded-lg bg-[#FAF7F2] p-2.5",
              isSidebarCollapsed ? "justify-center" : "justify-between"
            )}
          >
            <div className="flex items-center gap-2 overflow-hidden">
              <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-[#0F2A1D] text-[11px] font-bold text-[#C9A24B]">
                {adminUser?.name?.charAt(0) || "A"}
              </div>
              {!isSidebarCollapsed && (
                <div className="truncate">
                  <p className="truncate text-xs font-semibold text-[#0F2A1D]">
                    {adminUser?.name || "Administrator"}
                  </p>
                  <p className="text-[10px] text-gray-500 uppercase tracking-wider font-semibold">
                    {adminUser?.role || "ADMIN"}
                  </p>
                </div>
              )}
            </div>
            {!isSidebarCollapsed && (
              <button
                onClick={handleLogout}
                title="Logout from Admin Portal"
                className="text-gray-400 hover:text-rose-600 transition-colors p-1"
              >
                <LogOut className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {isMobileDrawerOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setIsMobileDrawerOpen(false)}
          />
          <div className="relative z-50 flex w-60 flex-col bg-white p-3.5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E8E2D9] pb-4">
              <span className="font-serif text-lg font-bold tracking-widest text-[#0F2A1D]">
                OZELIS <span className="text-[#C9A24B] text-xs">ADMIN</span>
              </span>
              <button
                onClick={() => setIsMobileDrawerOpen(false)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center text-gray-400 hover:text-[#0F2A1D]"
                aria-label="Close navigation menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-4 overflow-y-auto py-4">
              {visibleGroups.map((group) => (
                <div key={group.title} className="space-y-1">
                  <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-gray-400">
                    {group.title}
                  </p>
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const isActive =
                      item.href === "/admin"
                        ? pathname === "/admin"
                        : pathname.startsWith(item.href);

                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setIsMobileDrawerOpen(false)}
                        className={cn(
                          "flex min-h-[44px] items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium",
                          isActive
                            ? "bg-[#0F2A1D] text-[#FAF7F2] font-semibold"
                            : "text-gray-600 hover:bg-[#FAF7F2] hover:text-[#0F2A1D]"
                        )}
                      >
                        <Icon className="h-4 w-4" />
                        <span>{item.label}</span>
                      </Link>
                    );
                  })}
                </div>
              ))}
            </nav>
            <div className="border-t border-[#E8E2D9] pt-4">
              <button
                onClick={handleLogout}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-rose-200 bg-rose-50 py-2 text-xs font-medium text-rose-700"
              >
                <LogOut className="h-3.5 w-3.5" /> Logout
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="relative flex flex-1 flex-col min-w-0">
        {navigatingTo && (
          <div className="pointer-events-none fixed inset-x-0 top-0 z-50 h-0.5 overflow-hidden bg-transparent">
            <div className="h-full w-1/2 animate-pulse bg-gradient-to-r from-[#0F2A1D] via-[#C9A24B] to-[#0F2A1D]" />
          </div>
        )}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200/80 bg-white/95 backdrop-blur px-4 md:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsMobileDrawerOpen(true)}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-gray-600 hover:bg-[#FAF7F2] md:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={() => setIsSidebarCollapsed((prev) => !prev)}
              className="hidden md:flex rounded-lg p-1.5 text-gray-600 hover:bg-[#FAF7F2] hover:text-[#0F2A1D] transition-colors"
              title={isSidebarCollapsed ? "Open Sidebar" : "Close Sidebar"}
              aria-label={isSidebarCollapsed ? "Open Sidebar" : "Close Sidebar"}
            >
              {isSidebarCollapsed ? (
                <PanelLeftOpen className="h-5 w-5" />
              ) : (
                <PanelLeftClose className="h-5 w-5" />
              )}
            </button>

            <form onSubmit={handleGlobalSearch} className="relative hidden sm:block">
              <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search orders, customers, tracking number..."
                className="w-64 lg:w-80 rounded-xl border border-slate-200 bg-slate-50/80 py-2 pl-8 pr-3 text-xs text-[#0F2A1D] placeholder-slate-400 focus:border-[#0F2A1D] focus:bg-white focus:outline-none transition-all"
              />
            </form>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={toggleFullscreen}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#E8E2D9] bg-white px-2.5 py-1.5 text-xs font-medium text-gray-600 hover:bg-[#FAF7F2] hover:text-[#0F2A1D] transition-colors"
              title={isFullscreen ? "Exit Full Screen" : "Full Screen"}
              aria-label={isFullscreen ? "Exit Full Screen" : "Full Screen"}
            >
              {isFullscreen ? (
                <Minimize2 className="h-3.5 w-3.5" />
              ) : (
                <Maximize2 className="h-3.5 w-3.5" />
              )}
              <span className="hidden lg:inline">{isFullscreen ? "Exit" : "Full Screen"}</span>
            </button>

            <div className="flex items-center gap-2 rounded-full border border-[#E8E2D9] bg-[#FAF7F2] px-3 py-1.5 text-xs">
              <Shield className="h-3.5 w-3.5 text-[#C9A24B]" />
              <span className="font-semibold text-[#0F2A1D]">
                {adminUser?.name || "Administrator"}
              </span>
              <span className="rounded bg-[#0F2A1D] px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#C9A24B]">
                {adminUser?.role || "ADMIN"}
              </span>
            </div>

            <button
              onClick={handleLogout}
              className="hidden sm:inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#E8E2D9] px-3 py-1.5 text-xs font-medium text-gray-600 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 transition-colors"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </header>

        <main
          className={cn(
            "flex-1 overflow-y-auto bg-white p-4 pb-24 md:p-8 md:pb-8 transition-opacity duration-150",
            navigatingTo ? "opacity-60" : "opacity-100"
          )}
        >
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile admin navigation"
        className="fixed bottom-0 inset-x-0 z-30 flex items-center justify-around border-t border-[#E8E2D9] bg-white px-2 py-1 md:hidden"
      >
        {[
          { href: "/admin", label: "Overview", icon: LayoutDashboard },
          { href: "/admin/orders", label: "Orders", icon: ShoppingBag },
          { href: "/admin/products", label: "Products", icon: Package },
          { href: "/admin/customers", label: "Customers", icon: Users },
        ].map((item) => {
          const Icon = item.icon;
          const isActive =
            item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex min-h-[44px] min-w-[56px] flex-col items-center justify-center gap-0.5 rounded-lg px-2 text-[10px] font-medium",
                isActive ? "text-[#0F2A1D] font-bold" : "text-gray-500"
              )}
            >
              <Icon className={cn("h-4 w-4", isActive && "text-[#C9A24B]")} />
              <span>{item.label}</span>
            </Link>
          );
        })}
        <button
          type="button"
          onClick={() => setIsMobileDrawerOpen(true)}
          className="flex min-h-[44px] min-w-[56px] flex-col items-center justify-center gap-0.5 rounded-lg px-2 text-[10px] font-medium text-gray-500"
        >
          <Menu className="h-4 w-4" />
          <span>More</span>
        </button>
      </nav>
    </div>
  );
}
