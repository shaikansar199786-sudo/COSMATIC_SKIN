import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const errors = [];

function walk(dir, filterFn) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walk(full, filterFn));
    } else if (filterFn(full)) {
      results.push(full);
    }
  }
  return results;
}

const rel = (p) => path.relative(ROOT, p).replace(/\\/g, "/");

// 1. Admin UI must never import customer providers or call customer APIs
const adminUiFiles = [
  ...walk(path.join(ROOT, "src/app/admin"), (p) => /\.(ts|tsx)$/.test(p)),
  ...walk(path.join(ROOT, "src/features/admin"), (p) => /\.(ts|tsx)$/.test(p)),
];

const forbiddenInAdmin = [
  { pattern: /@\/context\/(AuthContext|CartContext|WishlistContext|PublicSettingsContext)/, label: "customer context import" },
  { pattern: /\b(useAuth|useCart|useWishlist|usePublicSettings)\b/, label: "customer hook usage" },
  { pattern: /["'`]\/api\/(cart|wishlist|auth\/session|bootstrap|account\/)/, label: "customer API call" },
];

for (const file of adminUiFiles) {
  const content = fs.readFileSync(file, "utf8");
  for (const rule of forbiddenInAdmin) {
    if (rule.pattern.test(content)) {
      errors.push(`[Admin Isolation] ${rel(file)} contains ${rule.label} (${rule.pattern})`);
    }
  }
}

// 2. Storefront files must never call /api/admin/*
const storefrontDirs = [
  "src/app/(shop)",
  "src/app/(auth)",
  "src/features/shop",
  "src/components/layout",
  "src/components/product",
  "src/components/cart",
  "src/components/auth",
  "src/context",
];

const storefrontFiles = storefrontDirs.flatMap((d) =>
  walk(path.join(ROOT, d), (p) => /\.(ts|tsx)$/.test(p))
);

for (const file of storefrontFiles) {
  const content = fs.readFileSync(file, "utf8");
  if (/["'`]\/api\/admin(\/|["'`])/.test(content)) {
    errors.push(`[Storefront Isolation] ${rel(file)} calls /api/admin/*`);
  }
}

// 3. Every /api/admin/**/route.ts must enforce requireAdmin (except auth endpoints)
const ADMIN_AUTH_EXCEPTIONS = new Set([
  "src/app/api/admin/auth/login/route.ts",
  "src/app/api/admin/auth/logout/route.ts",
  "src/app/api/admin/auth/session/route.ts",
]);

const adminApiRoutes = walk(path.join(ROOT, "src/app/api/admin"), (p) =>
  p.endsWith(`${path.sep}route.ts`)
);

for (const file of adminApiRoutes) {
  const r = rel(file);
  if (ADMIN_AUTH_EXCEPTIONS.has(r)) continue;
  const content = fs.readFileSync(file, "utf8");
  if (!/\b(requireAdmin|requireAdminOrStaff|getAdminSession|verifyAdmin)\b/.test(content)) {
    errors.push(`[Admin API Guard] ${r} does not call requireAdmin (or approved equivalent)`);
  }
}

console.log(`Checked ${adminUiFiles.length} admin UI files, ${storefrontFiles.length} storefront files, and ${adminApiRoutes.length} admin API routes.`);
console.log("Documented admin API auth exceptions:");
for (const ex of ADMIN_AUTH_EXCEPTIONS) {
  console.log(`  - ${ex}`);
}

if (errors.length > 0) {
  console.error("\nAPI boundary check failed:");
  for (const err of errors) {
    console.error("  ERROR:", err);
  }
  process.exit(1);
}

console.log("API boundary check passed!");

