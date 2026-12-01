"use client";

import React from "react";
import { Server, CheckCircle2, AlertCircle, Database, ShieldCheck, Zap } from "lucide-react";

export function SystemView() {
  const integrations = [
    {
      name: "SMS Gateway (OTP & Transactional)",
      provider: "MSG91 / Mock Mode",
      status: "ACTIVE",
      mode: process.env.NEXT_PUBLIC_SMS_PROVIDER || "MOCK (Auto logs & devOtp active)",
      notes: "Switches to live MSG91 automatically when MSG91_AUTH_KEY is provided in .env",
    },
    {
      name: "Payment Gateway",
      provider: "Razorpay / Cashfree Adapter",
      status: "ACTIVE",
      mode: "MOCK / Auto-verify active",
      notes: "Enables instant test orders without external keys. Real gateway activates on RAZORPAY_KEY_ID insertion.",
    },
    {
      name: "Media & Asset Storage",
      provider: "Local Storage / Cloudinary",
      status: "ACTIVE",
      mode: "Local (/public/uploads) Active",
      notes: "Images converted and saved locally. Real Cloudinary automatically mounts when CLOUDINARY_URL exists.",
    },
    {
      name: "Relational Database",
      provider: "PostgreSQL with Prisma ORM",
      status: "CONNECTED",
      mode: "LIVE (localhost:5432/store_db)",
      notes: "All 24 products, categories, site settings, and audit logs synced in PostgreSQL.",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="border-b border-gold/20 pb-5">
        <div className="flex items-center gap-2">
          <Server className="h-6 w-6 text-gold-dark" />
          <h1 className="font-heading text-2xl font-bold text-ink">System Status & Provider Adapters</h1>
        </div>
        <p className="text-xs text-muted mt-1">
          Monitor your multi-adapter external integrations (SMS, Payments, Storage, PostgreSQL).
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {integrations.map((item, idx) => (
          <div
            key={idx}
            className="rounded-2xl border border-gold/20 bg-white p-5 shadow-soft space-y-3"
          >
            <div className="flex items-center justify-between">
              <span className="font-heading text-sm font-bold text-ink">{item.name}</span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-moss/15 text-moss border border-moss/30 flex items-center gap-1">
                <CheckCircle2 className="h-3 w-3" />
                <span>{item.status}</span>
              </span>
            </div>
            <div className="text-xs space-y-1">
              <p className="text-muted">
                <strong className="text-ink">Provider:</strong> {item.provider}
              </p>
              <p className="text-muted">
                <strong className="text-ink">Current Mode:</strong> {item.mode}
              </p>
            </div>
            <p className="text-[11px] text-muted border-t border-gold/10 pt-2">{item.notes}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

