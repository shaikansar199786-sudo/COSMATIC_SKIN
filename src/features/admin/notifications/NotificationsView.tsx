"use client";

import React, { useState, useEffect } from "react";
import { Bell, RefreshCw, Send, CheckCircle2, MessageSquare, Mail } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";

export function NotificationsView() {
  const { success, error } = useToast();
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/admin/notifications");
      const data = await res.json();
      if (data.success) {
        setLogs(data.logs || []);
      }
    } catch (e) {
      // fallback
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-gold/20 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <Bell className="h-6 w-6 text-gold-dark" />
            <h1 className="font-heading text-2xl font-bold text-ink">Customer Notifications & Dispatch Logs</h1>
          </div>
          <p className="text-xs text-muted mt-1">
            Audit logs for all automated transactional SMS, WhatsApp, and Email triggers.
          </p>
        </div>

        <Button onClick={fetchLogs} variant="outline" className="flex items-center gap-2">
          <RefreshCw className="h-4 w-4" />
          <span>Refresh Logs</span>
        </Button>
      </div>

      <div className="rounded-2xl border border-gold/20 bg-white overflow-hidden shadow-soft">
        <div className="px-5 py-3.5 border-b border-gold/15 bg-[#FAF7F2] font-bold text-xs uppercase tracking-wider text-bronze-dark">
          Recent Notifications Dispatch Activity
        </div>

        {loading ? (
          <div className="p-12 text-center text-sm text-muted">Loading dispatch logs...</div>
        ) : logs.length === 0 ? (
          <div className="p-12 text-center text-sm text-muted">
            <MessageSquare className="h-8 w-8 text-gold/50 mx-auto mb-2" />
            No notification logs yet. All OTPs and order status updates will appear here.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAF8F5] border-b border-gold/15 text-muted uppercase">
                <tr>
                  <th className="p-3.5">Channel</th>
                  <th className="p-3.5">Recipient</th>
                  <th className="p-3.5">Message Content</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5">Sent At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gold/10">
                {logs.map((l: any) => (
                  <tr key={l.id} className="hover:bg-[#FAF8F5]">
                    <td className="p-3.5 font-bold uppercase">{l.type || "SMS"}</td>
                    <td className="p-3.5 font-semibold text-ink">{l.to}</td>
                    <td className="p-3.5 text-muted max-w-xs truncate">{l.message}</td>
                    <td className="p-3.5">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-moss/15 text-moss">
                        {l.status}
                      </span>
                    </td>
                    <td className="p-3.5 text-muted">{new Date(l.createdAt).toLocaleTimeString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

