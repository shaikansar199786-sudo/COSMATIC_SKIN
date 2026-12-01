"use client";

import React, { useEffect, useState } from "react";
import { Save, Settings as SettingsIcon } from "lucide-react";

interface PricingFields {
  cod_fee: string;
  prepaid_discount_percent: string;
  free_shipping_threshold: string;
  low_stock_default: string;
  shipping_charge: string;
}

export default function AdminSettingsPage() {
  const [fields, setFields] = useState<PricingFields>({
    cod_fee: "40",
    prepaid_discount_percent: "10",
    free_shipping_threshold: "499",
    low_stock_default: "5",
    shipping_charge: "49",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((res) => res.json())
      .then((json) => {
        if (json?.settings && Array.isArray(json.settings)) {
          const map = new Map<string, string>(
            json.settings.map((s: any) => [s.key, String(s.value)])
          );
          setFields((prev) => ({
            cod_fee: map.get("cod_fee") ?? prev.cod_fee,
            prepaid_discount_percent:
              map.get("prepaid_discount_percent") ?? prev.prepaid_discount_percent,
            free_shipping_threshold:
              map.get("free_shipping_threshold") ?? prev.free_shipping_threshold,
            low_stock_default: map.get("low_stock_default") ?? prev.low_stock_default,
            shipping_charge: map.get("shipping_charge") ?? prev.shipping_charge,
          }));
        } else if (json?.error) {
          setFeedback({ type: "err", text: json.error });
        }
      })
      .catch(() => setFeedback({ type: "err", text: "Failed to load settings." }))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const payload = [
        { key: "cod_fee", value: fields.cod_fee, type: "number", label: "COD Convenience Fee (INR)" },
        {
          key: "prepaid_discount_percent",
          value: fields.prepaid_discount_percent,
          type: "number",
          label: "Prepaid Discount (%)",
        },
        {
          key: "free_shipping_threshold",
          value: fields.free_shipping_threshold,
          type: "number",
          label: "Free Delivery Limit (INR)",
        },
        {
          key: "low_stock_default",
          value: fields.low_stock_default,
          type: "number",
          label: "Default Low-Stock Alert Threshold",
        },
        {
          key: "shipping_charge",
          value: fields.shipping_charge,
          type: "number",
          label: "Standard Delivery Fee (INR)",
        },
      ];
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ settings: payload }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        setFeedback({ type: "ok", text: "Settings saved and applied to storefront." });
      } else {
        setFeedback({ type: "err", text: json.error || "Failed to save settings." });
      }
    } catch {
      setFeedback({ type: "err", text: "Network error while saving settings." });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6 pb-12">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F2A1D] text-[#C9A24B]">
          <SettingsIcon className="h-5 w-5" />
        </div>
        <div>
          <h1 className="font-heading text-2xl font-bold text-[#0F2A1D]">Store Settings</h1>
          <p className="text-xs text-gray-600">
            Configure COD fee, prepaid discount, free-delivery limit, and low-stock threshold.
          </p>
        </div>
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

      <form
        onSubmit={handleSave}
        className="rounded-2xl border border-[#E8E2D9] bg-white p-6 shadow-sm space-y-4"
      >
        {loading ? (
          <p className="text-xs text-gray-500">Loading settings...</p>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="space-y-1.5 text-xs">
                <span className="font-semibold text-[#0F2A1D]">COD Fee (₹)</span>
                <input
                  type="number"
                  min={0}
                  value={fields.cod_fee}
                  onChange={(e) => setFields((f) => ({ ...f, cod_fee: e.target.value }))}
                  className="w-full min-h-[44px] rounded-xl border border-[#E8E2D9] bg-[#FAF7F2] px-3.5 text-sm text-[#0F2A1D] focus:border-[#C9A24B] focus:bg-white focus:outline-none"
                />
              </label>

              <label className="space-y-1.5 text-xs">
                <span className="font-semibold text-[#0F2A1D]">Prepaid Discount (%)</span>
                <input
                  type="number"
                  min={0}
                  max={50}
                  value={fields.prepaid_discount_percent}
                  onChange={(e) =>
                    setFields((f) => ({ ...f, prepaid_discount_percent: e.target.value }))
                  }
                  className="w-full min-h-[44px] rounded-xl border border-[#E8E2D9] bg-[#FAF7F2] px-3.5 text-sm text-[#0F2A1D] focus:border-[#C9A24B] focus:bg-white focus:outline-none"
                />
              </label>

              <label className="space-y-1.5 text-xs">
                <span className="font-semibold text-[#0F2A1D]">Free Delivery Limit (₹)</span>
                <input
                  type="number"
                  min={0}
                  value={fields.free_shipping_threshold}
                  onChange={(e) =>
                    setFields((f) => ({ ...f, free_shipping_threshold: e.target.value }))
                  }
                  className="w-full min-h-[44px] rounded-xl border border-[#E8E2D9] bg-[#FAF7F2] px-3.5 text-sm text-[#0F2A1D] focus:border-[#C9A24B] focus:bg-white focus:outline-none"
                />
              </label>

              <label className="space-y-1.5 text-xs">
                <span className="font-semibold text-[#0F2A1D]">Standard Delivery Fee (₹)</span>
                <input
                  type="number"
                  min={0}
                  value={fields.shipping_charge}
                  onChange={(e) => setFields((f) => ({ ...f, shipping_charge: e.target.value }))}
                  className="w-full min-h-[44px] rounded-xl border border-[#E8E2D9] bg-[#FAF7F2] px-3.5 text-sm text-[#0F2A1D] focus:border-[#C9A24B] focus:bg-white focus:outline-none"
                />
              </label>

              <label className="space-y-1.5 text-xs sm:col-span-2">
                <span className="font-semibold text-[#0F2A1D]">
                  Default Low-Stock Alert Threshold (units)
                </span>
                <input
                  type="number"
                  min={1}
                  value={fields.low_stock_default}
                  onChange={(e) => setFields((f) => ({ ...f, low_stock_default: e.target.value }))}
                  className="w-full min-h-[44px] rounded-xl border border-[#E8E2D9] bg-[#FAF7F2] px-3.5 text-sm text-[#0F2A1D] focus:border-[#C9A24B] focus:bg-white focus:outline-none"
                />
              </label>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0F2A1D] px-5 text-xs font-semibold text-white hover:bg-black disabled:opacity-50"
              >
                <Save className="h-4 w-4" />
                {saving ? "Saving..." : "Save Settings"}
              </button>
            </div>
          </>
        )}
      </form>
    </div>
  );
}

