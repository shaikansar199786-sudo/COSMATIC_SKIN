"use client";

import React, { useState } from "react";
import { Save, Plus, Trash2, Globe } from "lucide-react";
import { ImageUploadField } from "./ImageUploadField";

interface SiteSettingsData {
  brandName: string;
  logo: string;
  favicon: string;
  supportEmail: string;
  helplinePhone: string;
  whatsapp: string;
  supportHours: string;
  address: string;
  socialLinks: {
    instagram?: string;
    facebook?: string;
    youtube?: string;
  };
  announcementMessages: string[];
  welcomeCouponCode: string;
  freeDeliveryLimit: number;
  codFee: number;
  prepaidDiscountPercent: number;
  refundSpeed?: "NORMAL" | "INSTANT";
  walletBonusPercent?: number;
  walletCreditExpiryDays?: number | null;
  walletTermsText?: string;
}

export function SiteSettingsView({ initial }: { initial: SiteSettingsData }) {
  const [form, setForm] = useState<SiteSettingsData>(initial);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/cms/site-settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          announcementMessages: form.announcementMessages.filter((m) => m.trim().length > 0),
        }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        setFeedback({ type: "ok", text: "Site settings saved and live across the store." });
      } else {
        setFeedback({ type: "err", text: json.error || "Please check all fields." });
      }
    } catch {
      setFeedback({ type: "err", text: "Network error saving site settings." });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl space-y-6 pb-12">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F2A1D] text-white">
            <Globe className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-heading text-lg font-bold text-[#0F2A1D]">Site Settings</h1>
            <p className="text-[11px] text-slate-500">
              Single source of truth for brand details, support contact, delivery rules, and announcements.
            </p>
          </div>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-[#0F2A1D] px-3.5 text-[11px] font-semibold text-white hover:bg-black disabled:opacity-50"
        >
          <Save className="h-3 w-3" />
          <span>{saving ? "Saving..." : "Save & Publish"}</span>
        </button>
      </div>

      {feedback && (
        <div
          className={`rounded-xl border px-4 py-3 text-xs font-medium ${
            feedback.type === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-900"
              : "border-rose-200 bg-rose-50 text-rose-800"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Brand & Media */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
        <h2 className="text-sm font-bold text-[#0F2A1D]">Brand Identity</h2>
        <label className="block space-y-1 text-xs">
          <span className="font-semibold text-[#0F2A1D]">Brand Name</span>
          <input
            type="text"
            required
            value={form.brandName}
            onChange={(e) => setForm({ ...form, brandName: e.target.value })}
            className="w-full min-h-[42px] rounded-xl border border-slate-200 px-3 text-xs"
          />
        </label>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <ImageUploadField
            label="Store Logo"
            hint="Upload PNG/WebP logo"
            value={form.logo}
            altValue={form.brandName}
            requiredAlt={false}
            onChangeUrl={(u) => setForm({ ...form, logo: u })}
            onChangeAlt={() => {}}
          />
          <ImageUploadField
            label="Favicon"
            hint="Square 64×64 px icon"
            value={form.favicon}
            altValue="Favicon"
            requiredAlt={false}
            onChangeUrl={(u) => setForm({ ...form, favicon: u })}
            onChangeAlt={() => {}}
          />
        </div>
      </div>

      {/* Contact & Support */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
        <h2 className="text-sm font-bold text-[#0F2A1D]">Support & Address</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <label className="space-y-1">
            <span className="font-semibold text-[#0F2A1D]">Support Email</span>
            <input
              type="email"
              required
              value={form.supportEmail}
              onChange={(e) => setForm({ ...form, supportEmail: e.target.value })}
              className="w-full min-h-[42px] rounded-xl border border-slate-200 px-3"
            />
          </label>
          <label className="space-y-1">
            <span className="font-semibold text-[#0F2A1D]">Helpline Phone</span>
            <input
              type="text"
              required
              value={form.helplinePhone}
              onChange={(e) => setForm({ ...form, helplinePhone: e.target.value })}
              className="w-full min-h-[42px] rounded-xl border border-slate-200 px-3"
            />
          </label>
          <label className="space-y-1">
            <span className="font-semibold text-[#0F2A1D]">WhatsApp Number</span>
            <input
              type="text"
              required
              value={form.whatsapp}
              onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
              className="w-full min-h-[42px] rounded-xl border border-slate-200 px-3"
            />
          </label>
          <label className="space-y-1">
            <span className="font-semibold text-[#0F2A1D]">Support Hours</span>
            <input
              type="text"
              required
              value={form.supportHours}
              onChange={(e) => setForm({ ...form, supportHours: e.target.value })}
              className="w-full min-h-[42px] rounded-xl border border-slate-200 px-3"
            />
          </label>
          <label className="space-y-1 sm:col-span-2">
            <span className="font-semibold text-[#0F2A1D]">Business Address</span>
            <input
              type="text"
              required
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full min-h-[42px] rounded-xl border border-slate-200 px-3"
            />
          </label>
        </div>
      </div>

      {/* Refunds & Store Wallet */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
        <div>
          <h2 className="text-sm font-bold text-[#0F2A1D]">Refunds &amp; Store Wallet</h2>
          <p className="text-[11px] text-slate-600 mt-0.5">
            Note: Instant refunds are a paid Razorpay add-on and need to be enabled with Razorpay first.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <label className="space-y-1">
            <span className="font-semibold text-[#0F2A1D]">Razorpay Refund Speed</span>
            <select
              value={form.refundSpeed || "NORMAL"}
              onChange={(e) =>
                setForm({
                  ...form,
                  refundSpeed: e.target.value as "NORMAL" | "INSTANT",
                })
              }
              className="w-full min-h-[42px] rounded-xl border border-slate-200 px-3 bg-white"
            >
              <option value="NORMAL">Normal (5–7 business days)</option>
              <option value="INSTANT">Instant (Paid Razorpay add-on)</option>
            </select>
          </label>

          <label className="space-y-1">
            <span className="font-semibold text-[#0F2A1D]">Wallet Refund Bonus (%)</span>
            <input
              type="number"
              min={0}
              max={50}
              value={form.walletBonusPercent ?? 0}
              onChange={(e) =>
                setForm({ ...form, walletBonusPercent: Number(e.target.value) })
              }
              className="w-full min-h-[42px] rounded-xl border border-slate-200 px-3"
            />
          </label>

          <label className="space-y-1">
            <span className="font-semibold text-[#0F2A1D]">
              Wallet Credit Expiry (Days, blank = never)
            </span>
            <input
              type="number"
              min={1}
              max={3650}
              value={form.walletCreditExpiryDays ?? ""}
              onChange={(e) =>
                setForm({
                  ...form,
                  walletCreditExpiryDays:
                    e.target.value === "" ? null : Number(e.target.value),
                })
              }
              placeholder="Never expires"
              className="w-full min-h-[42px] rounded-xl border border-slate-200 px-3"
            />
          </label>
        </div>

        <label className="block space-y-1 text-xs">
          <span className="font-semibold text-[#0F2A1D]">Wallet Terms Text</span>
          <textarea
            rows={2}
            value={
              form.walletTermsText ||
              "Store credit is valid for future OZELIS orders only and cannot be withdrawn to bank/UPI."
            }
            onChange={(e) =>
              setForm({ ...form, walletTermsText: e.target.value })
            }
            className="w-full rounded-xl border border-slate-200 p-3"
          />
        </label>
      </div>

      {/* Pricing & Welcome Offer */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
        <h2 className="text-sm font-bold text-[#0F2A1D]">Checkout & Offer Rules</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <label className="space-y-1">
            <span className="font-semibold text-[#0F2A1D]">Welcome Coupon Code</span>
            <input
              type="text"
              required
              value={form.welcomeCouponCode}
              onChange={(e) => setForm({ ...form, welcomeCouponCode: e.target.value.toUpperCase() })}
              className="w-full min-h-[42px] rounded-xl border border-slate-200 px-3 font-bold uppercase"
            />
          </label>
          <label className="space-y-1">
            <span className="font-semibold text-[#0F2A1D]">Free Delivery Limit (₹)</span>
            <input
              type="number"
              min={0}
              required
              value={form.freeDeliveryLimit}
              onChange={(e) => setForm({ ...form, freeDeliveryLimit: Number(e.target.value) })}
              className="w-full min-h-[42px] rounded-xl border border-slate-200 px-3"
            />
          </label>
          <label className="space-y-1">
            <span className="font-semibold text-[#0F2A1D]">COD Fee (₹)</span>
            <input
              type="number"
              min={0}
              required
              value={form.codFee}
              onChange={(e) => setForm({ ...form, codFee: Number(e.target.value) })}
              className="w-full min-h-[42px] rounded-xl border border-slate-200 px-3"
            />
          </label>
          <label className="space-y-1">
            <span className="font-semibold text-[#0F2A1D]">Prepaid Discount (%)</span>
            <input
              type="number"
              min={0}
              max={50}
              required
              value={form.prepaidDiscountPercent}
              onChange={(e) =>
                setForm({ ...form, prepaidDiscountPercent: Number(e.target.value) })
              }
              className="w-full min-h-[42px] rounded-xl border border-slate-200 px-3"
            />
          </label>
        </div>
      </div>

      {/* Refunds & Store Wallet */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
        <div>
          <h2 className="text-sm font-bold text-[#0F2A1D]">Refunds &amp; Store Wallet</h2>
          <p className="text-[11px] text-slate-600 mt-0.5">
            Note: Instant refunds are a paid Razorpay add-on and need to be enabled with Razorpay first.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <label className="space-y-1">
            <span className="font-semibold text-[#0F2A1D]">Razorpay Refund Speed</span>
            <select
              value={form.refundSpeed || "NORMAL"}
              onChange={(e) =>
                setForm({
                  ...form,
                  refundSpeed: e.target.value as "NORMAL" | "INSTANT",
                })
              }
              className="w-full min-h-[42px] rounded-xl border border-slate-200 px-3 bg-white"
            >
              <option value="NORMAL">Normal (5–7 business days)</option>
              <option value="INSTANT">Instant (Paid Razorpay add-on)</option>
            </select>
          </label>

          <label className="space-y-1">
            <span className="font-semibold text-[#0F2A1D]">Wallet Refund Bonus (%)</span>
            <input
              type="number"
              min={0}
              max={50}
              value={form.walletBonusPercent ?? 0}
              onChange={(e) =>
                setForm({ ...form, walletBonusPercent: Number(e.target.value) })
              }
              className="w-full min-h-[42px] rounded-xl border border-slate-200 px-3"
            />
          </label>

          <label className="space-y-1">
            <span className="font-semibold text-[#0F2A1D]">
              Wallet Credit Expiry (Days, blank = never)
            </span>
            <input
              type="number"
              min={1}
              max={3650}
              value={form.walletCreditExpiryDays ?? ""}
              onChange={(e) =>
                setForm({
                  ...form,
                  walletCreditExpiryDays:
                    e.target.value === "" ? null : Number(e.target.value),
                })
              }
              placeholder="Never expires"
              className="w-full min-h-[42px] rounded-xl border border-slate-200 px-3"
            />
          </label>
        </div>

        <label className="block space-y-1 text-xs">
          <span className="font-semibold text-[#0F2A1D]">Wallet Terms Text</span>
          <textarea
            rows={2}
            value={
              form.walletTermsText ||
              "Store credit is valid for future OZELIS orders only and cannot be withdrawn to bank/UPI."
            }
            onChange={(e) =>
              setForm({ ...form, walletTermsText: e.target.value })
            }
            className="w-full rounded-xl border border-slate-200 p-3"
          />
        </label>
      </div>

      {/* Announcements */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#0F2A1D]">Top Announcement Messages</h2>
          <button
            type="button"
            onClick={() =>
              setForm({
                ...form,
                announcementMessages: [...form.announcementMessages, "New store announcement"],
              })
            }
            className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-[#0F2A1D]"
          >
            <Plus className="h-3.5 w-3.5" /> Add
          </button>
        </div>
        {form.announcementMessages.map((msg, idx) => (
          <div key={idx} className="flex items-center gap-2">
            <input
              type="text"
              value={msg}
              onChange={(e) => {
                const copy = [...form.announcementMessages];
                copy[idx] = e.target.value;
                setForm({ ...form, announcementMessages: copy });
              }}
              className="flex-1 min-h-[40px] rounded-xl border border-slate-200 px-3 text-xs"
            />
            {form.announcementMessages.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  setForm({
                    ...form,
                    announcementMessages: form.announcementMessages.filter((_, i) => i !== idx),
                  })
                }
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-rose-600 hover:bg-rose-50"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
        ))}
      </div>
    </form>
  );
}

