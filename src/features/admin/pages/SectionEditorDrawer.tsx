"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Plus,
  Trash2,
  Copy,
  ArrowUp,
  ArrowDown,
  History,
  Save,
  Send,
  ChevronDown,
  ChevronRight,
  Calendar,
  Star,
  ExternalLink,
  Package,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ImageUploadField } from "./ImageUploadField";
import { formatISTDateTime } from "@/lib/admin/dateRange";

interface SectionVersionItem {
  id: string;
  data: any;
  createdBy: string | null;
  createdAt: string;
}

export interface CmsSectionRecord {
  id: string;
  key: string;
  type: string;
  title: string;
  description: string | null;
  isVisible: boolean;
  sortOrder: number;
  startsAt: string | null;
  endsAt: string | null;
  draftData: any;
  publishedData: any;
  updatedBy: string | null;
  updatedAt: string;
  versions?: SectionVersionItem[];
}

interface ProductOption {
  id: string;
  name: string;
  slug: string;
  price: number;
  image?: string;
}

interface SectionEditorDrawerProps {
  section: CmsSectionRecord | null;
  pageKey: string;
  pageTitle?: string;
  products: ProductOption[];
  onClose: () => void;
  onSaved: () => Promise<void>;
}

function TextInput({
  label,
  helper,
  value,
  onChange,
  maxLength,
  placeholder,
  multiline = false,
}: {
  label: string;
  helper?: string;
  value: string;
  onChange: (v: string) => void;
  maxLength?: number;
  placeholder?: string;
  multiline?: boolean;
}) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between gap-2">
        <label className="text-[11px] font-bold text-[#0F2A1D]">{label}</label>
        {maxLength && (
          <span className="text-[9px] text-slate-400 tabular-nums">
            {(value || "").length}/{maxLength}
          </span>
        )}
      </div>
      {helper && <p className="text-[10px] text-slate-500">{helper}</p>}
      {multiline ? (
        <textarea
          rows={3}
          maxLength={maxLength}
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full rounded-xl border border-slate-200 bg-white p-2.5 text-[11px] text-[#0F2A1D] focus:border-[#0F2A1D] focus:outline-none"
        />
      ) : (
        <input
          type="text"
          maxLength={maxLength}
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full min-h-[36px] rounded-xl border border-slate-200 bg-white px-3 text-[11px] text-[#0F2A1D] focus:border-[#0F2A1D] focus:outline-none"
        />
      )}
    </div>
  );
}

function CollapsibleItemCard({
  title,
  subtitle,
  thumbnail,
  badge,
  isOpen,
  onToggle,
  onMoveUp,
  onMoveDown,
  onDuplicate,
  onRemove,
  canRemove = true,
  children,
}: {
  title: string;
  subtitle?: string;
  thumbnail?: string;
  badge?: string;
  isOpen: boolean;
  onToggle: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onDuplicate: () => void;
  onRemove: () => void;
  canRemove?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-2xs">
      <div
        onClick={onToggle}
        className="flex cursor-pointer items-center justify-between gap-3 px-4 py-3 bg-[#FAF9F7] hover:bg-slate-100/70 transition-colors"
      >
        <div className="flex items-center gap-3 min-w-0">
          {isOpen ? (
            <ChevronDown className="h-4 w-4 shrink-0 text-slate-500" />
          ) : (
            <ChevronRight className="h-4 w-4 shrink-0 text-slate-500" />
          )}
          {thumbnail && (
            <img
              src={thumbnail}
              alt={title}
              className="h-9 w-9 shrink-0 rounded-lg border border-slate-200 bg-white object-cover"
            />
          )}
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="truncate text-xs font-bold text-[#0F2A1D]">{title}</span>
              {badge && (
                <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[9px] font-bold text-emerald-800">
                  {badge}
                </span>
              )}
            </div>
            {subtitle && (
              <p className="truncate text-[11px] text-slate-500">{subtitle}</p>
            )}
          </div>
        </div>

        <div
          className="flex items-center gap-0.5 shrink-0"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={onMoveUp}
            title="Move up"
            className="p-1.5 rounded-lg text-slate-400 hover:bg-white hover:text-[#0F2A1D]"
          >
            <ArrowUp className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onMoveDown}
            title="Move down"
            className="p-1.5 rounded-lg text-slate-400 hover:bg-white hover:text-[#0F2A1D]"
          >
            <ArrowDown className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onDuplicate}
            title="Duplicate"
            className="p-1.5 rounded-lg text-slate-400 hover:bg-white hover:text-[#0F2A1D]"
          >
            <Copy className="h-3.5 w-3.5" />
          </button>
          {canRemove && (
            <button
              type="button"
              onClick={onRemove}
              title="Delete"
              className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {isOpen && <div className="p-4 space-y-3 border-t border-slate-100">{children}</div>}
    </div>
  );
}

export function SectionEditorDrawer({
  section,
  pageKey,
  pageTitle,
  products,
  onClose,
  onSaved,
}: SectionEditorDrawerProps) {
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [startsAt, setStartsAt] = useState<string>("");
  const [endsAt, setEndsAt] = useState<string>("");
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [showVersions, setShowVersions] = useState(false);
  const [showSchedule, setShowSchedule] = useState(false);
  const [openIndex, setOpenIndex] = useState<number>(-1);

  useEffect(() => {
    if (section) {
      const data = structuredClone(section.draftData || {});
      setFormData(data);
      setStartsAt(section.startsAt ? section.startsAt.slice(0, 16) : "");
      setEndsAt(section.endsAt ? section.endsAt.slice(0, 16) : "");
      setDirty(false);
      setErrorMsg(null);
      setSavedMsg(null);
      setShowVersions(false);
      setShowSchedule(false);
      const shouldOpenFirst =
        section.type === "announcement" ||
        section.type === "hero" ||
        (Array.isArray(data.items) && data.items.length === 1);
      setOpenIndex(shouldOpenFirst ? 0 : -1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [section?.id]);

  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (dirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);

  if (!section) return null;

  const updateField = (key: string, val: any) => {
    setDirty(true);
    setFormData((prev) => ({ ...prev, [key]: val }));
  };

  const updateListItem = (listKey: string, idx: number, patch: Record<string, any>) => {
    setDirty(true);
    setFormData((prev) => {
      const arr = [...(prev[listKey] || [])];
      arr[idx] = { ...arr[idx], ...patch };
      return { ...prev, [listKey]: arr };
    });
  };

  const addListItem = (listKey: string, template: any) => {
    setDirty(true);
    const nextIdx = (formData[listKey] || []).length;
    setFormData((prev) => ({
      ...prev,
      [listKey]: [...(prev[listKey] || []), { ...template, id: `item-${Date.now()}` }],
    }));
    setOpenIndex(nextIdx);
  };

  const removeListItem = (listKey: string, idx: number) => {
    setDirty(true);
    setFormData((prev) => ({
      ...prev,
      [listKey]: (prev[listKey] || []).filter((_: any, i: number) => i !== idx),
    }));
  };

  const duplicateListItem = (listKey: string, idx: number) => {
    setDirty(true);
    setFormData((prev) => {
      const arr = [...(prev[listKey] || [])];
      const copy = { ...structuredClone(arr[idx]), id: `item-${Date.now()}` };
      arr.splice(idx + 1, 0, copy);
      return { ...prev, [listKey]: arr };
    });
    setOpenIndex(idx + 1);
  };

  const moveListItem = (listKey: string, idx: number, dir: -1 | 1) => {
    setDirty(true);
    setFormData((prev) => {
      const arr = [...(prev[listKey] || [])];
      const nextIdx = idx + dir;
      if (nextIdx < 0 || nextIdx >= arr.length) return prev;
      [arr[idx], arr[nextIdx]] = [arr[nextIdx], arr[idx]];
      return { ...prev, [listKey]: arr };
    });
  };

  const handleClose = () => {
    if (dirty && !confirm("You have unsaved changes. Discard and close?")) return;
    onClose();
  };

  const handleSave = async (andPublish: boolean) => {
    setSaving(true);
    setErrorMsg(null);
    setSavedMsg(null);
    try {
      const res = await fetch(`/api/admin/cms/pages/${pageKey}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "SAVE_SECTION_DRAFT",
          sectionId: section.id,
          data: formData,
          startsAt: startsAt ? new Date(startsAt).toISOString() : null,
          endsAt: endsAt ? new Date(endsAt).toISOString() : null,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setErrorMsg(json.error || "Please check the fields and try again.");
        setSaving(false);
        return;
      }

      if (andPublish) {
        const pubRes = await fetch(`/api/admin/cms/pages/${pageKey}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "PUBLISH_SECTION",
            sectionId: section.id,
          }),
        });
        if (!pubRes.ok) {
          setErrorMsg("Draft saved, but publishing failed.");
          setSaving(false);
          return;
        }
      }

      setDirty(false);
      if (andPublish) {
        try {
          if (typeof BroadcastChannel !== "undefined") {
            const ch = new BroadcastChannel("ozelis-cms-sync");
            ch.postMessage({ type: "refresh", ts: Date.now() });
            ch.close();
          }
          localStorage.setItem("ozelis-cms-updated", String(Date.now()));
        } catch {}
      }
      setSavedMsg(
        andPublish
          ? "Saved & published to the live website."
          : "Draft saved."
      );
      await onSaved();
    } catch {
      setErrorMsg("Network error saving section.");
    } finally {
      setSaving(false);
    }
  };

  const handleRestoreVersion = async (versionId: string) => {
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/cms/pages/${pageKey}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "RESTORE_VERSION",
          sectionId: section.id,
          versionId,
        }),
      });
      const json = await res.json();
      if (res.ok && json.restoredData) {
        setFormData(json.restoredData);
        setDirty(false);
        setShowVersions(false);
        await onSaved();
      }
    } finally {
      setSaving(false);
    }
  };

  const getRecommendedImageSize = (fieldName?: string) => {
    if (section.type === "hero") {
      if (fieldName?.toLowerCase().includes("mobile")) {
        return "800×1000 px (4:5 Portrait) · WebP/JPG";
      }
      return "1600×700 px (Wide Banner) · WebP/JPG";
    }
    if (section.type === "categories") {
      return "600×600 px (1:1 Square) · WebP/PNG/JPG";
    }
    if (section.type === "routine") {
      return "800×800 px (1:1 Square) · WebP/JPG";
    }
    if (section.type === "story") {
      return "800×1000 px (4:5 Portrait) · WebP/JPG";
    }
    return "800×1000 px · WebP or JPG";
  };

  const renderFormFields = () => {
    const t = section.type;

    if (t === "announcement") {
      const items = formData.messages || [];
      return (
        <div className="space-y-3">
          {items.map((item: any, idx: number) => (
            <CollapsibleItemCard
              key={item.id || idx}
              title={`Message #${idx + 1}`}
              subtitle={item.text}
              isOpen={openIndex === idx}
              onToggle={() => setOpenIndex(openIndex === idx ? -1 : idx)}
              onMoveUp={() => moveListItem("messages", idx, -1)}
              onMoveDown={() => moveListItem("messages", idx, 1)}
              onDuplicate={() => duplicateListItem("messages", idx)}
              onRemove={() => removeListItem("messages", idx)}
            >
              <TextInput
                label="Message text"
                helper="Shown in the top announcement bar across the store"
                maxLength={160}
                value={item.text}
                onChange={(v) => updateListItem("messages", idx, { text: v })}
              />
              <TextInput
                label="Link when clicked (optional)"
                placeholder="/products"
                maxLength={300}
                value={item.link || ""}
                onChange={(v) => updateListItem("messages", idx, { link: v })}
              />
            </CollapsibleItemCard>
          ))}
          <button
            type="button"
            onClick={() => addListItem("messages", { text: "", link: "" })}
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-dashed border-slate-300 bg-white px-3 text-[11px] font-semibold text-[#0F2A1D] hover:bg-slate-50"
          >
            <Plus className="h-4 w-4" /> Add Announcement
          </button>
        </div>
      );
    }

    if (t === "hero") {
      const banners = formData.banners || [];
      return (
        <div className="space-y-3">
          {banners.map((b: any, idx: number) => (
            <CollapsibleItemCard
              key={b.id || idx}
              title={`Slide #${idx + 1}${b.title ? `: ${b.title}` : ""}`}
              subtitle={b.link || "/products"}
              thumbnail={b.desktopImage}
              isOpen={openIndex === idx}
              onToggle={() => setOpenIndex(openIndex === idx ? -1 : idx)}
              onMoveUp={() => moveListItem("banners", idx, -1)}
              onMoveDown={() => moveListItem("banners", idx, 1)}
              onDuplicate={() => duplicateListItem("banners", idx)}
              onRemove={() => removeListItem("banners", idx)}
              canRemove={banners.length > 1}
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <TextInput label="Banner Label (optional)" placeholder="e.g. Cloud Cream Banner" maxLength={120} value={b.title || ""} onChange={(v) => updateListItem("banners", idx, { title: v })} />
                <TextInput label="Banner Click Link" placeholder="/products" maxLength={300} value={b.link || ""} onChange={(v) => updateListItem("banners", idx, { link: v })} />
              </div>
              <ImageUploadField
                label="Desktop Banner (Image or Video)"
                recommendedSize="1600×700 px · Any Image or Video"
                uploadFolder={pageKey === "offers" ? "offers" : "banners"}
                accept="image/*,video/*"
                value={b.desktopImage || ""}
                altValue={b.desktopAlt || ""}
                onChangeUrl={(url) => updateListItem("banners", idx, { desktopImage: url })}
                onChangeAlt={(alt) => updateListItem("banners", idx, { desktopAlt: alt })}
              />
              <ImageUploadField
                label="Mobile Banner (Image or Video, optional)"
                recommendedSize="800×1000 px · Any Image or Video"
                uploadFolder={pageKey === "offers" ? "offers" : "banners"}
                accept="image/*,video/*"
                value={b.mobileImage || ""}
                altValue={b.mobileAlt || ""}
                requiredAlt={false}
                onChangeUrl={(url) => updateListItem("banners", idx, { mobileImage: url })}
                onChangeAlt={(alt) => updateListItem("banners", idx, { mobileAlt: alt })}
              />
            </CollapsibleItemCard>
          ))}
          <button
            type="button"
            onClick={() =>
              addListItem("banners", {
                title: "",
                subtitle: "",
                badge: "",
                buttonText: "",
                link: "",
                desktopImage: "",
                desktopAlt: "",
                mobileImage: "",
                mobileAlt: "",
                sortOrder: banners.length,
              })
            }
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-dashed border-slate-300 bg-white px-3 text-[11px] font-semibold text-[#0F2A1D] hover:bg-slate-50"
          >
            <Plus className="h-4 w-4" /> Add Banner Slide
          </button>
        </div>
      );
    }

    if (t === "categories") {
      const items = formData.items || [];
      return (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
            <p className="text-[11px] font-bold text-[#0F2A1D]">Section Title</p>
            <TextInput label="Heading" maxLength={100} value={formData.heading || ""} onChange={(v) => updateField("heading", v)} />
            <TextInput label="Subheading" maxLength={200} value={formData.subheading || ""} onChange={(v) => updateField("subheading", v)} />
          </div>

          <div className="space-y-2.5">
            <p className="text-[11px] font-bold text-[#0F2A1D]">Category Cards ({items.length})</p>
            {items.map((cat: any, idx: number) => (
              <CollapsibleItemCard
                key={cat.id || idx}
                title={`${String(idx + 1).padStart(2, "0")} · ${cat.label || "Category"}`}
                subtitle={cat.link}
                thumbnail={cat.image}
                badge={cat.badge}
                isOpen={openIndex === idx}
                onToggle={() => setOpenIndex(openIndex === idx ? -1 : idx)}
                onMoveUp={() => moveListItem("items", idx, -1)}
                onMoveDown={() => moveListItem("items", idx, 1)}
                onDuplicate={() => duplicateListItem("items", idx)}
                onRemove={() => removeListItem("items", idx)}
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <TextInput label="Category Name" maxLength={50} value={cat.label || ""} onChange={(v) => updateListItem("items", idx, { label: v })} />
                  <TextInput label="Badge (optional)" placeholder="e.g. Bestseller" maxLength={30} value={cat.badge || ""} onChange={(v) => updateListItem("items", idx, { badge: v })} />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <TextInput label="Link URL" placeholder="/products?category=cleanse" value={cat.link || ""} onChange={(v) => updateListItem("items", idx, { link: v })} />
                  <TextInput label="Category Slug" placeholder="cleanse" value={cat.categorySlug || ""} onChange={(v) => updateListItem("items", idx, { categorySlug: v })} />
                </div>
                <ImageUploadField
                  label="Category Thumbnail"
                  recommendedSize={getRecommendedImageSize("categories")}
                  uploadFolder="banners"
                  value={cat.image || ""}
                  altValue={cat.alt || ""}
                  onChangeUrl={(u) => updateListItem("items", idx, { image: u })}
                  onChangeAlt={(a) => updateListItem("items", idx, { alt: a })}
                />
              </CollapsibleItemCard>
            ))}
            <button
              type="button"
              onClick={() =>
                addListItem("items", {
                  label: "",
                  categorySlug: "",
                  link: "",
                  badge: "",
                  image: "",
                  alt: "",
                  sortOrder: items.length,
                })
              }
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-dashed border-slate-300 bg-white px-3 text-[11px] font-semibold text-[#0F2A1D] hover:bg-slate-50"
            >
              <Plus className="h-4 w-4" /> Add Category Card
            </button>
          </div>
        </div>
      );
    }

    if (t === "story") {
      const storyHighlights: string[] = Array.isArray(formData.highlights)
        ? formData.highlights
        : [
            "100% Vegan & Cruelty-Free",
            "Non-Comedogenic & pH 5.5",
            "Rice Water & Multi-Peptides",
            "Zero White Cast Sun Fluid",
          ];

      const updateHighlight = (idx: number, val: string) => {
        const next = [...storyHighlights];
        next[idx] = val;
        updateField("highlights", next);
      };

      const addHighlight = () => {
        updateField("highlights", [...storyHighlights, ""]);
      };

      const removeHighlight = (idx: number) => {
        updateField(
          "highlights",
          storyHighlights.filter((_, i) => i !== idx)
        );
      };

      const moveHighlight = (idx: number, dir: -1 | 1) => {
        const nextIdx = idx + dir;
        if (nextIdx < 0 || nextIdx >= storyHighlights.length) return;
        const next = [...storyHighlights];
        [next[idx], next[nextIdx]] = [next[nextIdx], next[idx]];
        updateField("highlights", next);
      };

      return (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
            <TextInput label="Small Top Label (Eyebrow)" placeholder="e.g. Our Philosophy" maxLength={60} value={formData.eyebrow || ""} onChange={(v) => updateField("eyebrow", v)} />
            <TextInput label="Main Heading" maxLength={120} value={formData.heading || ""} onChange={(v) => updateField("heading", v)} />
            <TextInput label="Brand Story Text" maxLength={600} value={formData.body || ""} onChange={(v) => updateField("body", v)} multiline />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <TextInput label="Button Text" maxLength={50} value={formData.ctaLabel || ""} onChange={(v) => updateField("ctaLabel", v)} />
              <TextInput label="Button Link" placeholder="/about" maxLength={200} value={formData.ctaLink || ""} onChange={(v) => updateField("ctaLink", v)} />
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h4 className="text-[11px] font-bold text-[#0F2A1D]">Benefit Checkpoints ({storyHighlights.length})</h4>
                <p className="text-[10px] text-slate-500">Shown with gold check icons below the brand story text.</p>
              </div>
              <button
                type="button"
                onClick={addHighlight}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl bg-[#0F2A1D] px-3 text-[11px] font-bold text-white hover:bg-[#1C3D2C] transition shrink-0"
              >
                <Plus className="h-3.5 w-3.5" /> Add New
              </button>
            </div>
            <div className="space-y-2">
              {storyHighlights.map((point, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    maxLength={120}
                    value={point}
                    onChange={(e) => updateHighlight(idx, e.target.value)}
                    placeholder="e.g. 100% Vegan & Cruelty-Free"
                    className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-[11px] text-[#0F2A1D] focus:border-[#0F2A1D] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => moveHighlight(idx, -1)}
                    disabled={idx === 0}
                    title="Move up"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-30"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveHighlight(idx, 1)}
                    disabled={idx === storyHighlights.length - 1}
                    title="Move down"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-30"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeHighlight(idx)}
                    title="Delete checkpoint"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
              {storyHighlights.length === 0 && (
                <p className="text-[11px] text-slate-500 py-2">No checkpoints added. Click &ldquo;Add New&rdquo; to add one.</p>
              )}
            </div>
          </div>

          <ImageUploadField
            label="Story Video (MP4 / WebM)"
            recommendedSize="Portrait or Square Video · Max 25MB"
            uploadFolder="videos"
            accept="video/*"
            hideAlt
            requiredAlt={false}
            value={formData.videoUrl || ""}
            altValue=""
            onChangeUrl={(u) => updateField("videoUrl", u)}
            onChangeAlt={() => {}}
          />
          <ImageUploadField
            label="Story Poster / Feature Image"
            recommendedSize={getRecommendedImageSize("story")}
            uploadFolder="videos"
            value={formData.image || ""}
            altValue={formData.alt || ""}
            onChangeUrl={(u) => updateField("image", u)}
            onChangeAlt={(a) => updateField("alt", a)}
          />
        </div>
      );
    }

    if (t === "routine") {
      const steps = formData.steps || [];
      return (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
            <p className="text-[11px] font-bold text-[#0F2A1D]">Section Title</p>
            <TextInput label="Heading" maxLength={100} value={formData.heading || ""} onChange={(v) => updateField("heading", v)} />
            <TextInput label="Subheading" maxLength={200} value={formData.subheading || ""} onChange={(v) => updateField("subheading", v)} />
          </div>

          <div className="space-y-2.5">
            <p className="text-[11px] font-bold text-[#0F2A1D]">Routine Steps ({steps.length})</p>
            {steps.map((st: any, idx: number) => (
              <CollapsibleItemCard
                key={st.id || idx}
                title={`Step ${st.stepNumber || String(idx + 1).padStart(2, "0")} · ${st.title || "Step"}`}
                subtitle={st.description}
                thumbnail={st.image}
                isOpen={openIndex === idx}
                onToggle={() => setOpenIndex(openIndex === idx ? -1 : idx)}
                onMoveUp={() => moveListItem("steps", idx, -1)}
                onMoveDown={() => moveListItem("steps", idx, 1)}
                onDuplicate={() => duplicateListItem("steps", idx)}
                onRemove={() => removeListItem("steps", idx)}
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <TextInput label="Step #" placeholder="01" maxLength={10} value={st.stepNumber || ""} onChange={(v) => updateListItem("steps", idx, { stepNumber: v })} />
                  <div className="sm:col-span-2">
                    <TextInput label="Step Title" placeholder="Cleanse" maxLength={60} value={st.title || ""} onChange={(v) => updateListItem("steps", idx, { title: v })} />
                  </div>
                </div>
                <TextInput label="Short Description" maxLength={240} value={st.description || ""} onChange={(v) => updateListItem("steps", idx, { description: v })} multiline />
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#0F2A1D]">Linked Product</label>
                  <select
                    value={st.productSlug || ""}
                    onChange={(e) => updateListItem("steps", idx, { productSlug: e.target.value })}
                    className="w-full min-h-[40px] rounded-xl border border-slate-200 bg-white px-3 text-xs text-[#0F2A1D]"
                  >
                    <option value="">-- Select a product --</option>
                    {products.map((p) => (
                      <option key={p.id} value={p.slug}>
                        {p.name} (₹{p.price})
                      </option>
                    ))}
                  </select>
                </div>
                <ImageUploadField
                  label="Step Image"
                  recommendedSize={getRecommendedImageSize("routine")}
                  uploadFolder="banners"
                  value={st.image || ""}
                  altValue={st.alt || ""}
                  onChangeUrl={(u) => updateListItem("steps", idx, { image: u })}
                  onChangeAlt={(a) => updateListItem("steps", idx, { alt: a })}
                />
              </CollapsibleItemCard>
            ))}
            <button
              type="button"
              onClick={() =>
                addListItem("steps", {
                  stepNumber: String(steps.length + 1).padStart(2, "0"),
                  title: "",
                  description: "",
                  productSlug: "",
                  image: "",
                  alt: "",
                })
              }
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-dashed border-slate-300 bg-white px-3 text-[11px] font-semibold text-[#0F2A1D] hover:bg-slate-50"
            >
              <Plus className="h-4 w-4" /> Add Routine Step
            </button>
          </div>
        </div>
      );
    }

    if (t === "reviews") {
      const items = formData.items || [];
      return (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
            <TextInput label="Section Heading" maxLength={100} value={formData.heading || ""} onChange={(v) => updateField("heading", v)} />
            <TextInput label="Subheading" maxLength={200} value={formData.subheading || ""} onChange={(v) => updateField("subheading", v)} />
          </div>

          <div className="space-y-2.5">
            <p className="text-[11px] font-bold text-[#0F2A1D]">Tip &amp; Review Cards ({items.length})</p>
            {items.map((rev: any, idx: number) => (
              <CollapsibleItemCard
                key={rev.id || idx}
                title={`${String(idx + 1).padStart(2, "0")} · ${rev.headline || rev.author || "Review"}`}
                subtitle={rev.productName || rev.description || rev.quote}
                thumbnail={rev.creatorImage}
                badge={`${rev.rating || 5} ★`}
                isOpen={openIndex === idx}
                onToggle={() => setOpenIndex(openIndex === idx ? -1 : idx)}
                onMoveUp={() => moveListItem("items", idx, -1)}
                onMoveDown={() => moveListItem("items", idx, 1)}
                onDuplicate={() => duplicateListItem("items", idx)}
                onRemove={() => removeListItem("items", idx)}
              >
                <ImageUploadField
                  label="Creator / Review Image"
                  recommendedSize="600×750 px (4:5 Portrait) · WebP/JPG"
                  uploadFolder="videos"
                  value={rev.creatorImage || ""}
                  altValue={rev.headline || rev.productName || "Creator review"}
                  requiredAlt={false}
                  onChangeUrl={(u) => updateListItem("items", idx, { creatorImage: u })}
                  onChangeAlt={() => {}}
                />
                <TextInput
                  label="Tip Headline"
                  maxLength={160}
                  value={rev.headline || ""}
                  onChange={(v) => updateListItem("items", idx, { headline: v })}
                />
                <TextInput
                  label="Tip / Review Description"
                  maxLength={500}
                  value={rev.description ?? rev.quote ?? ""}
                  onChange={(v) => updateListItem("items", idx, { description: v, quote: v })}
                  multiline
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <TextInput
                    label="Product Name"
                    maxLength={100}
                    value={rev.productName || ""}
                    onChange={(v) => updateListItem("items", idx, { productName: v })}
                  />
                  <TextInput
                    label="Product Slug"
                    placeholder="e.g. rice-ferment-ceramide-cloud-moisturizer"
                    maxLength={160}
                    value={rev.productSlug || ""}
                    onChange={(v) => updateListItem("items", idx, { productSlug: v })}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-[#0F2A1D]">Rating</label>
                  <div className="flex items-center gap-1 min-h-[34px]">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => updateListItem("items", idx, { rating: star })}
                        className="p-1"
                      >
                        <Star
                          className={cn(
                            "h-4 w-4",
                            star <= (rev.rating || 5)
                              ? "fill-amber-400 text-amber-400"
                              : "text-slate-300"
                          )}
                        />
                      </button>
                    ))}
                  </div>
                </div>
              </CollapsibleItemCard>
            ))}
            <button
              type="button"
              onClick={() =>
                addListItem("items", {
                  creatorImage: "",
                  headline: "",
                  description: "",
                  productName: "",
                  productSlug: "",
                  rating: 5,
                })
              }
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-dashed border-slate-300 bg-white px-3 text-[11px] font-semibold text-[#0F2A1D] hover:bg-slate-50"
            >
              <Plus className="h-3.5 w-3.5" /> Add Tip &amp; Review
            </button>
          </div>
        </div>
      );
    }

    if (t === "newsletter") {
      return (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
          <TextInput label="Box Heading" maxLength={100} value={formData.heading || ""} onChange={(v) => updateField("heading", v)} />
          <TextInput label="Subheading / Offer Description" maxLength={240} value={formData.subheading || ""} onChange={(v) => updateField("subheading", v)} multiline />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <TextInput label="Button Text" maxLength={40} value={formData.buttonText || ""} onChange={(v) => updateField("buttonText", v)} />
            <TextInput label="Small Perk Note" maxLength={120} value={formData.perkText || ""} onChange={(v) => updateField("perkText", v)} />
          </div>
        </div>
      );
    }

    if (t === "combo") {
      const combos: any[] = formData.combos || [];
      return (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
            <TextInput label="Section heading" maxLength={100} value={formData.heading || ""} onChange={(v) => updateField("heading", v)} />
          </div>

          <div className="space-y-2.5">
            <p className="text-[11px] font-bold text-[#0F2A1D]">Combo Cards ({combos.length})</p>
            {combos.map((c: any, idx: number) => (
              <CollapsibleItemCard
                key={c.id || idx}
                title={`${String(idx + 1).padStart(2, "0")} · ${c.name || "Combo Kit"}`}
                subtitle={`₹${c.price || 0}${c.mrp ? ` (MRP ₹${c.mrp})` : ""} · ${c.size || ""}`}
                thumbnail={c.image}
                badge={c.savePercent ? `Save ${c.savePercent}%` : undefined}
                isOpen={openIndex === idx}
                onToggle={() => setOpenIndex(openIndex === idx ? -1 : idx)}
                onMoveUp={() => moveListItem("combos", idx, -1)}
                onMoveDown={() => moveListItem("combos", idx, 1)}
                onDuplicate={() => duplicateListItem("combos", idx)}
                onRemove={() => removeListItem("combos", idx)}
              >
                <TextInput label="Combo Name" maxLength={120} value={c.name || ""} onChange={(v) => updateListItem("combos", idx, { name: v })} />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <TextInput label="Size / Pack Info" placeholder="e.g. 4 Full-Sized Essentials" maxLength={60} value={c.size || ""} onChange={(v) => updateListItem("combos", idx, { size: v })} />
                  <TextInput label="Product Link Slug" placeholder="the-complete-ozelis-ritual-box" maxLength={120} value={c.slug || ""} onChange={(v) => updateListItem("combos", idx, { slug: v })} />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <TextInput label="Selling Price (₹)" value={String(c.price ?? 0)} onChange={(v) => updateListItem("combos", idx, { price: Number(v) || 0 })} />
                  <TextInput label="MRP (₹)" value={String(c.mrp ?? 0)} onChange={(v) => updateListItem("combos", idx, { mrp: Number(v) || 0 })} />
                  <TextInput label="Save (%)" value={String(c.savePercent ?? 0)} onChange={(v) => updateListItem("combos", idx, { savePercent: Number(v) || 0 })} />
                </div>
                <ImageUploadField
                  label="Combo Image"
                  recommendedSize="800×800 px (1:1 Square) · WebP/JPG"
                  uploadFolder="products"
                  value={c.image || ""}
                  altValue={c.name || "Combo Kit"}
                  requiredAlt={false}
                  onChangeUrl={(u) => updateListItem("combos", idx, { image: u })}
                  onChangeAlt={() => {}}
                />
              </CollapsibleItemCard>
            ))}
            <button
              type="button"
              onClick={() =>
                addListItem("combos", {
                  productId: `combo-${Date.now()}`,
                  name: "",
                  slug: "",
                  price: 0,
                  mrp: 0,
                  savePercent: 0,
                  image: "",
                  size: "",
                  rating: 5,
                  reviewsCount: 0,
                })
              }
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-dashed border-slate-300 bg-white px-3 text-[11px] font-semibold text-[#0F2A1D] hover:bg-slate-50"
            >
              <Plus className="h-3.5 w-3.5" /> Add Combo Card
            </button>
          </div>
        </div>
      );
    }

    if (t === "bestsellers") {
      const reels: any[] = formData.reels || [];
      return (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
            <TextInput label="Section heading" maxLength={100} value={formData.heading || ""} onChange={(v) => updateField("heading", v)} />
            <TextInput label="Subheading" maxLength={240} value={formData.subheading || ""} onChange={(v) => updateField("subheading", v)} />
          </div>

          <div className="space-y-2.5">
            <p className="text-[11px] font-bold text-[#0F2A1D]">Bestseller Cards ({reels.length})</p>
            {reels.map((r: any, idx: number) => (
              <CollapsibleItemCard
                key={r.id || idx}
                title={`${String(idx + 1).padStart(2, "0")} · ${r.productName || r.title || "Bestseller"}`}
                subtitle={`₹${r.price || 0}${r.step ? ` · ${r.step}` : ""}`}
                thumbnail={r.poster || r.productImage}
                badge={r.step}
                isOpen={openIndex === idx}
                onToggle={() => setOpenIndex(openIndex === idx ? -1 : idx)}
                onMoveUp={() => moveListItem("reels", idx, -1)}
                onMoveDown={() => moveListItem("reels", idx, 1)}
                onDuplicate={() => duplicateListItem("reels", idx)}
                onRemove={() => removeListItem("reels", idx)}
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <TextInput label="Step Badge" placeholder="01 Cleanse" maxLength={40} value={r.step || ""} onChange={(v) => updateListItem("reels", idx, { step: v })} />
                  <TextInput label="Card Title" maxLength={80} value={r.title || ""} onChange={(v) => updateListItem("reels", idx, { title: v })} />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <TextInput label="Product Name" maxLength={100} value={r.productName || ""} onChange={(v) => updateListItem("reels", idx, { productName: v })} />
                  <TextInput label="Product Link Slug" maxLength={120} value={r.slug || ""} onChange={(v) => updateListItem("reels", idx, { slug: v })} />
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-6 gap-2.5">
                  <TextInput
                    label="Original Value (₹)"
                    placeholder="e.g. 699"
                    value={r.price ? String(r.price) : ""}
                    onChange={(v) =>
                      updateListItem("reels", idx, { price: v.trim() === "" ? 0 : Number(v) || 0 })
                    }
                  />
                  <TextInput
                    label="MRP (₹)"
                    placeholder="e.g. 899"
                    value={r.comparePrice ? String(r.comparePrice) : ""}
                    onChange={(v) =>
                      updateListItem("reels", idx, {
                        comparePrice: v.trim() === "" ? 0 : Number(v) || 0,
                      })
                    }
                  />
                  <TextInput
                    label="Rating"
                    value={String(r.rating ?? 4.9)}
                    onChange={(v) => updateListItem("reels", idx, { rating: parseFloat(v) || 4.9 })}
                  />
                  <TextInput
                    label="Reviews"
                    value={String(r.reviewsCount ?? 0)}
                    onChange={(v) => updateListItem("reels", idx, { reviewsCount: parseInt(v, 10) || 0 })}
                  />
                  <div className="col-span-2">
                    <TextInput
                      label="Climate / Formula Tag"
                      placeholder="Non-comedogenic & pH 5.5"
                      maxLength={80}
                      value={r.badgeText ?? "Non-comedogenic & pH 5.5"}
                      onChange={(v) => updateListItem("reels", idx, { badgeText: v })}
                    />
                  </div>
                </div>
                <TextInput
                  label="Description"
                  placeholder="Short product description shown in the popup"
                  maxLength={300}
                  value={r.description ?? r.highlight ?? ""}
                  onChange={(v) => updateListItem("reels", idx, { description: v, highlight: v })}
                  multiline
                />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {(
                    [
                      {
                        field: "variants" as const,
                        label: "Select Ritual Size / Options",
                        placeholder: "e.g. 100 ml - Daily Ritual",
                        addLabel: "Add New Ritual Size",
                        removeLabel: "Remove ritual size",
                      },
                      {
                        field: "keyActives" as const,
                        label: "Key Botanical Actives",
                        placeholder: "e.g. Rice Ferment Filtrate",
                        addLabel: "Add New Botanical Active",
                        removeLabel: "Remove botanical active",
                      },
                    ] as const
                  ).map((cfg) => {
                    const list = Array.isArray(r[cfg.field]) ? r[cfg.field] : [];
                    return (
                      <div
                        key={cfg.field}
                        className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-3 space-y-2"
                      >
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-black">
                          {cfg.label}
                        </label>
                        <div className="space-y-1.5">
                          {list.map((val: string, itemIdx: number) => (
                            <div key={itemIdx} className="flex items-center gap-1.5">
                              <input
                                type="text"
                                value={val}
                                placeholder={cfg.placeholder}
                                onChange={(e) => {
                                  const next = [...list];
                                  next[itemIdx] = e.target.value;
                                  updateListItem("reels", idx, { [cfg.field]: next });
                                }}
                                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-[#0F2A1D] focus:border-[#0F2A1D] focus:outline-none"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  const next = list.filter((_: string, i: number) => i !== itemIdx);
                                  updateListItem("reels", idx, { [cfg.field]: next });
                                }}
                                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-400 hover:border-red-200 hover:bg-red-50 hover:text-red-600 transition-colors"
                                aria-label={cfg.removeLabel}
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
                            </div>
                          ))}
                          <button
                            type="button"
                            onClick={() => {
                              updateListItem("reels", idx, { [cfg.field]: [...list, ""] });
                            }}
                            className="inline-flex min-h-[30px] items-center gap-1 rounded-lg border border-dashed border-slate-300 bg-white px-2.5 text-[11px] font-semibold text-[#0F2A1D] hover:bg-slate-50"
                          >
                            <Plus className="h-3 w-3" /> {cfg.addLabel}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <ImageUploadField
                  label="Bestseller Video"
                  recommendedSize="9:16 Vertical MP4 / WebM · Max 25MB"
                  uploadFolder="videos"
                  accept="video/*"
                  hideAlt
                  requiredAlt={false}
                  value={r.videoUrl || ""}
                  altValue=""
                  onChangeUrl={(u) => updateListItem("reels", idx, { videoUrl: u })}
                  onChangeAlt={() => {}}
                />
                <ImageUploadField
                  label="Poster / Thumbnail Image"
                  recommendedSize="600×900 px (9:14 Portrait) · WebP/JPG"
                  uploadFolder="videos"
                  value={r.poster || ""}
                  altValue={r.productName || r.title || "Bestseller"}
                  requiredAlt={false}
                  onChangeUrl={(u) => updateListItem("reels", idx, { poster: u, productImage: u })}
                  onChangeAlt={() => {}}
                />
              </CollapsibleItemCard>
            ))}
            <button
              type="button"
              onClick={() =>
                addListItem("reels", {
                  step: "",
                  title: "",
                  productName: "",
                  price: 0,
                  comparePrice: 0,
                  slug: "",
                  poster: "",
                  productImage: "",
                  videoUrl: "",
                  duration: "",
                  views: "",
                  highlight: "",
                  description: "",
                  badgeText: "",
                  size: "",
                  rating: 5,
                  reviewsCount: 0,
                  variants: [],
                  keyActives: [],
                })
              }
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-dashed border-slate-300 bg-white px-3 text-[11px] font-semibold text-[#0F2A1D] hover:bg-slate-50"
            >
              <Plus className="h-3.5 w-3.5" /> Add Bestseller Card
            </button>
          </div>
        </div>
      );
    }

    if (t === "products") {
      const selectedSlugs: string[] = formData.productSlugs || [];
      const isManual = formData.mode === "manual";
      const visibleProducts = isManual ? products : products.slice(0, 4);

      return (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
            <TextInput label="Section heading" maxLength={100} value={formData.heading} onChange={(v) => updateField("heading", v)} />
            <TextInput label="Subheading" maxLength={240} value={formData.subheading} onChange={(v) => updateField("subheading", v)} />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <TextInput label="Button text" maxLength={50} value={formData.ctaLabel} onChange={(v) => updateField("ctaLabel", v)} />
              <TextInput label="Button link" maxLength={300} value={formData.ctaLink} onChange={(v) => updateField("ctaLink", v)} />
            </div>
          </div>

          <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-[11px] font-bold text-[#0F2A1D]">
                Which products appear? ({products.length} active)
              </label>
              <Link
                href="/admin/products"
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#2E6F40] hover:underline"
              >
                <span>Manage All Products</span>
                <ExternalLink className="h-3 w-3" />
              </Link>
            </div>

            <select
              value={formData.mode || "automatic"}
              onChange={(e) => updateField("mode", e.target.value)}
              className="w-full min-h-[36px] rounded-xl border border-slate-200 bg-white px-3 text-[11px] text-[#0F2A1D]"
            >
              <option value="automatic">Automatic (show active published products)</option>
              <option value="manual">Choose specific products</option>
            </select>

            {products.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-4 text-center space-y-2">
                <p className="text-[11px] text-slate-600">
                  No active products found in your catalog yet.
                </p>
                <Link
                  href="/admin/products/new"
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-[#0F2A1D] px-3 text-[11px] font-semibold text-white hover:bg-black"
                >
                  <Plus className="h-3 w-3" />
                  <span>Add Product</span>
                </Link>
              </div>
            ) : (
              <div className="space-y-1.5 pt-2 border-t border-slate-100 max-h-72 overflow-y-auto">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  {isManual
                    ? `Select products to display (${selectedSlugs.length} selected)`
                    : "Currently showing on storefront (Automatic)"}
                </p>
                {visibleProducts.map((p) => {
                  const checked = selectedSlugs.includes(p.slug);
                  return (
                    <div
                      key={p.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-[#FAF9F7] px-3 py-2"
                    >
                      <label className="flex items-center gap-2.5 min-w-0 flex-1 cursor-pointer">
                        {isManual && (
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => {
                              const next = checked
                                ? selectedSlugs.filter((s) => s !== p.slug)
                                : [...selectedSlugs, p.slug];
                              updateField("productSlugs", next);
                            }}
                          />
                        )}
                        {p.image ? (
                          <img
                            src={p.image}
                            alt={p.name}
                            className="h-9 w-9 shrink-0 rounded-lg border border-slate-200 bg-white object-cover"
                          />
                        ) : (
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-400">
                            <Package className="h-4 w-4" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="truncate text-[11px] font-semibold text-[#0F2A1D]">
                            {p.name}
                          </p>
                          <p className="text-[10px] text-slate-500">₹{p.price}</p>
                        </div>
                      </label>

                      <Link
                        href={`/admin/products/${p.id}`}
                        className="inline-flex min-h-[28px] shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-[10px] font-semibold text-[#0F2A1D] hover:bg-slate-50"
                      >
                        <span>Edit</span>
                        <ExternalLink className="h-2.5 w-2.5" />
                      </Link>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      );
    }

    if (t === "policy_richtext") {
      return (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-4">
          <TextInput label="Page heading" maxLength={140} value={formData.heading} onChange={(v) => updateField("heading", v)} />
          <TextInput label="Last updated label" maxLength={60} value={formData.lastUpdated} onChange={(v) => updateField("lastUpdated", v)} />
          <TextInput
            label="Policy content (HTML supported: headings, lists, links; scripts stripped)"
            value={formData.contentHtml}
            onChange={(v) => updateField("contentHtml", v)}
            multiline
          />
        </div>
      );
    }

    if (t === "faq") {
      const items = formData.items || [];
      return (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
            <TextInput label="Section heading" maxLength={120} value={formData.heading} onChange={(v) => updateField("heading", v)} />
            <TextInput label="Subheading" maxLength={240} value={formData.subheading} onChange={(v) => updateField("subheading", v)} />
          </div>
          <div className="space-y-2.5">
            {items.map((item: any, idx: number) => (
              <CollapsibleItemCard
                key={item.id || idx}
                title={`Q${idx + 1}: ${item.question || "Question"}`}
                subtitle={item.answer}
                isOpen={openIndex === idx}
                onToggle={() => setOpenIndex(openIndex === idx ? -1 : idx)}
                onMoveUp={() => moveListItem("items", idx, -1)}
                onMoveDown={() => moveListItem("items", idx, 1)}
                onDuplicate={() => duplicateListItem("items", idx)}
                onRemove={() => removeListItem("items", idx)}
              >
                <TextInput label="Question" maxLength={200} value={item.question} onChange={(v) => updateListItem("items", idx, { question: v })} />
                <TextInput label="Answer" maxLength={1000} value={item.answer} onChange={(v) => updateListItem("items", idx, { answer: v })} multiline />
              </CollapsibleItemCard>
            ))}
          </div>
          <button
            type="button"
            onClick={() => addListItem("items", { question: "", answer: "" })}
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-dashed border-slate-300 bg-white px-3 text-[11px] font-semibold text-[#0F2A1D] hover:bg-slate-50"
          >
            <Plus className="h-4 w-4" /> Add FAQ
          </button>
        </div>
      );
    }

    if (t === "about_story") {
      const stats = Array.isArray(formData.stats) ? formData.stats : [];
      return (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
            <TextInput label="Eyebrow" maxLength={80} value={formData.eyebrow || ""} onChange={(v) => updateField("eyebrow", v)} />
            <TextInput label="Heading" maxLength={160} value={formData.heading || ""} onChange={(v) => updateField("heading", v)} />
            <TextInput label="Paragraph 1" maxLength={1000} value={formData.paragraph1 || ""} onChange={(v) => updateField("paragraph1", v)} multiline />
            <TextInput label="Paragraph 2" maxLength={1000} value={formData.paragraph2 || ""} onChange={(v) => updateField("paragraph2", v)} multiline />
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-600">Stats</p>
            {stats.map((st: any, idx: number) => (
              <div key={idx} className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <TextInput label="Value" maxLength={40} value={st.value || ""} onChange={(v) => updateListItem("stats", idx, { value: v })} />
                <TextInput label="Label" maxLength={80} value={st.label || ""} onChange={(v) => updateListItem("stats", idx, { label: v })} />
              </div>
            ))}
            <button
              type="button"
              onClick={() => addListItem("stats", { value: "", label: "" })}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-dashed border-slate-300 bg-white px-3 text-[11px] font-semibold text-[#0F2A1D] hover:bg-slate-50"
            >
              <Plus className="h-4 w-4" /> Add Stat
            </button>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
            <ImageUploadField
              label="Story Video (MP4 / WebM)"
              recommendedSize="Portrait or Square Video · Max 25MB"
              uploadFolder="videos"
              accept="video/*"
              hideAlt
              requiredAlt={false}
              value={formData.videoUrl || ""}
              altValue=""
              onChangeUrl={(u) => updateField("videoUrl", u)}
              onChangeAlt={() => {}}
            />
            <ImageUploadField
              label="Poster Image"
              uploadFolder="videos"
              value={formData.posterUrl || ""}
              onChangeUrl={(url) => updateField("posterUrl", url)}
              altValue=""
              onChangeAlt={() => {}}
              hideAlt
              requiredAlt={false}
            />
            <TextInput label="Video Badge Text" maxLength={100} value={formData.badgeText || ""} onChange={(v) => updateField("badgeText", v)} />
          </div>
        </div>
      );
    }

    if (t === "about_benefits") {
      const benefits = Array.isArray(formData.benefits) ? formData.benefits : [];
      return (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
            <TextInput label="Eyebrow" maxLength={80} value={formData.eyebrow || ""} onChange={(v) => updateField("eyebrow", v)} />
            <TextInput label="Section Heading" maxLength={120} value={formData.heading || ""} onChange={(v) => updateField("heading", v)} />
            <TextInput label="Subtitle" maxLength={400} value={formData.subtitle || ""} onChange={(v) => updateField("subtitle", v)} multiline />
          </div>

          <div className="space-y-2.5">
            {benefits.map((b: any, idx: number) => (
              <CollapsibleItemCard
                key={b.id || idx}
                title={`${String(idx + 1).padStart(2, "0")} · ${b.title || "Benefit"}`}
                subtitle={b.description}
                isOpen={openIndex === idx}
                onToggle={() => setOpenIndex(openIndex === idx ? -1 : idx)}
                onMoveUp={() => moveListItem("benefits", idx, -1)}
                onMoveDown={() => moveListItem("benefits", idx, 1)}
                onDuplicate={() => duplicateListItem("benefits", idx)}
                onRemove={() => removeListItem("benefits", idx)}
              >
                <TextInput label="Title" maxLength={100} value={b.title || ""} onChange={(v) => updateListItem("benefits", idx, { title: v })} />
                <TextInput label="Description" maxLength={300} value={b.description || ""} onChange={(v) => updateListItem("benefits", idx, { description: v })} multiline />
              </CollapsibleItemCard>
            ))}
            <button
              type="button"
              onClick={() => addListItem("benefits", { title: "", description: "" })}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-dashed border-slate-300 bg-white px-3 text-[11px] font-semibold text-[#0F2A1D] hover:bg-slate-50"
            >
              <Plus className="h-4 w-4" /> Add Benefit
            </button>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
              Complete Routine CTA Card
            </p>
            <TextInput label="CTA Badge" placeholder="Complete Routine" maxLength={80} value={formData.ctaBadge || ""} onChange={(v) => updateField("ctaBadge", v)} />
            <TextInput label="CTA Heading" placeholder="Ready for the 4-Step Glass Skin Ritual?" maxLength={140} value={formData.ctaHeading || ""} onChange={(v) => updateField("ctaHeading", v)} />
            <TextInput label="CTA Description" maxLength={300} value={formData.ctaDescription || ""} onChange={(v) => updateField("ctaDescription", v)} multiline />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <TextInput label="Button Label" placeholder="Shop All Products" maxLength={60} value={formData.ctaLabel || ""} onChange={(v) => updateField("ctaLabel", v)} />
              <TextInput label="Button Link" placeholder="/products" maxLength={200} value={formData.ctaLink || ""} onChange={(v) => updateField("ctaLink", v)} />
            </div>
          </div>
        </div>
      );
    }

    if (t === "offer_categories") {
      const items = Array.isArray(formData.items) ? formData.items : [];
      return (
        <div className="space-y-4">
          <div className="space-y-2.5">
            {items.map((item: any, idx: number) => (
              <CollapsibleItemCard
                key={item.id || idx}
                title={`${String(idx + 1).padStart(2, "0")} · ${item.label || "Category"}`}
                subtitle={item.offerText || item.link || "No offer text"}
                thumbnail={item.image}
                isOpen={openIndex === idx}
                onToggle={() => setOpenIndex(openIndex === idx ? -1 : idx)}
                onMoveUp={() => moveListItem("items", idx, -1)}
                onMoveDown={() => moveListItem("items", idx, 1)}
                onDuplicate={() => duplicateListItem("items", idx)}
                onRemove={() => removeListItem("items", idx)}
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <TextInput
                    label="Category Name"
                    placeholder="e.g. Moisturisers"
                    maxLength={60}
                    value={item.label || ""}
                    onChange={(v) => updateListItem("items", idx, { label: v })}
                  />
                  <TextInput
                    label="Offer Text"
                    placeholder="e.g. Up to 60% off"
                    maxLength={60}
                    value={item.offerText || ""}
                    onChange={(v) => updateListItem("items", idx, { offerText: v })}
                  />
                </div>
                <ImageUploadField
                  label="Category Image"
                  uploadFolder="offers"
                  value={item.image || ""}
                  altValue={item.alt || ""}
                  onChangeUrl={(u) => updateListItem("items", idx, { image: u })}
                  onChangeAlt={(a) => updateListItem("items", idx, { alt: a })}
                />
                <TextInput
                  label="Click Destination Link"
                  placeholder="/products?category=moisturisers"
                  maxLength={300}
                  value={item.link || ""}
                  onChange={(v) => updateListItem("items", idx, { link: v })}
                />
              </CollapsibleItemCard>
            ))}
            <button
              type="button"
              onClick={() =>
                addListItem("items", {
                  label: "",
                  offerText: "",
                  image: "",
                  alt: "",
                  link: "",
                })
              }
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-dashed border-slate-300 bg-white px-3 text-[11px] font-semibold text-[#0F2A1D] hover:bg-slate-50"
            >
              <Plus className="h-4 w-4" /> Add Category Offer
            </button>
          </div>
        </div>
      );
    }

    if (t === "offer_banner_row" || t === "offer_banner_grid") {
      const banners = Array.isArray(formData.banners) ? formData.banners : [];
      return (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
            <TextInput
              label="Section Heading"
              maxLength={120}
              value={formData.heading || ""}
              onChange={(v) => updateField("heading", v)}
            />
          </div>
          <div className="space-y-2.5">
            {banners.map((b: any, idx: number) => (
              <CollapsibleItemCard
                key={b.id || idx}
                title={`Banner ${String(idx + 1).padStart(2, "0")}`}
                subtitle={b.link || "No link"}
                thumbnail={b.image}
                isOpen={openIndex === idx}
                onToggle={() => setOpenIndex(openIndex === idx ? -1 : idx)}
                onMoveUp={() => moveListItem("banners", idx, -1)}
                onMoveDown={() => moveListItem("banners", idx, 1)}
                onDuplicate={() => duplicateListItem("banners", idx)}
                onRemove={() => removeListItem("banners", idx)}
              >
                <ImageUploadField
                  label="Banner Image or Video"
                  uploadFolder="offers"
                  accept="image/*,video/*"
                  value={b.image || ""}
                  altValue={b.alt || ""}
                  onChangeUrl={(u) => updateListItem("banners", idx, { image: u })}
                  onChangeAlt={(a) => updateListItem("banners", idx, { alt: a })}
                />
                <TextInput
                  label="Click Destination Link"
                  placeholder="/products"
                  maxLength={300}
                  value={b.link || ""}
                  onChange={(v) => updateListItem("banners", idx, { link: v })}
                />
              </CollapsibleItemCard>
            ))}
            <button
              type="button"
              onClick={() =>
                addListItem("banners", {
                  image: "",
                  alt: "",
                  link: "",
                })
              }
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-dashed border-slate-300 bg-white px-3 text-[11px] font-semibold text-[#0F2A1D] hover:bg-slate-50"
            >
              <Plus className="h-4 w-4" /> Add Banner
            </button>
          </div>
        </div>
      );
    }

    // Generic structured fallback for any other section types
    return (
      <div className="space-y-4">
        {Object.entries(formData).map(([fieldKey, fieldVal]) => {
          if (typeof fieldVal === "string") {
            const isImg = fieldKey.toLowerCase().includes("image");
            if (isImg) {
              const altKey = fieldKey === "image" ? "alt" : `${fieldKey}Alt`;
              return (
                <ImageUploadField
                  key={fieldKey}
                  label={fieldKey.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase())}
                  recommendedSize={getRecommendedImageSize(fieldKey)}
                  uploadFolder={pageKey === "offers" ? "offers" : "banners"}
                  value={fieldVal}
                  altValue={String(formData[altKey] || "")}
                  onChangeUrl={(u) => updateField(fieldKey, u)}
                  onChangeAlt={(a) => updateField(altKey, a)}
                />
              );
            }
            return (
              <TextInput
                key={fieldKey}
                label={fieldKey.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase())}
                value={fieldVal}
                onChange={(v) => updateField(fieldKey, v)}
                multiline={fieldVal.length > 90 || fieldKey === "body"}
              />
            );
          }
          if (typeof fieldVal === "boolean") {
            return (
              <label key={fieldKey} className="flex min-h-[44px] items-center justify-between rounded-xl border border-slate-200 px-3 text-xs font-semibold text-[#0F2A1D]">
                <span>{fieldKey.replace(/([A-Z])/g, " $1")}</span>
                <input
                  type="checkbox"
                  checked={fieldVal}
                  onChange={(e) => updateField(fieldKey, e.target.checked)}
                />
              </label>
            );
          }
          if (Array.isArray(fieldVal)) {
            return (
              <div key={fieldKey} className="space-y-2 rounded-2xl border border-slate-200 bg-white p-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#0F2A1D] capitalize">{fieldKey}</span>
                  <button
                    type="button"
                    onClick={() => {
                      const sample =
                        typeof fieldVal[0] === "string"
                          ? "New item"
                          : fieldVal[0]
                          ? Object.fromEntries(Object.keys(fieldVal[0]).map((k) => [k, k === "rating" ? 5 : k === "sortOrder" ? fieldVal.length : ""]))
                          : { title: "New item" };
                      addListItem(fieldKey, sample);
                    }}
                    className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-slate-200 px-2.5 text-[11px] font-semibold text-[#0F2A1D]"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add
                  </button>
                </div>
                {fieldVal.map((item: any, idx: number) => (
                  <div key={idx} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-slate-600">#{idx + 1}</span>
                      <div className="flex items-center gap-1">
                        <button type="button" onClick={() => moveListItem(fieldKey, idx, -1)} className="p-1.5 text-slate-500"><ArrowUp className="h-3.5 w-3.5" /></button>
                        <button type="button" onClick={() => moveListItem(fieldKey, idx, 1)} className="p-1.5 text-slate-500"><ArrowDown className="h-3.5 w-3.5" /></button>
                        <button type="button" onClick={() => duplicateListItem(fieldKey, idx)} className="p-1.5 text-slate-500"><Copy className="h-3.5 w-3.5" /></button>
                        <button type="button" onClick={() => removeListItem(fieldKey, idx)} className="p-1.5 text-rose-600"><Trash2 className="h-3.5 w-3.5" /></button>
                      </div>
                    </div>
                    {typeof item === "string" ? (
                      <input
                        type="text"
                        value={item}
                        onChange={(e) => {
                          setDirty(true);
                          const copy = [...fieldVal];
                          copy[idx] = e.target.value;
                          updateField(fieldKey, copy);
                        }}
                        className="w-full min-h-[40px] rounded-lg border border-slate-200 bg-white px-3 text-xs"
                      />
                    ) : (
                      Object.entries(item).map(([subK, subV]) => {
                        if (subK === "id" || subK === "sortOrder") return null;
                        if (typeof subV === "string" && subK.toLowerCase().includes("image")) {
                          return (
                            <ImageUploadField
                              key={subK}
                              label={subK.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase())}
                              recommendedSize={getRecommendedImageSize(subK)}
                              uploadFolder={pageKey === "offers" ? "offers" : "banners"}
                              value={subV}
                              altValue={String(item.alt || "")}
                              onChangeUrl={(u) => updateListItem(fieldKey, idx, { [subK]: u })}
                              onChangeAlt={(a) => updateListItem(fieldKey, idx, { alt: a })}
                            />
                          );
                        }
                        if (typeof subV === "string" || typeof subV === "number") {
                          return (
                            <TextInput
                              key={subK}
                              label={subK.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase())}
                              value={String(subV)}
                              onChange={(v) =>
                                updateListItem(fieldKey, idx, {
                                  [subK]: typeof subV === "number" ? Number(v) || 0 : v,
                                })
                              }
                            />
                          );
                        }
                        return null;
                      })
                    )}
                  </div>
                ))}
              </div>
            );
          }
          return null;
        })}
      </div>
    );
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Page Header Bar */}
      <div className="rounded-2xl border border-slate-200/90 bg-gradient-to-br from-[#F7F5F3] via-white to-emerald-50/40 p-5 sm:p-6 shadow-xs">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2">
            <button
              type="button"
              onClick={handleClose}
              className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 hover:text-[#0F2A1D] transition-colors"
            >
              <ArrowLeft className="h-3 w-3" />
              <span>Back to {pageTitle || "Page"} Sections</span>
            </button>

            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-heading text-lg sm:text-xl font-bold text-[#0F2A1D]">
                Edit {section.title}
              </h2>
              <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-[#1B4D3E]">
                {section.type}
              </span>
              {dirty && (
                <span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[9px] font-bold text-amber-900">
                  Unsaved changes
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {section.versions && section.versions.length > 0 && (
              <button
                type="button"
                onClick={() => setShowVersions((v) => !v)}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-[11px] font-semibold text-[#0F2A1D] hover:bg-slate-50"
              >
                <History className="h-3 w-3" />
                <span>History</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleClose}
              className="min-h-[34px] rounded-lg border border-slate-200 bg-white px-3 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave(false)}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[#0F2A1D] bg-white px-3 text-[11px] font-semibold text-[#0F2A1D] hover:bg-slate-50"
            >
              <Save className="h-3 w-3" />
              <span>Save Draft</span>
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave(true)}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-[#0F2A1D] px-3.5 text-[11px] font-semibold text-white hover:bg-black"
            >
              <Send className="h-3 w-3" />
              <span>{saving ? "Saving..." : "Save & Publish"}</span>
            </button>
          </div>
        </div>

        {/* Version History Panel */}
        {showVersions && section.versions && (
          <div className="mt-4 pt-4 border-t border-slate-200/80 space-y-2 max-h-56 overflow-y-auto">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Saved Versions (Last 20)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {section.versions.map((ver) => (
                <div
                  key={ver.id}
                  className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                >
                  <p className="font-semibold text-[#0F2A1D] truncate">
                    {ver.createdBy || "Admin"} · {formatISTDateTime(ver.createdAt)}
                  </p>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleRestoreVersion(ver.id)}
                    className="min-h-[32px] shrink-0 rounded-lg bg-[#0F2A1D] px-3 text-[11px] font-semibold text-white"
                  >
                    Restore
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {errorMsg && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800">
          {errorMsg}
        </div>
      )}

      {savedMsg && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-900">
          {savedMsg}
        </div>
      )}

      {/* Clean Full-Width Form Layout */}
      <div className="space-y-5">
        {renderFormFields()}

        {/* Collapsible Optional Schedule Fields */}
        <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
          <button
            type="button"
            onClick={() => setShowSchedule((v) => !v)}
            className="flex w-full items-center justify-between px-4 py-3 text-[11px] font-bold text-[#0F2A1D] hover:bg-slate-50"
          >
            <span className="inline-flex items-center gap-2">
              <Calendar className="h-3.5 w-3.5 text-[#2E6F40]" />
              <span>Schedule Visibility (Optional)</span>
            </span>
            {showSchedule ? (
              <ChevronDown className="h-4 w-4 text-slate-400" />
            ) : (
              <ChevronRight className="h-4 w-4 text-slate-400" />
            )}
          </button>
          {showSchedule && (
            <div className="border-t border-slate-100 p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="space-y-1 text-xs">
                <span className="font-medium text-slate-600">Show from</span>
                <input
                  type="datetime-local"
                  value={startsAt}
                  onChange={(e) => {
                    setDirty(true);
                    setStartsAt(e.target.value);
                  }}
                  className="w-full min-h-[40px] rounded-xl border border-slate-200 bg-white px-3 text-xs"
                />
              </label>
              <label className="space-y-1 text-xs">
                <span className="font-medium text-slate-600">Show until</span>
                <input
                  type="datetime-local"
                  value={endsAt}
                  onChange={(e) => {
                    setDirty(true);
                    setEndsAt(e.target.value);
                  }}
                  className="w-full min-h-[40px] rounded-xl border border-slate-200 bg-white px-3 text-xs"
                />
              </label>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
