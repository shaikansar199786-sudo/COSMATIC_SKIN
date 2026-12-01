"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Layers,
  AlertTriangle,
  History,
  Check,
  Search,
  ExternalLink,
  Plus,
  Minus,
  RefreshCw,
} from "lucide-react";
import { formatPrice, cn } from "@/lib/utils";
import { formatISTDateTime } from "@/lib/admin/dateRange";

export function StockView() {
  const [activeTab, setActiveTab] = useState<"inventory" | "history">("inventory");
  const [items, setItems] = useState<any[]>([]);
  const [lowStockCount, setLowStockCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [lowStockOnly, setLowStockOnly] = useState(false);

  // Inline edit state
  const [editValues, setEditValues] = useState<Record<string, number>>({});
  const [savingId, setSavingId] = useState<string | null>(null);

  // History state
  const [history, setHistory] = useState<any[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  const fetchStock = async () => {
    setLoading(true);
    try {
      const res = await fetch(
        `/api/admin/stock?q=${encodeURIComponent(search)}&lowStock=${lowStockOnly}`
      );
      if (res.ok) {
        const json = await res.json();
        setItems(json.items || []);
        setLowStockCount(json.lowStockCount || 0);

        // Prepopulate editValues
        const map: Record<string, number> = {};
        json.items?.forEach((item: any) => {
          map[item.id] = item.stock;
        });
        setEditValues(map);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const fetchHistory = async () => {
    setHistoryLoading(true);
    try {
      const res = await fetch("/api/admin/stock/history");
      if (res.ok) {
        const json = await res.json();
        setHistory(json.history || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setHistoryLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === "inventory") {
      fetchStock();
    } else {
      fetchHistory();
    }
  }, [activeTab, search, lowStockOnly]);

  const handleInlineSave = async (variantId: string) => {
    const val = editValues[variantId];
    if (val === undefined || isNaN(val)) return;

    setSavingId(variantId);
    try {
      const res = await fetch("/api/admin/stock", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          variantId,
          newStock: val,
        }),
      });

      if (res.ok) {
        setItems((prev) =>
          prev.map((item) =>
            item.id === variantId
              ? {
                  ...item,
                  stock: val,
                  isLow: val <= item.lowStockThreshold && val > 0,
                  isSoldOut: val <= 0,
                }
              : item
          )
        );
      } else {
        alert("Failed to update stock.");
      }
    } catch (e) {
      alert("Error saving stock.");
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold tracking-tight text-[#0F2A1D]">
            Inventory & Stock Control
          </h1>
          <p className="text-xs text-gray-500">
            Real-time warehouse counts, inline batch adjustments & movement audit logs.
          </p>
        </div>

        {/* Tab Buttons */}
        <div className="flex items-center rounded-lg border border-[#E8E2D9] bg-white p-1 shadow-sm">
          <button
            type="button"
            onClick={() => setActiveTab("inventory")}
            className={cn(
              "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-all",
              activeTab === "inventory"
                ? "bg-[#0F2A1D] text-[#FAF7F2] shadow-sm"
                : "text-gray-600 hover:text-[#0F2A1D]"
            )}
          >
            <Layers className="h-3.5 w-3.5" />
            <span>Stock Levels ({items.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("history")}
            className={cn(
              "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-all",
              activeTab === "history"
                ? "bg-[#0F2A1D] text-[#FAF7F2] shadow-sm"
                : "text-gray-600 hover:text-[#0F2A1D]"
            )}
          >
            <History className="h-3.5 w-3.5" />
            <span>Stock History</span>
          </button>
        </div>
      </div>

      {/* Low-Stock Alert Banner */}
      {lowStockCount > 0 && activeTab === "inventory" && (
        <div className="flex items-center justify-between rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs shadow-xs">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500 text-white">
              <AlertTriangle className="h-4 w-4" />
            </div>
            <div>
              <p className="font-bold text-amber-900">
                Low Stock Warning: {lowStockCount} formulation{lowStockCount > 1 ? "s" : ""} require replenishment
              </p>
              <p className="text-amber-800">
                Products nearing reorder thresholds risk switching to &ldquo;Sold Out&rdquo; status on the customer storefront.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setLowStockOnly(!lowStockOnly)}
            className="rounded-lg bg-amber-600 px-3 py-1.5 font-semibold text-white hover:bg-amber-700 transition-colors shrink-0"
          >
            {lowStockOnly ? "Show All Items" : "Filter Low Stock"}
          </button>
        </div>
      )}

      {/* Main Content Area */}
      {activeTab === "inventory" ? (
        <div className="space-y-4">
          {/* Search & Filter Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E8E2D9] bg-white p-4 shadow-sm">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by SKU, product name..."
                className="w-full rounded-lg border border-[#E8E2D9] bg-[#FAF7F2] py-1.5 pl-8 pr-3 text-xs text-[#0F2A1D] placeholder-gray-400 focus:border-[#C9A24B] focus:bg-white focus:outline-none"
              />
            </div>

            <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-gray-700">
              <input
                type="checkbox"
                checked={lowStockOnly}
                onChange={(e) => setLowStockOnly(e.target.checked)}
                className="h-3.5 w-3.5 rounded border-gray-300 text-[#0F2A1D] focus:ring-[#C9A24B]"
              />
              <span>Only Low Stock or Sold Out Items</span>
            </label>
          </div>

          {/* Inventory Table with Inline Stock Edit */}
          <div className="overflow-x-auto rounded-xl border border-[#E8E2D9] bg-white shadow-sm">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E8E2D9] bg-[#FAF7F2] text-gray-600">
                <tr>
                  <th className="py-3 px-4 font-semibold">Product</th>
                  <th className="py-3 px-4 font-semibold">SKU / Size</th>
                  <th className="py-3 px-4 font-semibold">Category</th>
                  <th className="py-3 px-4 font-semibold">Price</th>
                  <th className="py-3 px-4 font-semibold">Threshold</th>
                  <th className="py-3 px-4 font-semibold">Available Units (Inline Edit)</th>
                  <th className="py-3 px-4 font-semibold text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-xs text-gray-500">
                      <div className="inline-flex items-center gap-2">
                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-[#C9A24B] border-t-transparent" />
                        <span>Loading inventory...</span>
                      </div>
                    </td>
                  </tr>
                ) : items.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-xs text-gray-400">
                      No stock records found matching criteria.
                    </td>
                  </tr>
                ) : (
                  items.map((item) => {
                    const currentEditVal = editValues[item.id] ?? item.stock;
                    const isChanged = currentEditVal !== item.stock;

                    return (
                      <tr key={item.id} className="hover:bg-[#FAF7F2]/60 transition-colors">
                        {/* Product Name & Image */}
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <div className="relative h-10 w-10 flex-shrink-0 overflow-hidden rounded-md border border-[#E8E2D9] bg-white">
                              {item.image ? (
                                <img
                                  src={item.image}
                                  alt={item.productName}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <div className="flex h-full w-full items-center justify-center text-[9px] text-gray-400">
                                  No Pic
                                </div>
                              )}
                            </div>
                            <div className="space-y-0.5">
                              <p className="font-bold text-[#0F2A1D]">{item.productName}</p>
                              <Link
                                href={`/admin/products/${item.productId}`}
                                className="text-[10px] text-[#C9A24B] hover:underline"
                              >
                                Edit Product →
                              </Link>
                            </div>
                          </div>
                        </td>

                        {/* SKU & Size */}
                        <td className="py-3 px-4">
                          <p className="font-mono text-gray-700">{item.sku}</p>
                          <p className="text-[10px] text-gray-500">{item.size}</p>
                        </td>

                        {/* Category */}
                        <td className="py-3 px-4 text-gray-600 font-medium">
                          {item.categoryName}
                        </td>

                        {/* Price */}
                        <td className="py-3 px-4 font-bold text-[#0F2A1D]">
                          {formatPrice(item.price)}
                        </td>

                        {/* Threshold */}
                        <td className="py-3 px-4 text-gray-500 font-mono">
                          ≤ {item.lowStockThreshold}
                        </td>

                        {/* Inline Stock Edit */}
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <input
                              type="number"
                              min={0}
                              value={currentEditVal}
                              onChange={(e) =>
                                setEditValues({
                                  ...editValues,
                                  [item.id]: parseInt(e.target.value, 10) || 0,
                                })
                              }
                              className={cn(
                                "w-20 rounded-md border px-2.5 py-1 text-xs font-bold text-center focus:outline-none transition-colors",
                                isChanged
                                  ? "border-[#C9A24B] bg-[#C9A24B]/10 text-[#0F2A1D]"
                                  : "border-[#E8E2D9] bg-white text-[#0F2A1D]"
                              )}
                            />

                            {isChanged && (
                              <button
                                type="button"
                                disabled={savingId === item.id}
                                onClick={() => handleInlineSave(item.id)}
                                title="Save new stock"
                                className="inline-flex items-center gap-1 rounded-md bg-[#0F2A1D] px-2 py-1 text-xs font-semibold text-[#FAF7F2] hover:bg-[#0F2A1D]/90 disabled:opacity-50"
                              >
                                {savingId === item.id ? (
                                  <div className="h-3 w-3 animate-spin rounded-full border border-white border-t-transparent" />
                                ) : (
                                  <Check className="h-3 w-3 text-[#C9A24B]" />
                                )}
                                <span>Save</span>
                              </button>
                            )}
                          </div>
                        </td>

                        {/* Status Badge */}
                        <td className="py-3 px-4 text-right">
                          <span
                            className={cn(
                              "inline-block rounded px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider",
                              item.isSoldOut
                                ? "bg-rose-100 text-rose-800"
                                : item.isLow
                                ? "bg-amber-100 text-amber-800"
                                : "bg-emerald-100 text-emerald-800"
                            )}
                          >
                            {item.isSoldOut ? "Sold Out" : item.isLow ? "Low Stock" : "In Stock"}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Stock History Audit Log */
        <div className="rounded-xl border border-[#E8E2D9] bg-white p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#0F2A1D]">
              Recent Stock Movements & Adjustments
            </h2>
            <button
              onClick={fetchHistory}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#C9A24B] hover:text-[#0F2A1D]"
            >
              <RefreshCw className={cn("h-3 w-3", historyLoading && "animate-spin")} />
              <span>Refresh Log</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E8E2D9] bg-[#FAF7F2] text-gray-600">
                <tr>
                  <th className="py-2.5 px-3 font-semibold">Timestamp (IST)</th>
                  <th className="py-2.5 px-3 font-semibold">Product</th>
                  <th className="py-2.5 px-3 font-semibold">SKU / Size</th>
                  <th className="py-2.5 px-3 font-semibold text-center">Change</th>
                  <th className="py-2.5 px-3 font-semibold">Reason / Audit Trail</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {historyLoading ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-xs text-gray-400">
                      Loading audit trail...
                    </td>
                  </tr>
                ) : history.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-xs text-gray-400">
                      No stock movement history recorded yet.
                    </td>
                  </tr>
                ) : (
                  history.map((h) => (
                    <tr key={h.id} className="hover:bg-[#FAF7F2]/60">
                      <td className="py-2.5 px-3 text-gray-500 whitespace-nowrap">
                        {formatISTDateTime(h.createdAt)}
                      </td>
                      <td className="py-2.5 px-3 font-semibold text-[#0F2A1D]">
                        {h.productName}
                      </td>
                      <td className="py-2.5 px-3 text-gray-600 font-mono">
                        {h.sku} ({h.size})
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        <span
                          className={cn(
                            "inline-block rounded px-2 py-0.5 text-xs font-bold",
                            h.change > 0
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-rose-100 text-rose-800"
                          )}
                        >
                          {h.change > 0 ? `+${h.change}` : h.change}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-gray-700">
                        {h.reason}
                        {h.orderId && (
                          <Link
                            href={`/admin/orders/${h.orderId}`}
                            className="ml-2 text-[#C9A24B] hover:underline"
                          >
                            (View Order)
                          </Link>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

