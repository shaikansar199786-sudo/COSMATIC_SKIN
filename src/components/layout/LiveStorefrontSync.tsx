"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

/**
 * Subscribes to /api/live-sync (SSE) and refreshes the active Next.js route
 * in place whenever an admin updates products, prices, images, categories, or CMS.
 */
export function LiveStorefrontSync() {
  const router = useRouter();
  const lastVersionRef = useRef<number | null>(null);
  const refreshTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (typeof window === "undefined" || typeof EventSource === "undefined") {
      return;
    }

    const source = new EventSource("/api/live-sync");

    source.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data) as { version?: number; reason?: string };
        if (typeof data?.version !== "number") return;

        if (lastVersionRef.current === null) {
          lastVersionRef.current = data.version;
          return;
        }

        if (data.version > lastVersionRef.current) {
          lastVersionRef.current = data.version;

          if (refreshTimerRef.current) {
            clearTimeout(refreshTimerRef.current);
          }

          refreshTimerRef.current = setTimeout(() => {
            router.refresh();
            window.dispatchEvent(new CustomEvent("ozelis:storefront-sync", { detail: data }));
          }, 120);
        }
      } catch {
        // Ignore malformed SSE payload
      }
    };

    return () => {
      source.close();
      if (refreshTimerRef.current) {
        clearTimeout(refreshTimerRef.current);
      }
    };
  }, [router]);

  return null;
}
