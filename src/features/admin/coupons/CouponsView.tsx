"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Tag,
  Plus,
  Edit,
  Trash2,
  Check,
  Calendar,
  DollarSign,
  Percent,
  X,
  Save,
  ShieldCheck,
} from "lucide-react";
import { formatPrice, cn } from "@/lib/utils";
import { ConfirmDialog } from "@/features/admin/shared";
import { formatISTDate } from "@/lib/admin/dateRange";

export function CouponsView() {
  const [coupons, setCoupons] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<any | null>(null);
  const [saving, setSaving] = useState(false);

  // Form Fields
  const [code, setCode] = useState("");
  const [type, setType] = useState<"PERCENT" | "FLAT">("PERCENT");
  const [value, setValue] = useState(10);
  const [minOrder, setMinOrder] = useState(0);
  const [maxDiscount, setMaxDiscount] = useState<number | "">("");
  const [usageLimit, setUsageLimit] = useState<number | "">("");
  const [perUserLimit, setPerUserLimit] = useState(1);
  const [startsAt, setStartsAt] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [active, setActive] = useState(true);

  // Delete State
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchCoupons = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/coupons");
      if (res.ok) {
        const json = await res.json();
        setCoupons(json.coupons || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  const openCreateModal = () => {
    setEditingCoupon(null);
    setCode("");
    setType("PERCENT");
    setValue(10);
    setMinOrder(0);
    setMaxDiscount(150);
    setUsageLimit("");
    setPerUserLimit(1);
    setStartsAt(new Date().toISOString().split("T")[0]);
    setExpiresAt("");
    setActive(true);
    setModalOpen(true);
  };

  const openEditModal = (c: any) => {
    setEditingCoupon(c);
    setCode(c.code || "");
    setType(c.type || "PERCENT");
    setValue(c.value || 0);
    setMinOrder(c.minOrder || 0);
    setMaxDiscount(c.maxDiscount ?? "");
    setUsageLimit(c.usageLimit ?? "");
    setPerUserLimit(c.perUserLimit || 1);
    setStartsAt(c.startsAt ? new Date(c.startsAt).toISOString().split("T")[0] : "");
    setExpiresAt(c.expiresAt ? new Date(c.expiresAt).toISOString().split("T")[0] : "");
    setActive(c.active ?? true);
    setModalOpen(true);
  };

  const handleToggleActive = async (couponId: string, currentActive: boolean) => {
    try {
      const res = await fetch("/api/admin/coupons", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          couponId,
          active: !currentActive,
        }),
      });
      if (res.ok) {
        setCoupons((prev) =>
          prev.map((c) =>
            c.id === couponId ? { ...c, active: !currentActive } : c
          )
        );
      }
    } catch (e) {
      alert("Error updating coupon status.");
    }
  };

  const handleSaveCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || value === undefined) {
      alert("Code and discount value are required.");
      return;
    }

    setSaving(true);
    const payload = {
      code: code.trim().toUpperCase(),
      type,
      value: Number(value),
      minOrder: Number(minOrder) || 0,
      maxDiscount: maxDiscount !== "" ? Number(maxDiscount) : null,
      usageLimit: usageLimit !== "" ? Number(usageLimit) : null,
      perUserLimit: Number(perUserLimit) || 1,
      startsAt: startsAt || undefined,
      expiresAt: expiresAt || null,
      active,
    };

    try {
      const url = editingCoupon
        ? `/api/admin/coupons/${editingCoupon.id}`
        : "/api/admin/coupons";
      const method = editingCoupon ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (res.ok) {
        setModalOpen(false);
        fetchCoupons();
      } else {
        alert(data.error || "Failed to save coupon.");
      }
    } catch (err) {
      alert("Error saving coupon.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCoupon = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/coupons/${deleteId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setCoupons((prev) => prev.filter((c) => c.id !== deleteId));
        setDeleteId(null);
      } else {
        alert("Failed to delete coupon.");
      }
    } catch (err) {
      alert("Error deleting coupon.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold tracking-tight text-[#0F2A1D]">
            Promotional Coupons & Vouchers
          </h1>
          <p className="text-xs text-gray-500">
            Create promotional codes, configure cart thresholds & monitor redemption count.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F2A1D] px-4 py-2 text-xs font-semibold text-[#FAF7F2] hover:bg-[#0F2A1D]/90 shadow-sm"
        >
          <Plus className="h-4 w-4 text-[#C9A24B]" />
          <span>Create Coupon</span>
        </button>
      </div>

      {/* Coupons Table */}
      <div className="overflow-x-auto rounded-xl border border-[#E8E2D9] bg-white shadow-sm">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#E8E2D9] bg-[#FAF7F2] text-gray-600">
            <tr>
              <th className="py-3 px-4 font-semibold">Coupon Code</th>
              <th className="py-3 px-4 font-semibold">Discount</th>
              <th className="py-3 px-4 font-semibold">Min Order / Cap</th>
              <th className="py-3 px-4 font-semibold">Usage Limits</th>
              <th className="py-3 px-4 font-semibold text-center">Redemptions</th>
              <th className="py-3 px-4 font-semibold text-center">Active Status</th>
              <th className="py-3 px-4 font-semibold">Valid Period</th>
              <th className="py-3 px-4 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr>
                <td colSpan={8} className="py-12 text-center text-xs text-gray-500">
                  <div className="inline-flex items-center gap-2">
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-[#C9A24B] border-t-transparent" />
                    <span>Loading coupons...</span>
                  </div>
                </td>
              </tr>
            ) : coupons.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-12 text-center text-xs text-gray-400">
                  No promotional coupons created yet.
                </td>
              </tr>
            ) : (
              coupons.map((c) => (
                <tr key={c.id} className="hover:bg-[#FAF7F2]/60 transition-colors">
                  {/* Code */}
                  <td className="py-3 px-4 font-mono font-bold text-sm tracking-wider text-[#0F2A1D]">
                    <div className="flex items-center gap-2">
                      <span>{c.code}</span>
                      {c.isInfluencer && (
                        <span className="rounded-full bg-purple-100 px-2 py-0.5 font-sans text-[10px] font-bold uppercase tracking-normal text-purple-800">
                          Influencer
                        </span>
                      )}
                    </div>
                  </td>

                  {/* Discount */}
                  <td className="py-3 px-4">
                    <span className="font-bold text-[#0F2A1D]">
                      {c.type === "PERCENT" ? `${c.value}% OFF` : `₹${c.value} FLAT`}
                    </span>
                  </td>

                  {/* Min Order & Max Discount */}
                  <td className="py-3 px-4 text-gray-600">
                    <p>Min: {formatPrice(c.minOrder)}</p>
                    {c.maxDiscount && (
                      <p className="text-[10px] text-gray-400">Max Cap: ₹{c.maxDiscount}</p>
                    )}
                  </td>

                  {/* Limits */}
                  <td className="py-3 px-4 text-gray-600">
                    <p>{c.usageLimit ? `${c.usageLimit} total` : "Unlimited"}</p>
                    <p className="text-[10px] text-gray-400">{c.perUserLimit} per user</p>
                  </td>

                  {/* Usage Count */}
                  <td className="py-3 px-4 text-center">
                    <span className="inline-block rounded-full bg-[#0F2A1D]/10 px-2.5 py-0.5 text-xs font-bold text-[#0F2A1D]">
                      {c.usedCount || 0}
                    </span>
                  </td>

                  {/* Active Toggle */}
                  <td className="py-3 px-4 text-center">
                    <button
                      type="button"
                      disabled={Boolean(c.isInfluencer)}
                      onClick={() => !c.isInfluencer && handleToggleActive(c.id, c.active)}
                      className={cn(
                        "relative inline-flex h-5 w-9 flex-shrink-0 rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none",
                        c.isInfluencer ? "cursor-not-allowed opacity-50" : "cursor-pointer",
                        c.active ? "bg-[#0F2A1D]" : "bg-gray-300"
                      )}
                    >
                      <span
                        className={cn(
                          "pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out",
                          c.active ? "translate-x-4" : "translate-x-0"
                        )}
                      />
                    </button>
                    <p className="text-[9px] font-medium text-gray-500 mt-0.5">
                      {c.active ? "Active" : "Disabled"}
                    </p>
                  </td>

                  {/* Validity Period */}
                  <td className="py-3 px-4 text-[11px] text-gray-500">
                    <p>Starts: {formatISTDate(c.startsAt)}</p>
                    <p>Expires: {c.expiresAt ? formatISTDate(c.expiresAt) : "Never"}</p>
                  </td>

                  {/* Actions */}
                  <td className="py-3 px-4 text-right">
                    {c.isInfluencer ? (
                      <Link
                        href="/admin/influencers"
                        className="text-xs font-semibold text-[#0F2A1D] hover:underline"
                      >
                        Manage in Influencers →
                      </Link>
                    ) : (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(c)}
                          className="rounded p-1 text-gray-600 hover:text-[#C9A24B]"
                        >
                          <Edit className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteId(c.id)}
                          className="rounded p-1 text-gray-400 hover:text-rose-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => !saving && setModalOpen(false)}
          />
          <div className="relative z-10 w-full max-w-md rounded-2xl border border-[#E8E2D9] bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#E8E2D9] pb-3">
              <h3 className="font-serif text-base font-bold text-[#0F2A1D]">
                {editingCoupon ? `Edit Coupon: ${editingCoupon.code}` : "Create New Coupon"}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveCoupon} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#0F2A1D] mb-1">
                  Coupon Code (Uppercase) *
                </label>
                <input
                  type="text"
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="e.g. FESTIVE20"
                  className="w-full rounded-lg border border-[#E8E2D9] px-3 py-1.5 text-xs font-mono font-bold tracking-wider text-[#0F2A1D] uppercase focus:border-[#C9A24B] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#0F2A1D] mb-1">
                    Discount Type
                  </label>
                  <select
                    value={type}
                    onChange={(e: any) => setType(e.target.value)}
                    className="w-full rounded-lg border border-[#E8E2D9] bg-white px-3 py-1.5 text-xs text-[#0F2A1D] focus:border-[#C9A24B] focus:outline-none"
                  >
                    <option value="PERCENT">Percentage (%)</option>
                    <option value="FLAT">Flat Amount (₹)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0F2A1D] mb-1">
                    Discount Value *
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={value}
                    onChange={(e) => setValue(Number(e.target.value))}
                    placeholder={type === "PERCENT" ? "10" : "100"}
                    className="w-full rounded-lg border border-[#E8E2D9] px-3 py-1.5 text-xs font-bold text-[#0F2A1D] focus:border-[#C9A24B] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#0F2A1D] mb-1">
                    Minimum Order (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={minOrder}
                    onChange={(e) => setMinOrder(Number(e.target.value))}
                    placeholder="499"
                    className="w-full rounded-lg border border-[#E8E2D9] px-3 py-1.5 text-xs text-[#0F2A1D] focus:border-[#C9A24B] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0F2A1D] mb-1">
                    Max Discount Cap (₹)
                  </label>
                  <input
                    type="number"
                    value={maxDiscount}
                    onChange={(e) =>
                      setMaxDiscount(e.target.value ? Number(e.target.value) : "")
                    }
                    placeholder="Optional cap e.g. 150"
                    className="w-full rounded-lg border border-[#E8E2D9] px-3 py-1.5 text-xs text-[#0F2A1D] focus:border-[#C9A24B] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#0F2A1D] mb-1">
                    Total Usage Limit
                  </label>
                  <input
                    type="number"
                    value={usageLimit}
                    onChange={(e) =>
                      setUsageLimit(e.target.value ? Number(e.target.value) : "")
                    }
                    placeholder="Unlimited"
                    className="w-full rounded-lg border border-[#E8E2D9] px-3 py-1.5 text-xs text-[#0F2A1D] focus:border-[#C9A24B] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0F2A1D] mb-1">
                    Per User Limit
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={perUserLimit}
                    onChange={(e) => setPerUserLimit(Number(e.target.value))}
                    className="w-full rounded-lg border border-[#E8E2D9] px-3 py-1.5 text-xs text-[#0F2A1D] focus:border-[#C9A24B] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#0F2A1D] mb-1">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={startsAt}
                    onChange={(e) => setStartsAt(e.target.value)}
                    className="w-full rounded-lg border border-[#E8E2D9] px-3 py-1.5 text-xs text-[#0F2A1D] focus:border-[#C9A24B] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0F2A1D] mb-1">
                    Expiration Date
                  </label>
                  <input
                    type="date"
                    value={expiresAt}
                    onChange={(e) => setExpiresAt(e.target.value)}
                    className="w-full rounded-lg border border-[#E8E2D9] px-3 py-1.5 text-xs text-[#0F2A1D] focus:border-[#C9A24B] focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="text-xs text-gray-700 font-semibold">Coupon Active</span>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={active}
                    onChange={(e) => setActive(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#0F2A1D]"></div>
                </label>
              </div>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-[#E8E2D9]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-[#E8E2D9] bg-white px-3.5 py-1.5 text-xs font-semibold text-gray-700 hover:bg-[#FAF7F2]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F2A1D] px-4 py-1.5 text-xs font-semibold text-[#FAF7F2] hover:bg-[#0F2A1D]/90 disabled:opacity-50"
                >
                  <Save className="h-3.5 w-3.5 text-[#C9A24B]" />
                  <span>{saving ? "Saving..." : "Save Coupon"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmDialog
        isOpen={Boolean(deleteId)}
        title="Delete Coupon"
        description="Are you sure you want to permanently delete this coupon code? Customers will no longer be able to redeem it."
        confirmLabel="Delete Coupon"
        variant="danger"
        isLoading={deleting}
        onConfirm={handleDeleteCoupon}
        onClose={() => setDeleteId(null)}
      />
    </div>
  );
}

