export type InfluencerCodeStatus = "NOT_STARTED" | "ACTIVE" | "EXPIRED" | "PAUSED";
export type InfluencerOverallStatus = "NOT_SET_UP" | InfluencerCodeStatus;

export const CODE_STATUS_LABELS: Record<InfluencerCodeStatus, string> = {
  NOT_STARTED: "Scheduled",
  ACTIVE: "Active",
  EXPIRED: "Expired",
  PAUSED: "Paused",
};

export const OVERALL_STATUS_LABELS: Record<InfluencerOverallStatus, string> = {
  NOT_SET_UP: "Not set up",
  NOT_STARTED: "Scheduled",
  ACTIVE: "Active",
  EXPIRED: "Expired",
  PAUSED: "Paused",
};

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

/**
 * Parses an HTML datetime-local string ("YYYY-MM-DDTHH:mm") or ISO string
 * assuming IST when no timezone offset is present.
 */
export function parseISTDateInput(value: string): Date {
  const trimmed = value.trim();
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/.test(trimmed)) {
    const [datePart, timePart] = trimmed.split("T");
    const [y, m, d] = datePart.split("-").map(Number);
    const [hh, mm, ss = 0] = timePart.split(":").map(Number);
    const utcMs = Date.UTC(y, m - 1, d, hh, mm, ss, 0) - IST_OFFSET_MS;
    return new Date(utcMs);
  }
  return new Date(trimmed);
}

/**
 * Computes code status strictly on the server using current UTC timestamp
 * (equivalent to IST instant comparison).
 */
export function getInfluencerCodeStatus(
  code: { startsAt: Date | string; endsAt: Date | string; isPaused: boolean },
  now = new Date()
): InfluencerCodeStatus {
  if (code.isPaused) return "PAUSED";
  const start = typeof code.startsAt === "string" ? new Date(code.startsAt) : code.startsAt;
  const end = typeof code.endsAt === "string" ? new Date(code.endsAt) : code.endsAt;
  const nowMs = now.getTime();
  if (nowMs < start.getTime()) return "NOT_STARTED";
  if (nowMs > end.getTime()) return "EXPIRED";
  return "ACTIVE";
}

export function getInfluencerOverallStatus(
  codes: Array<{ startsAt: Date | string; endsAt: Date | string; isPaused: boolean }>,
  now = new Date()
): InfluencerOverallStatus {
  if (!codes || codes.length === 0) return "NOT_SET_UP";
  const statuses = codes.map((c) => getInfluencerCodeStatus(c, now));
  if (statuses.includes("ACTIVE")) return "ACTIVE";
  if (statuses.includes("NOT_STARTED")) return "NOT_STARTED";
  if (statuses.includes("PAUSED")) return "PAUSED";
  return "EXPIRED";
}

/**
 * Commission is calculated on amount after discounts, excluding delivery & COD fees.
 * Returns rounded integer INR.
 */
export function calculateInfluencerCommission(params: {
  commissionType: "PERCENT" | "FLAT";
  commissionValue: number;
  commissionBaseAmount: number;
}): number {
  const base = Math.max(0, params.commissionBaseAmount);
  if (base <= 0 || params.commissionValue <= 0) return 0;
  if (params.commissionType === "FLAT") {
    return Math.round(Math.min(base, params.commissionValue));
  }
  return Math.round((base * params.commissionValue) / 100);
}

export function suggestCodeFromName(name: string): string {
  const clean = (name || "OZELIS")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, 6);
  const suffix = Math.floor(10 + Math.random() * 89);
  return `${clean || "OZELIS"}${suffix}`;
}

export function formatISTDateOnly(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

