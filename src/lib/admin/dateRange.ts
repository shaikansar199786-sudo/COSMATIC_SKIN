/**
 * Indian Standard Time (IST) Date Range Presets and Utilities
 * IST is UTC + 5:30 (330 minutes)
 */

export type DateRangePreset = "today" | "yesterday" | "7d" | "30d" | "this_month" | "custom";

export interface DateRange {
  start: Date;
  end: Date;
  preset: DateRangePreset;
  label: string;
}

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

export function getISTNow(): Date {
  return new Date();
}

/**
 * Returns Start and End of an IST day expressed in UTC Date
 */
function getISTDayBounds(dateOffsetDays: number = 0): { start: Date; end: Date } {
  // Current UTC time shifted to IST representation
  const now = new Date();
  const istNow = new Date(now.getTime() + IST_OFFSET_MS);

  const year = istNow.getUTCFullYear();
  const month = istNow.getUTCMonth();
  const day = istNow.getUTCDate() + dateOffsetDays;

  // Start of day in IST (00:00:00) -> converted back to UTC
  const startIST = Date.UTC(year, month, day, 0, 0, 0, 0) - IST_OFFSET_MS;
  // End of day in IST (23:59:59.999) -> converted back to UTC
  const endIST = Date.UTC(year, month, day, 23, 59, 59, 999) - IST_OFFSET_MS;

  return {
    start: new Date(startIST),
    end: new Date(endIST),
  };
}

export function getDateRange(
  preset: string = "7d",
  customStart?: string | null,
  customEnd?: string | null
): DateRange {
  const normPreset = (preset.toLowerCase() as DateRangePreset) || "7d";
  const now = new Date();

  switch (normPreset) {
    case "today": {
      const bounds = getISTDayBounds(0);
      return {
        start: bounds.start,
        end: bounds.end,
        preset: "today",
        label: "Today",
      };
    }

    case "yesterday": {
      const bounds = getISTDayBounds(-1);
      return {
        start: bounds.start,
        end: bounds.end,
        preset: "yesterday",
        label: "Yesterday",
      };
    }

    case "7d": {
      const start = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      return {
        start,
        end: now,
        preset: "7d",
        label: "Last 7 Days",
      };
    }

    case "30d": {
      const start = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      return {
        start,
        end: now,
        preset: "30d",
        label: "Last 30 Days",
      };
    }

    case "this_month": {
      const istNow = new Date(now.getTime() + IST_OFFSET_MS);
      const year = istNow.getUTCFullYear();
      const month = istNow.getUTCMonth();
      const startIST = Date.UTC(year, month, 1, 0, 0, 0, 0) - IST_OFFSET_MS;

      return {
        start: new Date(startIST),
        end: now,
        preset: "this_month",
        label: "This Month",
      };
    }

    case "custom": {
      if (customStart && customEnd) {
        const parseIST = (dateStr: string, isEnd: boolean): Date => {
          if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
            const [y, m, d] = dateStr.split("-").map(Number);
            const utcMs = isEnd
              ? Date.UTC(y, m - 1, d, 23, 59, 59, 999) - IST_OFFSET_MS
              : Date.UTC(y, m - 1, d, 0, 0, 0, 0) - IST_OFFSET_MS;
            return new Date(utcMs);
          }
          return new Date(dateStr);
        };
        const start = parseIST(customStart, false);
        const end = parseIST(customEnd, true);
        if (!Number.isNaN(start.getTime()) && !Number.isNaN(end.getTime())) {
          return {
            start,
            end,
            preset: "custom",
            label: `${formatISTDate(start)} - ${formatISTDate(end)}`,
          };
        }
      }
      // Fallback to today
      const bounds = getISTDayBounds(0);
      return {
        start: bounds.start,
        end: bounds.end,
        preset: "today",
        label: "Today",
      };
    }

    default: {
      const start = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      return {
        start,
        end: now,
        preset: "7d",
        label: "Last 7 Days",
      };
    }
  }
}

export function formatISTDateTime(date: Date | string | null | undefined): string {
  if (!date) return "-";
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

export function formatISTDate(date: Date | string | null | undefined): string {
  if (!date) return "-";
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

