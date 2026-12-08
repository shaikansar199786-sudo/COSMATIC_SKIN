"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  FolderTree,
  Plus,
  Edit,
  Trash2,
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
  Upload,
  ExternalLink,
  Sparkles,
  Save,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

export function CategoriesView() {
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Edit / Create modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<any | null>(null);

  const [formName, setFormName] = useState("");
  const [formSlug, setFormSlug] = useState("");
  const [formImage, setFormImage] = useState("");
  const [formLink, setFormLink] = useState("");
  const [formBadge, setFormBadge] = useState("");
  const [formVisible, setFormVisible] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/categories");
      if (res.ok) {
        const json = await res.json();
        setCategories(json.categories || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const openCreateModal = () => {
    setEditingCategory(null);
    setFormName("");
    setFormSlug("");
    setFormImage("/images/categories/category-cleanse.png");
    setFormLink("/products");
    setFormBadge("");
    setFormVisible(true);
    setModalOpen(true);
  };

  const openEditModal = (cat: any) => {
    setEditingCategory(cat);
    setFormName(cat.name || "");
    setFormSlug(cat.slug || "");
    setFormImage(cat.image || "");
    setFormLink(cat.link || "");
    setFormBadge(cat.badge || "");
    setFormVisible(cat.isVisible ?? true);
    setModalOpen(true);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "banners");

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });

      if (res.ok) {
        const data = await res.json();
        setFormImage(data.url);
      } else {
        const err = await res.json().catch(() => ({}));
        alert(err.error || "Image upload failed.");
      }
    } catch (err) {
      alert("Error uploading image.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formSlug.trim()) {
      alert("Category name and slug are required.");
      return;
    }

    setSaving(true);
    const payload = {
      name: formName.trim().toUpperCase(),
      slug: formSlug.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "-"),
      image: formImage.trim() || null,
      link: formLink.trim() || null,
      badge: formBadge.trim() || null,
      isVisible: formVisible,
      order: editingCategory ? editingCategory.order : categories.length + 1,
    };

    try {
      const url = editingCategory
        ? `/api/admin/categories/${editingCategory.id}`
        : "/api/admin/categories";
      const method = editingCategory ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setModalOpen(false);
        fetchCategories();
      } else {
        const err = await res.json();
        alert(err.error || "Failed to save category.");
      }
    } catch (err) {
      alert("Error saving category.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleVisibility = async (cat: any) => {
    try {
      const res = await fetch("/api/admin/categories", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "TOGGLE_VISIBILITY",
          categoryId: cat.id,
          isVisible: !cat.isVisible,
        }),
      });
      if (res.ok) {
        setCategories((prev) =>
          prev.map((c) => (c.id === cat.id ? { ...c, isVisible: !cat.isVisible } : c))
        );
      }
    } catch (e) {
      alert("Error toggling visibility.");
    }
  };

  const handleMoveOrder = async (index: number, direction: "up" | "down") => {
    const targetIdx = direction === "up" ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= categories.length) return;

    const reordered = [...categories];
    const temp = reordered[index];
    reordered[index] = reordered[targetIdx];
    reordered[targetIdx] = temp;

    setCategories(reordered);

    try {
      await fetch("/api/admin/categories", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "REORDER",
          orderedIds: reordered.map((c) => c.id),
        }),
      });
    } catch (e) {
      alert("Error updating order.");
    }
  };

  const handleDeleteCategory = async (cat: any) => {
    if (
      !confirm(
        `Delete category "${cat.name}"? This cannot be undone.`
      )
    ) {
      return;
    }

    try {
      const res = await fetch(`/api/admin/categories/${cat.id}`, {
        method: "DELETE",
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok) {
        setCategories((prev) => prev.filter((c) => c.id !== cat.id));
      } else {
        alert(json.error || "Failed to delete category.");
      }
    } catch (e) {
      alert("Error deleting category.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold tracking-tight text-[#0F2A1D]">
            Shop by Category Cards
          </h1>
          <p className="text-xs text-gray-500">
            Control the 5 Sephora-style homepage circular category cards, order, badges & links.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F2A1D] px-4 py-2 text-xs font-semibold text-[#FAF7F2] hover:bg-[#0F2A1D]/90 shadow-sm"
        >
          <Plus className="h-4 w-4 text-[#C9A24B]" />
          <span>Add Category Card</span>
        </button>
      </div>

      {/* Categories Table */}
      <div className="rounded-xl border border-[#E8E2D9] bg-white shadow-sm overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#E8E2D9] px-5 py-3.5">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#C9A24B]" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#0F2A1D]">
              Categories ({categories.length})
            </h2>
          </div>
          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#C9A24B] hover:text-[#0F2A1D]"
          >
            <span>View on Storefront</span>
            <ExternalLink className="h-3 w-3" />
          </Link>
        </div>

        {loading ? (
          <div className="flex h-48 items-center justify-center">
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-[#C9A24B] border-t-transparent" />
          </div>
        ) : categories.length === 0 ? (
          <div className="p-8 text-center text-xs text-gray-500">
            No categories found. Click &ldquo;Add Category Card&rdquo; to create one.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E8E2D9] bg-[#FAF7F2] text-gray-600">
                <tr>
                  <th className="py-3 px-4 font-semibold">Order</th>
                  <th className="py-3 px-4 font-semibold">Category</th>
                  <th className="py-3 px-4 font-semibold">Link / Slug</th>
                  <th className="py-3 px-4 font-semibold text-center">Products</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {categories.map((cat, idx) => (
                  <tr
                    key={cat.id}
                    className={cn(
                      "hover:bg-[#FAF7F2]/60 transition-colors",
                      !cat.isVisible && "opacity-65"
                    )}
                  >
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => handleMoveOrder(idx, "up")}
                          className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg border border-[#E8E2D9] bg-white text-gray-600 hover:text-[#0F2A1D] disabled:opacity-30"
                          title="Move Up"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === categories.length - 1}
                          onClick={() => handleMoveOrder(idx, "down")}
                          className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg border border-[#E8E2D9] bg-white text-gray-600 hover:text-[#0F2A1D] disabled:opacity-30"
                          title="Move Down"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="h-11 w-11 shrink-0 rounded-lg border border-[#E8E2D9] bg-[#FAF7F2] p-1 flex items-center justify-center overflow-hidden">
                          {cat.image ? (
                            <img
                              src={cat.image}
                              alt={cat.name}
                              className="h-full w-full object-contain"
                            />
                          ) : (
                            <span className="text-[10px] text-gray-400">None</span>
                          )}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-bold text-[#0F2A1D]">{cat.name}</p>
                            {cat.badge && (
                              <span className="rounded bg-[#C9A24B] px-1.5 py-0.5 text-[9px] font-bold uppercase text-white">
                                {cat.badge}
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-gray-400">/{cat.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-gray-600">
                      <span className="font-mono text-[11px]">{cat.link || "/products"}</span>
                    </td>
                    <td className="py-3 px-4 text-center font-semibold text-[#0F2A1D] tabular-nums">
                      {cat._count?.products || 0}
                    </td>
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => handleToggleVisibility(cat)}
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase transition-colors",
                          cat.isVisible
                            ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                            : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                        )}
                        title={cat.isVisible ? "Click to hide" : "Click to show"}
                      >
                        {cat.isVisible ? (
                          <>
                            <Eye className="h-3 w-3" /> Visible
                          </>
                        ) : (
                          <>
                            <EyeOff className="h-3 w-3" /> Hidden
                          </>
                        )}
                      </button>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(cat)}
                          className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-[#E8E2D9] bg-white px-2.5 text-xs font-semibold text-[#0F2A1D] hover:bg-[#FAF7F2]"
                          title="Edit Category"
                        >
                          <Edit className="h-3.5 w-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCategory(cat)}
                          className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                          title="Delete Category"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Edit / Create Category Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => !saving && setModalOpen(false)}
          />
          <div className="relative z-10 w-full max-w-md rounded-2xl border border-[#E8E2D9] bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#E8E2D9] pb-3">
              <h3 className="font-serif text-base font-bold text-[#0F2A1D]">
                {editingCategory ? `Edit: ${editingCategory.name}` : "Add Category Card"}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveCategory} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#0F2A1D] mb-1">
                  Category Name (Uppercase) *
                </label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => {
                    setFormName(e.target.value);
                    if (!editingCategory) {
                      setFormSlug(
                        e.target.value
                          .toLowerCase()
                          .replace(/[^a-z0-9\s-]/g, "")
                          .trim()
                          .replace(/\s+/g, "-")
                      );
                    }
                  }}
                  placeholder="e.g. BARRIER REPAIR"
                  className="w-full rounded-lg border border-[#E8E2D9] px-3 py-1.5 text-xs text-[#0F2A1D] uppercase focus:border-[#C9A24B] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#0F2A1D] mb-1">
                    Slug *
                  </label>
                  <input
                    type="text"
                    required
                    value={formSlug}
                    onChange={(e) => setFormSlug(e.target.value)}
                    placeholder="barrier-repair"
                    className="w-full rounded-lg border border-[#E8E2D9] px-3 py-1.5 text-xs font-mono text-[#0F2A1D] focus:border-[#C9A24B] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0F2A1D] mb-1">
                    Badge Tag (Optional)
                  </label>
                  <input
                    type="text"
                    value={formBadge}
                    onChange={(e) => setFormBadge(e.target.value)}
                    placeholder="e.g. BEST VALUE"
                    className="w-full rounded-lg border border-[#E8E2D9] px-3 py-1.5 text-xs text-[#0F2A1D] focus:border-[#C9A24B] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F2A1D] mb-1">
                  Destination Link
                </label>
                <input
                  type="text"
                  value={formLink}
                  onChange={(e) => setFormLink(e.target.value)}
                  placeholder="/products/rice-ferment-ceramide-cloud-moisturizer"
                  className="w-full rounded-lg border border-[#E8E2D9] px-3 py-1.5 text-xs text-[#0F2A1D] focus:border-[#C9A24B] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0F2A1D] mb-1.5">
                  Card Image (Transparent PNG Cutout)
                </label>

                {formImage && (
                  <div className="mb-2.5 relative inline-flex h-24 w-24 items-center justify-center rounded-xl border border-[#E8E2D9] bg-[#FAF7F2] p-2 overflow-hidden">
                    <img
                      src={formImage}
                      alt={formName || "Category image"}
                      className="h-full w-full object-contain"
                    />
                    <button
                      type="button"
                      onClick={() => setFormImage("")}
                      title="Remove image"
                      aria-label="Remove image"
                      className="absolute top-1 right-1 flex h-5 w-5 items-center justify-center rounded-full bg-white/95 text-[#0F2A1D] border border-[#E8E2D9] shadow-sm hover:bg-rose-600 hover:text-white hover:border-rose-600 transition-colors"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#E8E2D9] bg-[#FAF7F2] px-3 py-1.5 text-xs font-semibold text-[#0F2A1D] hover:border-[#C9A24B]">
                    <Upload className="h-3.5 w-3.5 text-[#C9A24B]" />
                    <span>{uploading ? "Uploading..." : formImage ? "Replace Image" : "Upload Image"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleFileUpload}
                    />
                  </label>

                  <input
                    type="text"
                    value={formImage}
                    onChange={(e) => setFormImage(e.target.value)}
                    placeholder="/images/categories/..."
                    className="flex-1 rounded-lg border border-[#E8E2D9] px-2.5 py-1.5 text-xs text-[#0F2A1D] focus:border-[#C9A24B] focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="text-xs text-gray-700 font-semibold">Display on Storefront</span>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formVisible}
                    onChange={(e) => setFormVisible(e.target.checked)}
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
                  <span>{saving ? "Saving..." : "Save Category"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

