"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Save,
  Upload,
  X,
  Star,
  Plus,
  ArrowUp,
  ArrowDown,
  Trash2,
} from "lucide-react";
import { formatPrice, cn } from "@/lib/utils";
import {
  DEFAULT_PRODUCT_DETAIL_SECTIONS,
  type ProductDetailSection,
} from "@/features/shop/product-detail/components/ProductAccordion";

interface ProductFormViewProps {
  productId?: string;
}

const STEP_PRESETS = [
  "01 Cleanse",
  "02 Treat",
  "03 Moisturise",
  "04 Protect",
  "Complete Ritual",
];

export function ProductFormView({ productId }: ProductFormViewProps) {
  const router = useRouter();
  const isEdit = Boolean(productId);

  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState<any[]>([]);
  const [allProducts, setAllProducts] = useState<any[]>([]);

  // Form Fields
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [stepLabel, setStepLabel] = useState("01 Cleanse");
  const [stepPresets, setStepPresets] = useState<string[]>(STEP_PRESETS);
  const [addingStep, setAddingStep] = useState(false);
  const [newStepInput, setNewStepInput] = useState("");
  const [size, setSize] = useState("100 ml");
  const [price, setPrice] = useState(549);
  const [mrp, setMrp] = useState(749);
  const [sku, setSku] = useState("");
  const [stock, setStock] = useState(100);
  const [lowStockThreshold, setLowStockThreshold] = useState(10);
  const [transparentPng, setTransparentPng] = useState("");
  const [ingredients, setIngredients] = useState("");
  const [howToUse, setHowToUse] = useState("");
  const [benefits, setBenefits] = useState("");
  const [detailSections, setDetailSections] = useState<ProductDetailSection[]>(
    DEFAULT_PRODUCT_DETAIL_SECTIONS
  );
  const [tags, setTags] = useState<string[]>(["Best Seller"]);
  const [seoTitle, setSeoTitle] = useState("");
  const [seoDescription, setSeoDescription] = useState("");
  const [isActive, setIsActive] = useState(true);

  // Bundle state
  const [isBundle, setIsBundle] = useState(false);
  const [bundleChildIds, setBundleChildIds] = useState<string[]>([]);

  // Images state
  const [images, setImages] = useState<{ url: string; alt?: string; isPrimary?: boolean }[]>([]);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingPng, setUploadingPng] = useState(false);

  // Load product if editing
  useEffect(() => {
    if (productId) {
      fetch(`/api/admin/products/${productId}`)
        .then((res) => res.json())
        .then((data) => {
          if (data.product) {
            const p = data.product;
            setName(p.name || "");
            setSlug(p.slug || "");
            setDescription(p.description || "");
            setCategoryId(p.categoryId || "");
            const v0 = p.variants?.[0];
            const loadedStep = p.stepLabel || "";
            setStepLabel(loadedStep);
            if (loadedStep && !STEP_PRESETS.includes(loadedStep)) {
              setStepPresets((prev) => (prev.includes(loadedStep) ? prev : [...prev, loadedStep]));
            }
            setSize(p.size || v0?.size || "");
            setPrice(p.price > 0 ? p.price : (v0?.price ?? 0));
            setMrp(p.mrp > 0 ? p.mrp : (v0?.mrp ?? 0));
            setSku(p.sku || v0?.sku || "");
            setStock(p.stock > 0 ? p.stock : (v0?.stock ?? 0));
            setLowStockThreshold(p.lowStockThreshold || v0?.lowStockThreshold || 5);
            setTransparentPng(p.transparentPng || "");
            setIngredients(p.ingredients || "");
            setHowToUse(p.howToUse || "");
            setBenefits(p.benefits || "");
            setDetailSections(
              Array.isArray(p.detailSections) && p.detailSections.length > 0
                ? p.detailSections
                : DEFAULT_PRODUCT_DETAIL_SECTIONS
            );
            setTags(p.tags || []);
            setSeoTitle(p.seoTitle || "");
            setSeoDescription(p.seoDescription || "");
            setIsActive(p.isActive ?? true);
            setIsBundle(p.isBundle ?? false);

            if (p.bundleItems) {
              setBundleChildIds(p.bundleItems.map((b: any) => b.childId));
            }

            if (p.images) {
              setImages(
                p.images.map((img: any) => ({
                  url: img.url,
                  alt: img.alt || p.name,
                  isPrimary: img.isPrimary,
                }))
              );
            }
          }
          if (data.categories) setCategories(data.categories);
          if (data.allProducts) setAllProducts(data.allProducts);
        })
        .catch(console.error)
        .finally(() => setLoading(false));
    } else {
      // New product: load categories only (bundle product list is lazy-loaded when bundle picker is opened)
      fetch("/api/admin/categories")
        .then((res) => res.json())
        .then((data) => {
          if (data.categories) {
            setCategories(data.categories);
            if (data.categories[0]) setCategoryId(data.categories[0].id);
          }
        })
        .catch(console.error);
    }
  }, [productId]);

  // Lazy-load available products for the bundle picker only when opened
  useEffect(() => {
    if (!isBundle || allProducts.length > 0) return;
    fetch("/api/admin/products")
      .then((res) => res.json())
      .then((data) => {
        if (data.products) {
          setAllProducts(
            data.products
              .filter((p: any) => !p.isBundle && p.id !== productId)
              .map((p: any) => ({
                id: p.id,
                name: p.name,
                price: p.price,
                mrp: p.mrp,
              }))
          );
        }
      })
      .catch(console.error);
  }, [isBundle, allProducts.length, productId]);

  // Auto generate slug from name
  const handleAutoSlug = () => {
    if (!name) return;
    const generated = name
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-");
    setSlug(generated);
  };

  // Image Upload Handler
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, isPng = false) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (isPng) setUploadingPng(true);
    else setUploadingImage(true);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "products");

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });

      if (res.ok) {
        const data = await res.json();
        if (isPng) {
          setTransparentPng(data.url);
        } else {
          setImages((prev) => [
            ...prev,
            { url: data.url, alt: name || "Product image", isPrimary: prev.length === 0 },
          ]);
        }
      } else {
        const errData = await res.json().catch(() => ({}));
        alert(errData.error || "Image upload failed.");
      }
    } catch (err) {
      alert("Error uploading image.");
    } finally {
      if (isPng) setUploadingPng(false);
      else setUploadingImage(false);
    }
  };

  // Add / Remove Routine Step Presets
  const handleAddStepPreset = () => {
    const trimmed = newStepInput.trim();
    if (!trimmed) return;
    if (!stepPresets.includes(trimmed)) {
      setStepPresets((prev) => [...prev, trimmed]);
    }
    setStepLabel(trimmed);
    setNewStepInput("");
    setAddingStep(false);
  };

  const handleRemoveStepPreset = (st: string) => {
    setStepPresets((prev) => prev.filter((item) => item !== st));
    if (stepLabel === st) {
      setStepLabel("");
    }
  };

  // Move image order
  const handleMoveImage = (index: number, direction: "up" | "down") => {
    const newIdx = direction === "up" ? index - 1 : index + 1;
    if (newIdx < 0 || newIdx >= images.length) return;
    const updated = [...images];
    const temp = updated[index];
    updated[index] = updated[newIdx];
    updated[newIdx] = temp;
    setImages(updated);
  };

  // Set primary image
  const handleSetPrimary = (index: number) => {
    setImages((prev) =>
      prev.map((img, i) => ({
        ...img,
        isPrimary: i === index,
      }))
    );
  };

  // Tag toggle
  const handleTagToggle = (tag: string) => {
    if (tags.includes(tag)) {
      setTags(tags.filter((t) => t !== tag));
    } else {
      setTags([...tags, tag]);
    }
  };

  // Bundle Child Toggle
  const handleToggleBundleChild = (childId: string) => {
    if (bundleChildIds.includes(childId)) {
      setBundleChildIds(bundleChildIds.filter((id) => id !== childId));
    } else {
      setBundleChildIds([...bundleChildIds, childId]);
    }
  };

  // Calculate bundle items sum
  const selectedBundleProducts = allProducts.filter((p) => bundleChildIds.includes(p.id));
  const bundleSumMrp = selectedBundleProducts.reduce((sum, p) => sum + (p.mrp || p.price), 0);
  const bundleSavings = bundleSumMrp > price ? bundleSumMrp - price : 0;
  const bundleSavingsPct = bundleSumMrp > 0 ? Math.round((bundleSavings / bundleSumMrp) * 100) : 0;

  // Submit Handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !slug.trim() || !categoryId) {
      alert("Product name, slug, and category are required.");
      return;
    }

    setSaving(true);
    const payload = {
      name,
      slug,
      description,
      categoryId,
      stepLabel,
      size,
      price: Number(price),
      mrp: Number(mrp),
      sku,
      stock: Number(stock),
      lowStockThreshold: Number(lowStockThreshold),
      transparentPng,
      ingredients,
      howToUse,
      benefits,
      detailSections,
      tags,
      seoTitle,
      seoDescription,
      isBundle,
      isActive,
      images,
      bundleChildIds: isBundle ? bundleChildIds : [],
    };

    try {
      const url = isEdit ? `/api/admin/products/${productId}` : "/api/admin/products";
      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (res.ok) {
        alert(isEdit ? "Product updated successfully!" : "Product created successfully!");
        if (!isEdit && data.product?.id) {
          router.push(`/admin/products/${data.product.id}`);
        } else {
          router.refresh();
        }
      } else {
        alert(data.error || "Failed to save product.");
      }
    } catch (err) {
      alert("Error saving product.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#C9A24B] border-t-transparent" />
      </div>
    );
  }

  const discountPct =
    mrp > price && mrp > 0 ? Math.round(((mrp - price) / mrp) * 100) : 0;

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-6xl mx-auto space-y-6 pb-10"
      style={{ fontFamily: "var(--font-inter), sans-serif" }}
    >
      {/* Top Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-[#E5E7EB] pb-4">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/products"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-[#374151] hover:bg-gray-50 transition-colors"
            aria-label="Back to products"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1
              className="text-xl sm:text-2xl font-semibold tracking-tight text-[#111111]"
              style={{ fontFamily: "var(--font-inter), sans-serif" }}
            >
              {isEdit ? "Edit Product" : "New Product"}
            </h1>
            <p className="text-xs text-[#6B7280] mt-0.5">
              {isEdit ? name || "Update product details" : "Add a new product to your catalog"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/admin/products"
            className="h-9 px-4 inline-flex items-center justify-center rounded-lg border border-[#D1D5DB] bg-white text-xs font-medium text-[#374151] hover:bg-gray-50 transition-colors"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={saving}
            className="h-9 px-4 inline-flex items-center gap-1.5 rounded-lg bg-[#111111] text-xs font-medium text-white hover:bg-black transition-colors disabled:opacity-50"
          >
            <Save className="h-3.5 w-3.5" />
            <span>{saving ? "Saving..." : isEdit ? "Save Changes" : "Create Product"}</span>
          </button>
        </div>
      </div>

      {/* Main Single-Column Stack */}
      <div className="space-y-5">
        {/* Card 1: Product Details */}
          <div className="rounded-xl border border-[#E5E7EB] bg-white p-5 sm:p-6 space-y-5">
            <h2
              className="text-sm font-semibold text-[#111111] border-b border-[#F3F4F6] pb-3"
              style={{ fontFamily: "var(--font-inter), sans-serif" }}
            >
              Product Details
            </h2>

            <div>
              <label className="block text-xs font-bold text-[#111111] mb-1.5">
                Product Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Rice Ferment Ceramide Cloud Moisturizer"
                className="w-full h-10 rounded-lg border border-[#D1D5DB] bg-white px-3.5 text-sm text-[#111111] placeholder:text-[#9CA3AF] focus:border-[#111111] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-[#111111]">URL Slug *</label>
                  <button
                    type="button"
                    onClick={handleAutoSlug}
                    className="text-[11px] font-medium text-[#2E6F40] hover:underline"
                  >
                    Auto-generate
                  </button>
                </div>
                <input
                  type="text"
                  required
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="rice-ferment-ceramide-cloud-moisturizer"
                  className="w-full h-10 rounded-lg border border-[#D1D5DB] bg-white px-3.5 text-xs font-mono text-[#111111] placeholder:text-[#9CA3AF] focus:border-[#111111] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#111111] mb-1.5">
                  Category *
                </label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full h-10 rounded-lg border border-[#D1D5DB] bg-white px-3.5 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Routine Step */}
            <div>
              <label className="block text-xs font-bold text-[#111111] mb-1.5">
                Routine Step
              </label>
              <div className="flex flex-wrap items-center gap-1.5 mb-2">
                {stepPresets.map((st) => (
                  <div
                    key={st}
                    className={cn(
                      "inline-flex items-center gap-1 rounded-md border pl-2.5 pr-1.5 py-1 text-xs font-medium transition-colors",
                      stepLabel === st
                        ? "border-[#111111] bg-[#111111] text-white"
                        : "border-[#E5E7EB] bg-[#F9FAFB] text-[#4B5563] hover:border-[#9CA3AF]"
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => setStepLabel(st)}
                      className="text-left"
                    >
                      {st}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemoveStepPreset(st)}
                      title={`Remove ${st}`}
                      aria-label={`Remove ${st}`}
                      className={cn(
                        "rounded p-0.5 transition-colors",
                        stepLabel === st
                          ? "text-white/75 hover:bg-white/20 hover:text-white"
                          : "text-[#9CA3AF] hover:bg-gray-200 hover:text-[#111111]"
                      )}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}

                {!addingStep ? (
                  <button
                    type="button"
                    onClick={() => setAddingStep(true)}
                    className="inline-flex items-center gap-1 rounded-md border border-dashed border-[#D1D5DB] bg-white px-2.5 py-1 text-xs font-medium text-[#111111] hover:border-[#111111] hover:bg-[#F9FAFB] transition-colors"
                  >
                    <Plus className="h-3 w-3" />
                    Add New
                  </button>
                ) : (
                  <div className="inline-flex items-center gap-1.5">
                    <input
                      type="text"
                      value={newStepInput}
                      onChange={(e) => setNewStepInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddStepPreset();
                        } else if (e.key === "Escape") {
                          setAddingStep(false);
                          setNewStepInput("");
                        }
                      }}
                      placeholder="e.g. 05 Night Repair"
                      autoFocus
                      className="h-7 w-40 rounded-md border border-[#D1D5DB] bg-white px-2 text-xs text-[#111111] placeholder:text-[#9CA3AF] focus:border-[#111111] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleAddStepPreset}
                      className="h-7 rounded-md bg-[#111111] px-2.5 text-xs font-medium text-white hover:bg-[#333333] transition-colors"
                    >
                      Add
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAddingStep(false);
                        setNewStepInput("");
                      }}
                      aria-label="Cancel adding routine step"
                      className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[#D1D5DB] bg-white text-[#6B7280] hover:text-[#111111]"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>
              <input
                type="text"
                value={stepLabel}
                onChange={(e) => setStepLabel(e.target.value)}
                placeholder="e.g. 03 Moisturise"
                className="w-full h-10 rounded-lg border border-[#D1D5DB] bg-white px-3.5 text-sm text-[#111111] placeholder:text-[#9CA3AF] focus:border-[#111111] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#111111] mb-1.5">
                Description
              </label>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the product..."
                className="w-full rounded-lg border border-[#D1D5DB] bg-white p-3.5 text-sm text-[#111111] placeholder:text-[#9CA3AF] focus:border-[#111111] focus:outline-none leading-relaxed"
              />
            </div>
          </div>

          {/* Card 2: Pricing & Inventory */}
          <div className="rounded-xl border border-[#E5E7EB] bg-white p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-[#F3F4F6] pb-3">
              <h2
                className="text-sm font-semibold text-[#111111]"
                style={{ fontFamily: "var(--font-inter), sans-serif" }}
              >
                Pricing &amp; Inventory
              </h2>
              {discountPct > 0 && (
                <span className="rounded-full bg-[#EDF6F0] text-[#246A3E] px-2.5 py-0.5 text-[11px] font-semibold">
                  {discountPct}% off MRP
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-bold text-[#111111] mb-1.5">
                  Selling Price (₹) *
                </label>
                <input
                  type="number"
                  required
                  min={0}
                  value={price}
                  onChange={(e) => setPrice(Number(e.target.value))}
                  className="w-full h-10 rounded-lg border border-[#D1D5DB] bg-white px-3.5 text-sm font-semibold text-[#111111] tabular-nums focus:border-[#111111] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#111111] mb-1.5">
                  MRP (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  value={mrp}
                  onChange={(e) => setMrp(Number(e.target.value))}
                  className="w-full h-10 rounded-lg border border-[#D1D5DB] bg-white px-3.5 text-sm text-[#111111] tabular-nums focus:border-[#111111] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#111111] mb-1.5">
                  Size / Volume
                </label>
                <input
                  type="text"
                  value={size}
                  onChange={(e) => setSize(e.target.value)}
                  placeholder="e.g. 50 g / 100 ml"
                  className="w-full h-10 rounded-lg border border-[#D1D5DB] bg-white px-3.5 text-sm text-[#111111] placeholder:text-[#9CA3AF] focus:border-[#111111] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#111111] mb-1.5">
                  SKU
                </label>
                <input
                  type="text"
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  placeholder="OZ-MST-50G"
                  className="w-full h-10 rounded-lg border border-[#D1D5DB] bg-white px-3.5 text-xs font-mono text-[#111111] placeholder:text-[#9CA3AF] focus:border-[#111111] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#111111] mb-1.5">
                  Stock Quantity *
                </label>
                <input
                  type="number"
                  min={0}
                  value={stock}
                  onChange={(e) => setStock(Number(e.target.value))}
                  className="w-full h-10 rounded-lg border border-[#D1D5DB] bg-white px-3.5 text-sm font-semibold text-[#111111] tabular-nums focus:border-[#111111] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#111111] mb-1.5">
                  Low-Stock Alert
                </label>
                <input
                  type="number"
                  min={0}
                  value={lowStockThreshold}
                  onChange={(e) => setLowStockThreshold(Number(e.target.value))}
                  className="w-full h-10 rounded-lg border border-[#D1D5DB] bg-white px-3.5 text-sm text-[#111111] tabular-nums focus:border-[#111111] focus:outline-none"
                />
              </div>
            </div>
          </div>

        {/* Card 3: Product Images (Full Width Below Pricing) */}
        <div className="rounded-xl border border-[#E5E7EB] bg-white p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#F3F4F6] pb-3">
            <div>
              <h2
                className="text-sm font-semibold text-[#111111]"
                style={{ fontFamily: "var(--font-inter), sans-serif" }}
              >
                Product Images ({images.length})
              </h2>
              <p className="text-[11px] text-[#6B7280] mt-0.5">
                Upload gallery images. Click × to remove an image.
              </p>
            </div>
          </div>

          {/* Gallery Grid + Upload Tile */}
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-4">
            {images.map((img, idx) => (
              <div
                key={idx}
                className="group relative aspect-square rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] overflow-hidden"
              >
                <img
                  src={img.url}
                  alt={img.alt || name || "Product image"}
                  className="h-full w-full object-cover"
                />

                {/* Remove X Button */}
                <button
                  type="button"
                  onClick={() => setImages(images.filter((_, i) => i !== idx))}
                  aria-label="Remove image"
                  title="Remove image"
                  className="absolute top-2 right-2 h-6 w-6 rounded-full bg-white/95 text-[#111111] shadow-sm border border-[#E5E7EB] flex items-center justify-center hover:bg-rose-600 hover:text-white hover:border-rose-600 transition-colors"
                >
                  <X className="h-3.5 w-3.5" />
                </button>

                {/* Primary Badge / Set Primary */}
                {img.isPrimary ? (
                  <span className="absolute bottom-2 left-2 rounded-md bg-[#111111]/85 text-white px-2 py-0.5 text-[10px] font-medium">
                    Primary
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleSetPrimary(idx)}
                    className="absolute bottom-2 left-2 opacity-0 group-hover:opacity-100 rounded-md bg-white/95 text-[#111111] border border-[#E5E7EB] px-2 py-0.5 text-[10px] font-medium hover:bg-[#111111] hover:text-white transition-all flex items-center gap-1"
                  >
                    <Star className="h-2.5 w-2.5" />
                    <span>Set primary</span>
                  </button>
                )}
              </div>
            ))}

            {/* Upload Tile */}
            <label className="aspect-square cursor-pointer rounded-xl border border-dashed border-[#D1D5DB] bg-[#F9FAFB] hover:border-[#111111] hover:bg-gray-50 transition-colors flex flex-col items-center justify-center gap-2 p-4 text-center">
              <div className="h-9 w-9 rounded-full bg-white border border-[#E5E7EB] flex items-center justify-center text-[#374151]">
                <Upload className="h-4 w-4" />
              </div>
              <span className="text-xs font-medium text-[#111111]">
                {uploadingImage ? "Uploading..." : "Upload Image"}
              </span>
              <span className="text-[10px] text-[#6B7280]">PNG, JPG, WebP</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleFileUpload(e, false)}
              />
            </label>
          </div>
        </div>

        {/* Card 4: Product Detail Accordion Sections */}
        <div className="rounded-xl border border-[#E5E7EB] bg-white p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#F3F4F6] pb-3">
            <div>
              <h2
                className="text-sm font-semibold text-[#111111]"
                style={{ fontFamily: "var(--font-inter), sans-serif" }}
              >
                Product Details &amp; Accordion ({detailSections.length})
              </h2>
              <p className="text-[11px] text-[#6B7280] mt-0.5">
                Edit detailed sections shown on the product page (e.g. Key Actives, How to Use, Clean Standards, Delivery &amp; Returns).
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                setDetailSections((prev) => [
                  ...prev,
                  { id: `sec-${Date.now()}`, title: "", content: "" },
                ])
              }
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#111111] px-3.5 text-xs font-semibold text-white hover:bg-[#333333] transition-colors shrink-0"
            >
              <Plus className="h-3.5 w-3.5" />
              Add New
            </button>
          </div>

          <div className="space-y-3">
            {detailSections.map((sec, idx) => (
              <div
                key={sec.id || idx}
                className="rounded-xl border border-[#E5E7EB] bg-[#F9FAFB]/60 p-4 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#111111]">
                    Section #{idx + 1}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        if (idx === 0) return;
                        setDetailSections((prev) => {
                          const next = [...prev];
                          [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                          return next;
                        });
                      }}
                      disabled={idx === 0}
                      title="Move up"
                      className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[#D1D5DB] bg-white text-[#374151] hover:bg-gray-50 disabled:opacity-30"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (idx === detailSections.length - 1) return;
                        setDetailSections((prev) => {
                          const next = [...prev];
                          [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
                          return next;
                        });
                      }}
                      disabled={idx === detailSections.length - 1}
                      title="Move down"
                      className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[#D1D5DB] bg-white text-[#374151] hover:bg-gray-50 disabled:opacity-30"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDetailSections((prev) => prev.filter((_, i) => i !== idx))
                      }
                      title="Remove section"
                      aria-label="Remove section"
                      className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-rose-200 bg-white text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#111111] mb-1.5">
                    Heading Title
                  </label>
                  <input
                    type="text"
                    value={sec.title}
                    onChange={(e) => {
                      const val = e.target.value;
                      setDetailSections((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, title: val } : item))
                      );
                    }}
                    placeholder="e.g. Key Actives & Botanical Formula"
                    className="w-full h-10 rounded-lg border border-[#D1D5DB] bg-white px-3.5 text-sm text-[#111111] placeholder:text-[#9CA3AF] focus:border-[#111111] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#111111] mb-1.5">
                    Detailed Content
                  </label>
                  <textarea
                    rows={3}
                    value={sec.content}
                    onChange={(e) => {
                      const val = e.target.value;
                      setDetailSections((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, content: val } : item))
                      );
                    }}
                    placeholder="Enter detailed information..."
                    className="w-full rounded-lg border border-[#D1D5DB] bg-white p-3 text-sm text-[#111111] placeholder:text-[#9CA3AF] focus:border-[#111111] focus:outline-none leading-relaxed"
                  />
                </div>
              </div>
            ))}

            {detailSections.length === 0 && (
              <p className="text-xs text-[#6B7280] py-2">
                No detail sections added. Click &ldquo;Add New&rdquo; to add a section.
              </p>
            )}
          </div>
        </div>
      </div>
    </form>
  );
}

