export interface SidebarPermissionPage {
  key: string;
  title: string;
  href: string;
}

export const SIDEBAR_PERMISSION_PAGES: SidebarPermissionPage[] = [
  { key: "sidebar:dashboard", title: "Dashboard", href: "/admin" },
  { key: "sidebar:orders", title: "Orders", href: "/admin/orders" },
  { key: "sidebar:shiprocket", title: "Shipping", href: "/admin/shiprocket" },
  { key: "sidebar:payments", title: "Payments", href: "/admin/payments" },
  { key: "sidebar:returns", title: "Returns", href: "/admin/returns" },
  { key: "sidebar:products", title: "Products", href: "/admin/products" },
  { key: "sidebar:stock", title: "Stock", href: "/admin/stock" },
  { key: "sidebar:categories", title: "Categories", href: "/admin/categories" },
  { key: "sidebar:coupons", title: "Coupons", href: "/admin/coupons" },
  { key: "sidebar:offers", title: "Cart Bundle Tiers", href: "/admin/offers" },
  { key: "sidebar:reviews", title: "Reviews", href: "/admin/reviews" },
  { key: "sidebar:customers", title: "Customers", href: "/admin/customers" },
];

export function getPermissionKeyForAdminPath(pathname: string): string | null {
  if (pathname === "/admin") return "sidebar:dashboard";
  if (pathname.startsWith("/admin/pages/")) {
    const slug = pathname.slice("/admin/pages/".length).split("/")[0];
    return slug || null;
  }
  const match = SIDEBAR_PERMISSION_PAGES.find(
    (p) => p.href !== "/admin" && (pathname === p.href || pathname.startsWith(`${p.href}/`))
  );
  return match ? match.key : null;
}

export function getDefaultPathForStaff(allowedKeys: string[]): string | null {
  for (const page of SIDEBAR_PERMISSION_PAGES) {
    if (allowedKeys.includes(page.key)) {
      return page.href;
    }
  }
  const cmsKey = allowedKeys.find((k) => !k.startsWith("sidebar:"));
  if (cmsKey) return `/admin/pages/${cmsKey}`;
  return null;
}

