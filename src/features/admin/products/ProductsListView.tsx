"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Plus,
  Search,
  Trash2,
  Edit,
  ExternalLink,
  Tag,
  Gift,
  Layers,
  Check,
} from "lucide-react";
import { formatPrice, cn } from "@/lib/utils";
import { ConfirmDialog } from "@/features/admin/shared";

export function ProductsListView() {
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await fetch(
        `/api/admin/products?q=${encodeURIComponent(search)}&category=${categoryFilter}&status=${statusFilter}`
      );
      if (res.ok) {
        const json = await res.json();
        setProducts(json.products || []);
        setCategories(json.categories || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [search, categoryFilter, statusFilter]);

  const handleToggleActive = async (productId: string, currentActive: boolean) => {
    try {
      const res = await fetch("/api/admin/products", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "TOGGLE_ACTIVE",
          productId,
          isActive: !currentActive,
        }),
      });
      if (res.ok) {
        setProducts((prev) =>
          prev.map((p) =>
            p.id === productId ? { ...p, isActive: !currentActive } : p
          )
        );
      }
    } catch (e) {
      alert("Error toggling active status.");
    }
  };

  const handleSoftDelete = async () => {
    if (!deleteId) return;
    setIsDeleting(true);
    try {
      const res = await fetch("/api/admin/products", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "SOFT_DELETE",
          productId: deleteId,
        }),
      });
      if (res.ok) {
        setProducts((prev) => prev.filter((p) => p.id !== deleteId));
        setDeleteId(null);
      }
    } catch (e) {
      alert("Error deleting product.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold tracking-tight text-[#0F2A1D]">
            Product Catalog
          </h1>
          <p className="text-xs text-gray-500">
            Formulations, gift sets, pricing & inventory status.
          </p>
        </div>

        <Link
          href="/admin/products/new"
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F2A1D] px-4 py-2 text-xs font-semibold text-[#FAF7F2] hover:bg-[#0F2A1D]/90 shadow-sm"
        >
          <Plus className="h-4 w-4 text-[#C9A24B]" />
          <span>Add New Product</span>
        </Link>
      </div>

      {/* Filter Ribbon */}
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#E8E2D9] bg-white p-4 shadow-sm">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, SKU, slug..."
            className="w-full rounded-lg border border-[#E8E2D9] bg-[#FAF7F2] py-1.5 pl-8 pr-3 text-xs text-[#0F2A1D] placeholder-gray-400 focus:border-[#C9A24B] focus:bg-white focus:outline-none"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="rounded-lg border border-[#E8E2D9] bg-[#FAF7F2] px-3 py-1.5 text-xs font-medium text-[#0F2A1D] focus:border-[#C9A24B] focus:outline-none"
        >
          <option value="ALL">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-[#E8E2D9] bg-[#FAF7F2] px-3 py-1.5 text-xs font-medium text-[#0F2A1D] focus:border-[#C9A24B] focus:outline-none"
        >
          <option value="ALL">All Status</option>
          <option value="ACTIVE">Active (Live)</option>
          <option value="DRAFT">Draft (Hidden)</option>
        </select>
      </div>

      {/* Products Table */}
      <div className="overflow-x-auto rounded-xl border border-[#E8E2D9] bg-white shadow-sm">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#E8E2D9] bg-[#FAF7F2] text-gray-600">
            <tr>
              <th className="py-3 px-4 font-semibold">Product</th>
              <th className="py-3 px-4 font-semibold">Category / Step</th>
              <th className="py-3 px-4 font-semibold">SKU / Size</th>
              <th className="py-3 px-4 font-semibold">Price / MRP</th>
              <th className="py-3 px-4 font-semibold">Stock Level</th>
              <th className="py-3 px-4 font-semibold text-center">Status</th>
              <th className="py-3 px-4 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr>
                <td colSpan={7} className="py-12 text-center text-xs text-gray-500">
                  <div className="inline-flex items-center gap-2">
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-[#C9A24B] border-t-transparent" />
                    <span>Loading products...</span>
                  </div>
                </td>
              </tr>
            ) : products.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-12 text-center text-xs text-gray-400">
                  No products found.
                </td>
              </tr>
            ) : (
              products.map((p) => {
                const primaryImg =
                  p.images?.find((img: any) => img.isPrimary)?.url ||
                  p.images?.[0]?.url ||
                  p.transparentPng;

                const isLowStock = p.stock <= p.lowStockThreshold && p.stock > 0;
                const isSoldOut = p.stock <= 0;

                return (
                  <tr key={p.id} className="hover:bg-[#FAF7F2]/60 transition-colors">
                    {/* Product Name & Image */}
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="relative h-12 w-12 flex-shrink-0 overflow-hidden rounded-lg border border-[#E8E2D9] bg-white">
                          {primaryImg ? (
                            <img
                              src={primaryImg}
                              alt={p.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-[10px] text-gray-400">
                              No Pic
                            </div>
                          )}
                        </div>
                        <div className="space-y-0.5 max-w-xs">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-bold text-[#0F2A1D]">{p.name}</span>
                            {p.isBundle && (
                              <span className="inline-flex items-center gap-0.5 rounded bg-purple-50 px-1.5 py-0.2 text-[9px] font-bold text-purple-700 border border-purple-200">
                                <Gift className="h-2.5 w-2.5" /> Gift Set
                              </span>
                            )}
                          </div>
                          <p className="text-[10px] text-gray-400 font-mono">
                            /{p.slug}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Category & Step */}
                    <td className="py-3 px-4">
                      <p className="font-semibold text-[#0F2A1D]">{p.category?.name || "-"}</p>
                      <p className="text-[10px] text-gray-500">{p.stepLabel || "-"}</p>
                    </td>

                    {/* SKU & Size */}
                    <td className="py-3 px-4">
                      <p className="font-mono text-gray-700">{p.sku || "-"}</p>
                      <p className="text-[10px] text-gray-500">{p.size || "-"}</p>
                    </td>

                    {/* Price & MRP */}
                    <td className="py-3 px-4">
                      <p className="font-bold text-[#0F2A1D]">{formatPrice(p.price)}</p>
                      {p.mrp > p.price && (
                        <p className="text-[10px] text-gray-400 line-through">
                          {formatPrice(p.mrp)}
                        </p>
                      )}
                    </td>

                    {/* Stock Level */}
                    <td className="py-3 px-4">
                      <div className="space-y-0.5">
                        <span
                          className={cn(
                            "inline-block rounded px-2 py-0.5 text-[10px] font-bold",
                            isSoldOut
                              ? "bg-rose-100 text-rose-800"
                              : isLowStock
                              ? "bg-amber-100 text-amber-800"
                              : "bg-emerald-100 text-emerald-800"
                          )}
                        >
                          {isSoldOut ? "Sold Out (0)" : `${p.stock} in stock`}
                        </span>
                        {isLowStock && (
                          <p className="text-[9px] text-amber-700 font-medium">
                            Low (≤{p.lowStockThreshold})
                          </p>
                        )}
                      </div>
                    </td>

                    {/* Active/Draft Switch */}
                    <td className="py-3 px-4 text-center">
                      <button
                        type="button"
                        onClick={() => handleToggleActive(p.id, p.isActive)}
                        className={cn(
                          "relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none",
                          p.isActive ? "bg-[#0F2A1D]" : "bg-gray-300"
                        )}
                      >
                        <span
                          className={cn(
                            "pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out",
                            p.isActive ? "translate-x-4" : "translate-x-0"
                          )}
                        />
                      </button>
                      <p className="text-[9px] font-medium text-gray-500 mt-0.5">
                        {p.isActive ? "Active" : "Draft"}
                      </p>
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Link
                          href={`/admin/products/${p.id}`}
                          title="Edit Product"
                          className="rounded p-1 text-gray-600 hover:bg-[#FAF7F2] hover:text-[#C9A24B]"
                        >
                          <Edit className="h-3.5 w-3.5" />
                        </Link>

                        <button
                          type="button"
                          title="Delete"
                          onClick={() => setDeleteId(p.id)}
                          className="rounded p-1 text-gray-400 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>

                        <Link
                          href={`/products/${p.slug}`}
                          target="_blank"
                          title="View on Storefront"
                          className="rounded p-1 text-gray-400 hover:text-[#0F2A1D]"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Delete Confirmation Modal */}
      <ConfirmDialog
        isOpen={Boolean(deleteId)}
        title="Move Product to Trash"
        description="Are you sure you want to remove this product? It will be archived and hidden immediately from the storefront."
        confirmLabel="Move to Trash"
        variant="danger"
        isLoading={isDeleting}
        onConfirm={handleSoftDelete}
        onClose={() => setDeleteId(null)}
      />
    </div>
  );
}

