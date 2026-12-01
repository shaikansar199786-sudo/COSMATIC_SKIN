"use client";

import React, { useState } from "react";
import { Tag, Plus, Download, Sparkles, Zap, Gift, Percent, Check } from "lucide-react";
import { DataTable } from "@/components/admin/DataTable";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Sheet } from "@/components/ui/Sheet";
import { useToast } from "@/components/ui/Toast";

interface CouponItem {
  id: string;
  code: string;
  discountType: "PERCENTAGE" | "FIXED";
  discountValue: number;
  minOrderValue: number;
  maxDiscount?: number;
  usageCount: number;
  usageLimit?: number;
  isActive: boolean;
  expiresAt?: string;
}

export function AdminOffersView() {
  const { success, error } = useToast();
  const [activeTab, setActiveTab] = useState<"coupons" | "campaigns">("coupons");
  const [isSingleOpen, setIsSingleOpen] = useState(false);
  const [isBulkOpen, setIsBulkOpen] = useState(false);

  // Coupons State
  const [coupons, setCoupons] = useState<CouponItem[]>([
    {
      id: "coup-1",
      code: "WELCOME10",
      discountType: "PERCENTAGE",
      discountValue: 10,
      minOrderValue: 499,
      maxDiscount: 200,
      usageCount: 348,
      usageLimit: 1000,
      isActive: true,
      expiresAt: "2026-12-31",
    },
    {
      id: "coup-2",
      code: "FLAT200",
      discountType: "FIXED",
      discountValue: 200,
      minOrderValue: 1499,
      usageCount: 129,
      usageLimit: 500,
      isActive: true,
      expiresAt: "2026-12-15",
    },
  ]);

  // Bulk Generator State
  const [bulkConfig, setBulkConfig] = useState({
    prefix: "DIWALI",
    count: 10,
    type: "PERCENTAGE" as "PERCENTAGE" | "FIXED",
    value: 15,
    minOrder: 999,
    maxDiscount: 300,
  });

  // Single Coupon Form State
  const [singleCoupon, setSingleCoupon] = useState({
    code: "",
    discountType: "PERCENTAGE" as "PERCENTAGE" | "FIXED",
    discountValue: 10,
    minOrderValue: 499,
    maxDiscount: 200,
    usageLimit: 500,
  });

  const handleToggleActive = (id: string) => {
    setCoupons((prev) =>
      prev.map((c) => (c.id === id ? { ...c, isActive: !c.isActive } : c))
    );
    success("Coupon status updated");
  };

  const handleCreateSingle = (e: React.FormEvent) => {
    e.preventDefault();
    const created: CouponItem = {
      id: `coup-${Date.now()}`,
      code: singleCoupon.code.toUpperCase(),
      discountType: singleCoupon.discountType,
      discountValue: Number(singleCoupon.discountValue),
      minOrderValue: Number(singleCoupon.minOrderValue),
      maxDiscount: Number(singleCoupon.maxDiscount),
      usageCount: 0,
      usageLimit: Number(singleCoupon.usageLimit),
      isActive: true,
    };
    setCoupons([created, ...coupons]);
    setIsSingleOpen(false);
    success(`Coupon ${created.code} generated successfully!`);
  };

  const handleBulkGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    const newCoupons: CouponItem[] = [];
    for (let i = 0; i < bulkConfig.count; i++) {
      const randomSuffix = Math.random().toString(36).substring(2, 6).toUpperCase();
      newCoupons.push({
        id: `bulk-${Date.now()}-${i}`,
        code: `${bulkConfig.prefix}-${randomSuffix}`,
        discountType: bulkConfig.type,
        discountValue: Number(bulkConfig.value),
        minOrderValue: Number(bulkConfig.minOrder),
        maxDiscount: Number(bulkConfig.maxDiscount),
        usageCount: 0,
        usageLimit: 1, // Single-use per code
        isActive: true,
      });
    }
    setCoupons([...newCoupons, ...coupons]);
    setIsBulkOpen(false);
    success(`Generated ${bulkConfig.count} unique promotional coupon codes!`);
  };

  const handleExportCSV = () => {
    const header = "Code,Type,Value,MinOrder,MaxDiscount,UsageCount,Status\n";
    const rows = coupons
      .map(
        (c) =>
          `"${c.code}","${c.discountType}",${c.discountValue},${c.minOrderValue},${c.maxDiscount || 0},${c.usageCount},"${c.isActive ? "ACTIVE" : "DISABLED"}"`
      )
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `coupons_export_${Date.now()}.csv`;
    a.click();
    success("Coupons CSV exported successfully");
  };

  const couponColumns = [
    {
      header: "Coupon Code",
      cell: (c: CouponItem) => (
        <span className="font-mono font-bold text-sm text-brand tracking-wider">
          {c.code}
        </span>
      ),
    },
    {
      header: "Discount Benefit",
      cell: (c: CouponItem) => (
        <span className="font-semibold text-ink tabular-nums">
          {c.discountType === "PERCENTAGE"
            ? `${c.discountValue}% OFF (Max ₹${c.maxDiscount})`
            : `Flat ₹${c.discountValue} OFF`}
        </span>
      ),
    },
    {
      header: "Min Order Spend",
      cell: (c: CouponItem) => (
        <span className="text-muted tabular-nums">₹{c.minOrderValue}</span>
      ),
    },
    {
      header: "Redemption Usage",
      cell: (c: CouponItem) => (
        <span className="tabular-nums font-semibold text-ink">
          {c.usageCount} / {c.usageLimit || "∞"} used
        </span>
      ),
    },
    {
      header: "Status",
      cell: (c: CouponItem) => (
        <button
          onClick={() => handleToggleActive(c.id)}
          className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase transition-all ${
            c.isActive
              ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
              : "bg-canvas text-muted border border-line"
          }`}
        >
          {c.isActive ? "Active" : "Disabled"}
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-ink">
            Offers & Promotions
          </h1>
          <p className="text-xs text-muted mt-0.5">
            Create automated bag promotions, tiered discounts and bulk coupon campaigns
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleExportCSV}>
            <Download className="h-4 w-4 mr-1.5" />
            Export CSV
          </Button>
          <Button variant="outline" size="sm" onClick={() => setIsBulkOpen(true)}>
            <Sparkles className="h-4 w-4 mr-1.5 text-gold" />
            Bulk Codes (N)
          </Button>
          <Button size="sm" onClick={() => setIsSingleOpen(true)}>
            <Plus className="h-4 w-4 mr-1.5" />
            Create Coupon
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-line pb-2">
        <button
          onClick={() => setActiveTab("coupons")}
          className={`rounded-full px-4 py-1.5 text-xs font-bold transition-all ${
            activeTab === "coupons"
              ? "bg-brand text-white shadow-xs"
              : "text-muted hover:text-ink"
          }`}
        >
          Coupons & Promo Codes ({coupons.length})
        </button>
        <button
          onClick={() => setActiveTab("campaigns")}
          className={`rounded-full px-4 py-1.5 text-xs font-bold transition-all ${
            activeTab === "campaigns"
              ? "bg-brand text-white shadow-xs"
              : "text-muted hover:text-ink"
          }`}
        >
          Automated Store Campaigns (3)
        </button>
      </div>

      {activeTab === "coupons" ? (
        <DataTable
          columns={couponColumns}
          data={coupons}
          searchPlaceholder="Search coupon by code..."
          searchKey="code"
        />
      ) : (
        /* Special Automated Store Campaigns */
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-3xl border border-line bg-surface p-5 shadow-soft space-y-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sale/10 text-sale">
              <Zap className="h-5 w-5 fill-current" />
            </div>
            <div>
              <h3 className="font-heading text-base font-bold text-ink">Flash Sale</h3>
              <p className="text-xs text-muted mt-1">
                20% off all Men&apos;s apparel collections. Live countdown on homepage.
              </p>
            </div>
            <div className="flex items-center justify-between border-t border-line pt-3">
              <Badge variant="sale">Active</Badge>
              <span className="text-[11px] text-muted font-mono">Ends in 2 days</span>
            </div>
          </div>

          <div className="rounded-3xl border border-line bg-surface p-5 shadow-soft space-y-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gold/15 text-gold">
              <Gift className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-heading text-base font-bold text-ink">Tiered Discount</h3>
              <p className="text-xs text-muted mt-1">
                Spend ₹2,000 get 10% off; spend ₹3,500 get 15% off applied at checkout.
              </p>
            </div>
            <div className="flex items-center justify-between border-t border-line pt-3">
              <Badge variant="gold">Active</Badge>
              <span className="text-[11px] text-muted">Auto-applied</span>
            </div>
          </div>

          <div className="rounded-3xl border border-line bg-surface p-5 shadow-soft space-y-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-800">
              <Percent className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-heading text-base font-bold text-ink">Free Express Shipping</h3>
              <p className="text-xs text-muted mt-1">
                Threshold set at ₹999. Saves ₹99 on every eligible delivery order.
              </p>
            </div>
            <div className="flex items-center justify-between border-t border-line pt-3">
              <Badge variant="success">Always On</Badge>
              <span className="text-[11px] text-muted">Threshold: ₹999</span>
            </div>
          </div>
        </div>
      )}

      {/* Create Single Coupon Modal */}
      <Sheet
        isOpen={isSingleOpen}
        onClose={() => setIsSingleOpen(false)}
        title="Create Promo Coupon"
      >
        <form onSubmit={handleCreateSingle} className="space-y-4 py-2">
          <div>
            <label className="text-xs font-semibold text-muted block mb-1">Coupon Code</label>
            <Input
              placeholder="e.g. SUMMER25"
              value={singleCoupon.code}
              onChange={(e) =>
                setSingleCoupon({
                  ...singleCoupon,
                  code: e.target.value.toUpperCase().replace(/\s+/g, ""),
                })
              }
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-muted block mb-1">Discount Type</label>
              <select
                value={singleCoupon.discountType}
                onChange={(e) =>
                  setSingleCoupon({
                    ...singleCoupon,
                    discountType: e.target.value as any,
                  })
                }
                className="w-full rounded-xl border border-line bg-surface p-2.5 text-xs text-ink focus:border-brand focus:outline-none"
              >
                <option value="PERCENTAGE">Percentage (%)</option>
                <option value="FIXED">Flat Amount (₹)</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-muted block mb-1">Discount Value</label>
              <Input
                type="number"
                value={singleCoupon.discountValue}
                onChange={(e) =>
                  setSingleCoupon({
                    ...singleCoupon,
                    discountValue: Number(e.target.value),
                  })
                }
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-muted block mb-1">Min Order Value (₹)</label>
              <Input
                type="number"
                value={singleCoupon.minOrderValue}
                onChange={(e) =>
                  setSingleCoupon({
                    ...singleCoupon,
                    minOrderValue: Number(e.target.value),
                  })
                }
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted block mb-1">Max Cap Discount (₹)</label>
              <Input
                type="number"
                value={singleCoupon.maxDiscount}
                onChange={(e) =>
                  setSingleCoupon({
                    ...singleCoupon,
                    maxDiscount: Number(e.target.value),
                  })
                }
              />
            </div>
          </div>

          <div className="pt-4">
            <Button type="submit" size="lg" className="w-full">
              Create Coupon
            </Button>
          </div>
        </form>
      </Sheet>

      {/* Bulk Generator Modal */}
      <Sheet
        isOpen={isBulkOpen}
        onClose={() => setIsBulkOpen(false)}
        title="Bulk Coupon Generator"
      >
        <form onSubmit={handleBulkGenerate} className="space-y-4 py-2">
          <p className="text-xs text-muted">
            Automatically generate N single-use unique codes with a custom prefix for marketing or affiliate blasts.
          </p>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-muted block mb-1">Code Prefix</label>
              <Input
                placeholder="e.g. DIWALI"
                value={bulkConfig.prefix}
                onChange={(e) =>
                  setBulkConfig({ ...bulkConfig, prefix: e.target.value.toUpperCase() })
                }
                required
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted block mb-1">Number of Codes</label>
              <Input
                type="number"
                min={1}
                max={500}
                value={bulkConfig.count}
                onChange={(e) =>
                  setBulkConfig({ ...bulkConfig, count: Number(e.target.value) })
                }
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-muted block mb-1">Discount %</label>
              <Input
                type="number"
                value={bulkConfig.value}
                onChange={(e) =>
                  setBulkConfig({ ...bulkConfig, value: Number(e.target.value) })
                }
                required
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted block mb-1">Min Spend (₹)</label>
              <Input
                type="number"
                value={bulkConfig.minOrder}
                onChange={(e) =>
                  setBulkConfig({ ...bulkConfig, minOrder: Number(e.target.value) })
                }
              />
            </div>
          </div>

          <div className="pt-4">
            <Button type="submit" size="lg" className="w-full">
              Generate {bulkConfig.count} Unique Codes
            </Button>
          </div>
        </form>
      </Sheet>
    </div>
  );
}

export default AdminOffersView;

