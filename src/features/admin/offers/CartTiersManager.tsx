"use client";

import React, { useEffect, useState } from "react";
import { Plus, Trash2, Save, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import type {
  CartBundleAppliesTo,
  CartBundleCountMode,
  CartBundleDiscountType,
  CartBundleTier,
} from "@/lib/pricing";

interface SimpleProduct {
  id: string;
  name: string;
  price: number;
}

const PRESET_TIERS: CartBundleTier[] = [
  {
    id: "tier-2",
    minQty: 2,
    bundlePrice: 0,
    discountType: "PERCENT",
    discountValue: 10,
    minCartValue: 0,
    giftCount: 0,
    giftLabel: "",
    label: "",
  },
  {
    id: "tier-3",
    minQty: 3,
    bundlePrice: 0,
    discountType: "PERCENT",
    discountValue: 15,
    minCartValue: 0,
    giftCount: 1,
    giftLabel: "1 Free Gift",
    label: "",
  },
  {
    id: "tier-4",
    minQty: 4,
    bundlePrice: 0,
    discountType: "PERCENT",
    discountValue: 20,
    minCartValue: 0,
    giftCount: 2,
    giftLabel: "2 Free Gifts",
    label: "",
  },
];

export function CartTiersManager() {
  const { success, error } = useToast();
  const [enabled, setEnabled] = useState(false);
  const [countMode, setCountMode] = useState<CartBundleCountMode>("TOTAL_QTY");
  const [appliesTo, setAppliesTo] = useState<CartBundleAppliesTo>("ALL");
  const [productIds, setProductIds] = useState<string[]>([]);
  const [products, setProducts] = useState<SimpleProduct[]>([]);
  const [tiers, setTiers] = useState<CartBundleTier[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/admin/cart-tiers", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.config) {
          setEnabled(Boolean(data.config.enabled));
          setCountMode(
            data.config.countMode === "UNIQUE_PRODUCTS" ? "UNIQUE_PRODUCTS" : "TOTAL_QTY"
          );
          setAppliesTo(data.config.appliesTo === "SELECTED" ? "SELECTED" : "ALL");
          setProductIds(Array.isArray(data.config.productIds) ? data.config.productIds : []);
          setTiers(
            Array.isArray(data.config.tiers)
              ? data.config.tiers.map((t: CartBundleTier) => ({
                  ...t,
                  discountType: t.discountType || "FIXED_PRICE",
                  discountValue: t.discountValue ?? 0,
                  minCartValue: t.minCartValue ?? 0,
                }))
              : []
          );
        }
        if (Array.isArray(data?.products)) {
          setProducts(data.products);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const toggleProduct = (id: string) => {
    setProductIds((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  };

  const addTier = () => {
    if (tiers.length >= 6) {
      error("Maximum 6 tiers allowed.");
      return;
    }
    const maxQty = tiers.reduce((m, t) => Math.max(m, t.minQty), 1);
    setTiers((prev) => [
      ...prev,
      {
        id: `tier-${Date.now()}`,
        minQty: maxQty + 1,
        bundlePrice: 0,
        discountType: "PERCENT",
        discountValue: 10,
        minCartValue: 0,
        giftCount: 0,
        giftLabel: "",
        label: "",
      },
    ]);
  };

  const updateTier = (id: string, patch: Partial<CartBundleTier>) => {
    setTiers((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  };

  const removeTier = (id: string) => {
    setTiers((prev) => prev.filter((t) => t.id !== id));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/cart-tiers", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enabled,
          countMode,
          appliesTo,
          productIds,
          tiers: tiers.map((t) => ({
            ...t,
            minQty: Math.max(1, Number(t.minQty) || 1),
            discountType: t.discountType || "FIXED_PRICE",
            bundlePrice: Math.max(0, Number(t.bundlePrice) || 0),
            discountValue: Math.max(0, Number(t.discountValue) || 0),
            minCartValue: Math.max(0, Number(t.minCartValue) || 0),
            giftCount: Math.max(0, Number(t.giftCount) || 0),
          })),
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setTiers(data.config.tiers);
        success("Saved!");
      } else {
        error(data.error || "Failed to save.");
      }
    } catch {
      error("Network error saving.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="rounded-2xl border border-[#E8E2D9] bg-white p-6 animate-pulse">
        <div className="h-5 w-48 bg-slate-100 rounded mb-3" />
        <div className="h-24 w-full bg-slate-50 rounded-xl" />
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-[#E8E2D9] bg-white p-5 shadow-xs space-y-5">
      {/* Top Bar: Enable Toggle + Save */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <button
          type="button"
          role="switch"
          aria-checked={enabled}
          onClick={() => setEnabled((v) => !v)}
          className="inline-flex items-center gap-3 cursor-pointer select-none"
        >
          <span
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
              enabled ? "bg-[#0F2A1D]" : "bg-slate-300"
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition-transform ${
                enabled ? "translate-x-6" : "translate-x-1"
              }`}
            />
          </span>
          <span className="text-sm font-bold text-[#0F2A1D]">
            {enabled ? "Cart Tiers On" : "Cart Tiers Off"}
          </span>
        </button>

        <Button type="button" size="sm" onClick={handleSave} disabled={saving}>
          <Save className="h-3.5 w-3.5 mr-1.5" />
          {saving ? "Saving..." : "Save"}
        </Button>
      </div>

      {/* Rules Row (Pill Toggles) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">
            Count Rule
          </label>
          <div className="grid grid-cols-2 rounded-xl border border-slate-200 bg-[#FAF9F7] p-1 gap-1">
            {(
              [
                { value: "TOTAL_QTY", label: "Any items" },
                { value: "UNIQUE_PRODUCTS", label: "Different products" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setCountMode(opt.value)}
                className={`h-8 rounded-lg text-xs font-semibold transition-all ${
                  countMode === opt.value
                    ? "bg-[#0F2A1D] text-white shadow-xs"
                    : "text-slate-600 hover:text-[#0F2A1D]"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">
            Products
          </label>
          <div className="grid grid-cols-2 rounded-xl border border-slate-200 bg-[#FAF9F7] p-1 gap-1">
            {(
              [
                { value: "ALL", label: "All products" },
                { value: "SELECTED", label: "Selected products" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setAppliesTo(opt.value)}
                className={`h-8 rounded-lg text-xs font-semibold transition-all ${
                  appliesTo === opt.value
                    ? "bg-[#0F2A1D] text-white shadow-xs"
                    : "text-slate-600 hover:text-[#0F2A1D]"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {appliesTo === "SELECTED" && (
          <div className="sm:col-span-2 rounded-xl border border-slate-200 bg-[#FAF9F7] p-3">
            <p className="text-xs font-semibold text-[#0F2A1D] mb-2">
              Select Products ({productIds.length} selected)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-40 overflow-y-auto">
              {products.map((p) => {
                const checked = productIds.includes(p.id);
                return (
                  <label
                    key={p.id}
                    className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs cursor-pointer ${
                      checked
                        ? "border-[#0F2A1D] bg-emerald-50 font-semibold text-[#0F2A1D]"
                        : "border-slate-200 bg-white text-slate-700"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleProduct(p.id)}
                      className="h-3.5 w-3.5 rounded border-slate-300 text-[#0F2A1D]"
                    />
                    <span className="truncate flex-1">{p.name}</span>
                    <span className="text-[11px] text-slate-500">₹{p.price}</span>
                  </label>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Tiers List */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-[#0F2A1D]">Tiers</span>
          <Button type="button" variant="outline" size="sm" onClick={addTier}>
            <Plus className="h-3.5 w-3.5 mr-1" />
            Add Tier
          </Button>
        </div>

        {tiers.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 bg-[#FAF9F7] p-5 text-center space-y-2.5">
            <p className="text-xs text-slate-500">No tiers yet.</p>
            <Button type="button" size="sm" variant="outline" onClick={() => setTiers(PRESET_TIERS)}>
              <Sparkles className="h-3.5 w-3.5 mr-1.5" />
              Load Example (10% / 15% / 20% OFF)
            </Button>
          </div>
        ) : (
          <div className="space-y-2.5">
            {tiers.map((tier) => {
              const dType = tier.discountType || "FIXED_PRICE";
              return (
                <div
                  key={tier.id}
                  className="grid grid-cols-2 sm:grid-cols-12 gap-2.5 items-end rounded-xl border border-slate-200 bg-[#FAF9F7] p-3"
                >
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Buy (Qty)
                    </label>
                    <Input
                      type="number"
                      min={1}
                      max={50}
                      value={tier.minQty}
                      onChange={(e) => updateTier(tier.id, { minQty: Number(e.target.value) })}
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Min ₹
                    </label>
                    <Input
                      type="number"
                      min={0}
                      placeholder="0"
                      value={tier.minCartValue ?? 0}
                      onChange={(e) => updateTier(tier.id, { minCartValue: Number(e.target.value) })}
                    />
                  </div>

                  <div className="sm:col-span-4">
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Type
                    </label>
                    <div className="grid grid-cols-3 rounded-xl border border-slate-200 bg-white p-1 gap-1 h-10">
                      {(
                        [
                          { value: "PERCENT", label: "% OFF" },
                          { value: "FLAT", label: "Flat ₹" },
                          { value: "FIXED_PRICE", label: "Fixed ₹" },
                        ] as { value: CartBundleDiscountType; label: string }[]
                      ).map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => updateTier(tier.id, { discountType: opt.value })}
                          className={`rounded-lg text-[11px] font-semibold transition-all ${
                            dType === opt.value
                              ? "bg-[#0F2A1D] text-white shadow-xs"
                              : "text-slate-600 hover:text-[#0F2A1D]"
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      {dType === "PERCENT" ? "%" : "₹"}
                    </label>
                    <Input
                      type="number"
                      min={1}
                      max={dType === "PERCENT" ? 100 : 1000000}
                      value={dType === "FIXED_PRICE" ? tier.bundlePrice : tier.discountValue ?? 0}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        if (dType === "FIXED_PRICE") {
                          updateTier(tier.id, { bundlePrice: val });
                        } else {
                          updateTier(tier.id, { discountValue: val });
                        }
                      }}
                    />
                  </div>

                  <div className="sm:col-span-1">
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Gifts
                    </label>
                    <Input
                      type="number"
                      min={0}
                      max={20}
                      value={tier.giftCount}
                      onChange={(e) => updateTier(tier.id, { giftCount: Number(e.target.value) })}
                    />
                  </div>

                  <div className="col-span-2 sm:col-span-1 flex justify-end">
                    <button
                      type="button"
                      onClick={() => removeTier(tier.id)}
                      className="h-10 w-10 flex items-center justify-center rounded-xl border border-rose-200 bg-white text-rose-600 hover:bg-rose-50"
                      aria-label="Remove tier"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  {tier.giftCount > 0 && (
                    <div className="col-span-2 sm:col-span-12">
                      <Input
                        placeholder="Gift label (e.g. Free Mini Face Wash)"
                        value={tier.giftLabel || ""}
                        onChange={(e) => updateTier(tier.id, { giftLabel: e.target.value })}
                        className="h-8 text-xs bg-white"
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
