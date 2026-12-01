import { PrismaClient } from "@/generated/client2";

export * from "@/generated/client2";

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient | undefined };

function getPooledDatabaseUrl(): string | undefined {
  const url = process.env.DATABASE_URL;
  if (!url) return undefined;
  // Append connection pooling params if not already configured
  if (url.includes("connection_limit=")) return url;
  const separator = url.includes("?") ? "&" : "?";
  return `${url}${separator}connection_limit=10&pool_timeout=20`;
}

const pooledUrl = getPooledDatabaseUrl();

const cachedPrisma = globalForPrisma.prisma;
const isStaleClient =
  cachedPrisma &&
  (!(cachedPrisma as any).message ||
    !(cachedPrisma as any).pageSection ||
    !(cachedPrisma as any).influencer ||
    !(cachedPrisma as any).notification);

export const db =
  (!isStaleClient && cachedPrisma) ||
  new PrismaClient({
    ...(pooledUrl ? { datasources: { db: { url: pooledUrl } } } : {}),
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

globalForPrisma.prisma = db;
