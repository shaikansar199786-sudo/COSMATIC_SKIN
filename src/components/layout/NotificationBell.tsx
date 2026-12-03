"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { Bell, CheckCheck } from "lucide-react";
import { formatISTDate } from "@/lib/admin/dateRange";
import { useAuth } from "@/context/AuthContext";

interface NotificationItem {
  id: string;
  title: string;
  body: string;
  link?: string | null;
  readAt?: string | null;
  createdAt: string;
}

export function NotificationBell() {
  const { unreadNotificationCount, setUnreadNotificationCount } = useAuth();
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const unreadCount = unreadNotificationCount;
  const containerRef = useRef<HTMLDivElement>(null);

  const load = async () => {
    setLoadingList(true);
    try {
      const res = await fetch("/api/account/notifications", { cache: "no-store" });
      if (res.ok) {
        const json = await res.json();
        setNotifications(json.notifications || []);
        setUnreadNotificationCount(json.unreadCount || 0);
      }
    } catch {
      // Ignore network errors
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const handleToggle = () => {
    const nextOpen = !open;
    setOpen(nextOpen);
    if (nextOpen) {
      load();
    }
  };

  const markAllRead = async () => {
    await fetch("/api/account/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ markAll: true }),
    });
    setUnreadNotificationCount(0);
    setNotifications((prev) => prev.map((n) => ({ ...n, readAt: new Date().toISOString() })));
  };

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={handleToggle}
        aria-label={`Notifications (${unreadCount} unread)`}
        className="relative flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-ink hover:bg-canvas hover:text-moss transition-colors"
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-rose-600 text-[10px] font-bold text-white tabular-nums">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-80 max-w-[90vw] rounded-2xl border border-line bg-white shadow-xl z-50 overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <span className="text-xs font-bold text-ink">Notifications</span>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllRead}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-moss hover:underline"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                <span>Mark all read</span>
              </button>
            )}
          </div>
          <div className="max-h-72 overflow-y-auto divide-y divide-line">
            {loadingList && notifications.length === 0 ? (
              <p className="p-5 text-center text-xs text-muted">Loading...</p>
            ) : notifications.length === 0 ? (
              <p className="p-5 text-center text-xs text-muted">No notifications yet.</p>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  className={`p-3.5 text-xs space-y-1 ${!n.readAt ? "bg-[#F7F5F3]" : "bg-white"}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-bold text-ink">{n.title}</p>
                    <span className="text-[10px] text-muted shrink-0">
                      {formatISTDate(n.createdAt)}
                    </span>
                  </div>
                  <p className="text-[11px] text-muted leading-snug">{n.body}</p>
                  {n.link && (
                    <Link
                      href={n.link}
                      onClick={() => setOpen(false)}
                      className="inline-block text-[11px] font-semibold text-moss hover:underline pt-0.5"
                    >
                      View details →
                    </Link>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

