"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Mail, CheckCircle2, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatISTDateTime } from "@/lib/admin/dateRange";

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState<any[]>([]);
  const [filter, setFilter] = useState<"ALL" | "NEW" | "DONE">("ALL");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadMessages = useCallback(async () => {
    setLoading(true);
    try {
      const qs = filter === "ALL" ? "" : `?status=${filter}`;
      const res = await fetch(`/api/admin/messages${qs}`);
      if (res.ok) {
        const json = await res.json();
        setMessages(json.messages || []);
      }
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  const toggleStatus = async (id: string, nextStatus: "NEW" | "DONE") => {
    setBusyId(id);
    try {
      const res = await fetch("/api/admin/messages", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: nextStatus }),
      });
      if (res.ok) {
        await loadMessages();
      }
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold text-[#0F2A1D]">Contact Messages</h1>
          <p className="text-xs text-gray-600 mt-0.5">
            Inquiries submitted from the storefront Contact Us form.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {(["ALL", "NEW", "DONE"] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setFilter(s)}
              className={cn(
                "min-h-[44px] rounded-xl px-3.5 text-xs font-semibold transition-colors",
                filter === s
                  ? "bg-[#0F2A1D] text-white"
                  : "border border-[#E8E2D9] bg-white text-gray-700 hover:bg-[#FAF7F2]"
              )}
            >
              {s === "ALL" ? "All" : s === "NEW" ? "New" : "Done"}
            </button>
          ))}
          <button
            type="button"
            onClick={loadMessages}
            aria-label="Refresh messages"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-[#E8E2D9] bg-white text-[#0F2A1D]"
          >
            <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
          </button>
        </div>
      </div>

      {loading ? (
        <div className="rounded-xl border border-[#E8E2D9] bg-white p-8 text-center text-xs text-gray-500">
          Loading contact messages...
        </div>
      ) : messages.length === 0 ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-8 text-center">
          <Mail className="mx-auto h-7 w-7 text-emerald-700 mb-2" />
          <p className="text-sm font-semibold text-[#0F2A1D]">No messages</p>
          <p className="text-xs text-gray-600 mt-1">No contact inquiries match this filter.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className="rounded-xl border border-[#E8E2D9] bg-white p-5 shadow-sm flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase",
                      msg.status === "NEW"
                        ? "bg-amber-100 text-amber-900"
                        : "bg-emerald-100 text-emerald-800"
                    )}
                  >
                    {msg.status}
                  </span>
                  <span className="text-sm font-bold text-[#0F2A1D]">{msg.name}</span>
                  <span className="text-xs text-gray-500">({msg.contact})</span>
                  {msg.topic && (
                    <span className="rounded bg-[#FAF7F2] border border-[#E8E2D9] px-2 py-0.5 text-[11px] font-medium text-[#0F2A1D]">
                      {msg.topic}
                    </span>
                  )}
                </div>
                <p className="text-xs text-gray-700 leading-relaxed whitespace-pre-line">
                  {msg.text}
                </p>
                <p className="text-[11px] text-gray-400">
                  Received {formatISTDateTime(msg.createdAt)} IST
                </p>
              </div>

              <div className="shrink-0">
                {msg.status === "NEW" ? (
                  <button
                    type="button"
                    disabled={busyId === msg.id}
                    onClick={() => toggleStatus(msg.id, "DONE")}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#0F2A1D] px-4 text-xs font-semibold text-white hover:bg-black"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Mark Done
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={busyId === msg.id}
                    onClick={() => toggleStatus(msg.id, "NEW")}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#E8E2D9] bg-white px-4 text-xs font-semibold text-gray-700 hover:bg-[#FAF7F2]"
                  >
                    Reopen
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

