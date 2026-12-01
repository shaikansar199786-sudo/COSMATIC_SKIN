"use client";

import React, { useState, useEffect } from "react";
import {
  X,
  Plus,
  Trash2,
  Copy,
  ArrowUp,
  ArrowDown,
  History,
  Save,
  Send,
} from "lucide-react";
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
}

interface SectionEditorDrawerProps {
  section: CmsSectionRecord | null;
  pageKey: string;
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
        <label className="text-xs font-semibold text-[#0F2A1D]">{label}</label>
        {maxLength && (
          <span className="text-[10px] text-slate-400 tabular-nums">
            {(value || "").length}/{maxLength}
          </span>
        )}
      </div>
      {helper && <p className="text-[11px] text-slate-500">{helper}</p>}
      {multiline ? (
        <textarea
          rows={4}
          maxLength={maxLength}
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full rounded-xl border border-slate-200 bg-white p-3 text-xs text-[#0F2A1D] focus:border-[#0F2A1D] focus:outline-none"
        />
      ) : (
        <input
          type="text"
          maxLength={maxLength}
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full min-h-[42px] rounded-xl border border-slate-200 bg-white px-3 text-xs text-[#0F2A1D] focus:border-[#0F2A1D] focus:outline-none"
        />
      )}
    </div>
  );
}

export function SectionEditorDrawer({
  section,
  pageKey,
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
  const [showVersions, setShowVersions] = useState(false);

  useEffect(() => {
    if (section) {
      setFormData(structuredClone(section.draftData || {}));
      setStartsAt(section.startsAt ? section.startsAt.slice(0, 16) : "");
      setEndsAt(section.endsAt ? section.endsAt.slice(0, 16) : "");
      setDirty(false);
      setErrorMsg(null);
      setShowVersions(false);
    }
  }, [section]);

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
    setFormData((prev) => ({
      ...prev,
      [listKey]: [...(prev[listKey] || []), { ...template, id: `item-${Date.now()}` }],
    }));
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
      await onSaved();
      onClose();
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

  const renderLivePreview = () => {
    if (section.type === "hero" && Array.isArray(formData.banners) && formData.banners[0]) {
      const b = formData.banners[0];
      return (
        <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-[#0F2A1D] text-white p-5">
          {b.desktopImage && (
            <img
              src={b.desktopImage}
              alt={b.desktopAlt || b.title}
              className="absolute inset-0 h-full w-full object-cover opacity-35"
            />
          )}
          <div className="relative z-10 space-y-2 max-w-md">
            {b.badge && (
              <span className="inline-block rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-semibold">
                {b.badge}
              </span>
            )}
            <p className="text-lg font-bold leading-snug">{b.title || "Banner Title"}</p>
            <p className="text-xs text-white/85">{b.subtitle}</p>
            <span className="inline-block rounded-lg bg-white px-3 py-1.5 text-[11px] font-bold text-[#0F2A1D]">
              {b.buttonText || "Shop Now"}
            </span>
          </div>
        </div>
      );
    }

    return (
      <div className="rounded-xl border border-slate-200 bg-[#F7F5F3] p-4 space-y-1">
        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
          Live Preview
        </p>
        <p className="text-sm font-bold text-[#0F2A1D]">
          {formData.heading || section.title}
        </p>
        {(formData.subheading || formData.intro || formData.introText || formData.tagline) && (
          <p className="text-xs text-slate-600">
            {formData.subheading || formData.intro || formData.introText || formData.tagline}
          </p>
        )}
      </div>
    );
  };

  const renderFormFields = () => {
    const t = section.type;

    if (t === "announcement") {
      const items = formData.messages || [];
      return (
        <div className="space-y-3">
          {items.map((item: any, idx: number) => (
            <div key={item.id || idx} className="rounded-xl border border-slate-200 p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#0F2A1D]">Message #{idx + 1}</span>
                <div className="flex items-center gap-1">
                  <button type="button" onClick={() => moveListItem("messages", idx, -1)} className="p-2 text-slate-500"><ArrowUp className="h-3.5 w-3.5" /></button>
                  <button type="button" onClick={() => moveListItem("messages", idx, 1)} className="p-2 text-slate-500"><ArrowDown className="h-3.5 w-3.5" /></button>
                  <button type="button" onClick={() => duplicateListItem("messages", idx)} className="p-2 text-slate-500"><Copy className="h-3.5 w-3.5" /></button>
                  <button type="button" onClick={() => removeListItem("messages", idx)} className="p-2 text-rose-600"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              </div>
              <TextInput
                label="Announcement text (shown at top of site)"
                maxLength={160}
                value={item.text}
                onChange={(v) => updateListItem("messages", idx, { text: v })}
              />
              <TextInput
                label="Optional link URL"
                maxLength={300}
                value={item.link || ""}
                onChange={(v) => updateListItem("messages", idx, { link: v })}
              />
            </div>
          ))}
          <button
            type="button"
            onClick={() => addListItem("messages", { text: "New offer announcement", link: "/products" })}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-200 px-4 text-xs font-semibold text-[#0F2A1D]"
          >
            <Plus className="h-4 w-4" /> Add Announcement
          </button>
        </div>
      );
    }

    if (t === "hero") {
      const banners = formData.banners || [];
      return (
        <div className="space-y-4">
          {banners.map((b: any, idx: number) => (
            <div key={b.id || idx} className="rounded-xl border border-slate-200 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#0F2A1D]">Banner #{idx + 1}</span>
                <div className="flex items-center gap-1">
                  <button type="button" onClick={() => moveListItem("banners", idx, -1)} className="p-2 text-slate-500"><ArrowUp className="h-3.5 w-3.5" /></button>
                  <button type="button" onClick={() => moveListItem("banners", idx, 1)} className="p-2 text-slate-500"><ArrowDown className="h-3.5 w-3.5" /></button>
                  <button type="button" onClick={() => duplicateListItem("banners", idx)} className="p-2 text-slate-500"><Copy className="h-3.5 w-3.5" /></button>
                  {banners.length > 1 && (
                    <button type="button" onClick={() => removeListItem("banners", idx)} className="p-2 text-rose-600"><Trash2 className="h-3.5 w-3.5" /></button>
                  )}
                </div>
              </div>
              <TextInput label="Banner title" maxLength={120} value={b.title} onChange={(v) => updateListItem("banners", idx, { title: v })} />
              <TextInput label="Subtitle" maxLength={260} value={b.subtitle} onChange={(v) => updateListItem("banners", idx, { subtitle: v })} multiline />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <TextInput label="Button text (shown on the banner)" maxLength={40} value={b.buttonText} onChange={(v) => updateListItem("banners", idx, { buttonText: v })} />
                <TextInput label="Button link" maxLength={300} value={b.link} onChange={(v) => updateListItem("banners", idx, { link: v })} />
              </div>
              <ImageUploadField
                label="Desktop Banner Image"
                hint="Upload 1600×700 px, WebP or JPG"
                value={b.desktopImage || ""}
                altValue={b.desktopAlt || ""}
                onChangeUrl={(url) => updateListItem("banners", idx, { desktopImage: url })}
                onChangeAlt={(alt) => updateListItem("banners", idx, { desktopAlt: alt })}
              />
              <ImageUploadField
                label="Mobile Banner Image (optional)"
                hint="Upload 800×1000 px, WebP or JPG"
                value={b.mobileImage || ""}
                altValue={b.mobileAlt || ""}
                requiredAlt={false}
                onChangeUrl={(url) => updateListItem("banners", idx, { mobileImage: url })}
                onChangeAlt={(alt) => updateListItem("banners", idx, { mobileAlt: alt })}
              />
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              addListItem("banners", {
                title: "New Seasonal Ritual",
                subtitle: "Botanical care crafted for daily balance.",
                badge: "New",
                buttonText: "Shop Now",
                link: "/products",
                desktopImage: "/images/hero/ozelis-hero-desktop.webp",
                desktopAlt: "OZELIS skincare banner",
                mobileImage: "",
                mobileAlt: "",
                sortOrder: banners.length,
              })
            }
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-200 px-4 text-xs font-semibold text-[#0F2A1D]"
          >
            <Plus className="h-4 w-4" /> Add Banner Slide
          </button>
        </div>
      );
    }

    if (t === "products" || t === "combo" || t === "bestsellers") {
      const selectedSlugs: string[] = formData.productSlugs || [];
      return (
        <div className="space-y-4">
          <TextInput label="Section heading" maxLength={100} value={formData.heading} onChange={(v) => updateField("heading", v)} />
          <TextInput label="Subheading" maxLength={240} value={formData.subheading} onChange={(v) => updateField("subheading", v)} />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <TextInput label="Button text" maxLength={50} value={formData.ctaLabel} onChange={(v) => updateField("ctaLabel", v)} />
            <TextInput label="Button link" maxLength={300} value={formData.ctaLink} onChange={(v) => updateField("ctaLink", v)} />
          </div>
          <div className="space-y-2 rounded-xl border border-slate-200 p-3">
            <label className="text-xs font-semibold text-[#0F2A1D]">Which products appear?</label>
            <select
              value={formData.mode || "automatic"}
              onChange={(e) => updateField("mode", e.target.value)}
              className="w-full min-h-[42px] rounded-lg border border-slate-200 px-3 text-xs"
            >
              <option value="automatic">Automatic (show active published products)</option>
              <option value="manual">Choose specific products</option>
            </select>

            {formData.mode === "manual" && (
              <div className="mt-2 max-h-48 overflow-y-auto space-y-1.5 pt-2 border-t border-slate-100">
                {products.map((p) => {
                  const checked = selectedSlugs.includes(p.slug);
                  return (
                    <label key={p.id} className="flex items-center gap-2 text-xs text-[#0F2A1D] min-h-[36px]">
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
                      <span>{p.name}</span>
                      <span className="text-slate-400">(₹{p.price})</span>
                    </label>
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
        <div className="space-y-4">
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
          <TextInput label="Section heading" maxLength={120} value={formData.heading} onChange={(v) => updateField("heading", v)} />
          <TextInput label="Subheading" maxLength={240} value={formData.subheading} onChange={(v) => updateField("subheading", v)} />
          {items.map((item: any, idx: number) => (
            <div key={item.id || idx} className="rounded-xl border border-slate-200 p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#0F2A1D]">Question #{idx + 1}</span>
                <div className="flex items-center gap-1">
                  <button type="button" onClick={() => moveListItem("items", idx, -1)} className="p-2 text-slate-500"><ArrowUp className="h-3.5 w-3.5" /></button>
                  <button type="button" onClick={() => moveListItem("items", idx, 1)} className="p-2 text-slate-500"><ArrowDown className="h-3.5 w-3.5" /></button>
                  <button type="button" onClick={() => duplicateListItem("items", idx)} className="p-2 text-slate-500"><Copy className="h-3.5 w-3.5" /></button>
                  <button type="button" onClick={() => removeListItem("items", idx)} className="p-2 text-rose-600"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              </div>
              <TextInput label="Question" maxLength={200} value={item.question} onChange={(v) => updateListItem("items", idx, { question: v })} />
              <TextInput label="Answer" maxLength={1000} value={item.answer} onChange={(v) => updateListItem("items", idx, { answer: v })} multiline />
            </div>
          ))}
          <button
            type="button"
            onClick={() => addListItem("items", { question: "New question?", answer: "Answer here." })}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-200 px-4 text-xs font-semibold text-[#0F2A1D]"
          >
            <Plus className="h-4 w-4" /> Add FAQ
          </button>
        </div>
      );
    }

    // Generic structured fallback for all other section types (categories, story, routine, reviews, newsletter, about_*, contact_info, products_config, checkout_config, wallet_config, header_nav, footer_layout)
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
                  label={fieldKey}
                  hint="Upload 800×1000 px, WebP or JPG"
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
              <div key={fieldKey} className="space-y-2 rounded-xl border border-slate-200 p-3">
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
                  <div key={idx} className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 space-y-2">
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
                              label={subK}
                              hint="Upload 800×1000 px, WebP or JPG"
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
                              label={subK}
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
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="fixed inset-0 bg-black/40 backdrop-blur-xs" onClick={handleClose} />
      <div className="relative z-10 flex h-full w-full md:max-w-2xl flex-col bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h3 className="text-base font-bold text-[#0F2A1D]">{section.title}</h3>
            {section.description && (
              <p className="text-xs text-slate-500">{section.description}</p>
            )}
          </div>
          <div className="flex items-center gap-2">
            {section.versions && section.versions.length > 0 && (
              <button
                type="button"
                onClick={() => setShowVersions((v) => !v)}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-200 px-3 text-xs font-semibold text-[#0F2A1D] hover:bg-slate-50"
              >
                <History className="h-3.5 w-3.5" />
                <span>Restore previous version</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close editor"
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Version History Dropdown */}
        {showVersions && section.versions && (
          <div className="border-b border-slate-200 bg-slate-50 px-5 py-3 max-h-52 overflow-y-auto space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Saved Versions (Last 20)
            </p>
            {section.versions.map((ver) => (
              <div
                key={ver.id}
                className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
              >
                <div>
                  <p className="font-semibold text-[#0F2A1D]">
                    {ver.createdBy || "Admin"} · {formatISTDateTime(ver.createdAt)}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleRestoreVersion(ver.id)}
                  className="min-h-[36px] rounded-lg bg-[#0F2A1D] px-3 text-[11px] font-semibold text-white"
                >
                  Restore
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {renderLivePreview()}

          {errorMsg && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800">
              {errorMsg}
            </div>
          )}

          {renderFormFields()}

          {/* Optional Schedule Fields */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-3">
            <p className="text-xs font-bold text-[#0F2A1D]">Schedule (Optional)</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="space-y-1 text-xs">
                <span className="text-slate-600">Show from</span>
                <input
                  type="datetime-local"
                  value={startsAt}
                  onChange={(e) => {
                    setDirty(true);
                    setStartsAt(e.target.value);
                  }}
                  className="w-full min-h-[40px] rounded-lg border border-slate-200 bg-white px-3 text-xs"
                />
              </label>
              <label className="space-y-1 text-xs">
                <span className="text-slate-600">Show until</span>
                <input
                  type="datetime-local"
                  value={endsAt}
                  onChange={(e) => {
                    setDirty(true);
                    setEndsAt(e.target.value);
                  }}
                  className="w-full min-h-[40px] rounded-lg border border-slate-200 bg-white px-3 text-xs"
                />
              </label>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-200 bg-white px-5 py-4">
          <button
            type="button"
            onClick={handleClose}
            className="min-h-[44px] rounded-xl border border-slate-200 px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave(false)}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#0F2A1D] bg-white px-4 text-xs font-semibold text-[#0F2A1D] hover:bg-slate-50"
          >
            <Save className="h-3.5 w-3.5" />
            <span>Save Draft</span>
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave(true)}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#0F2A1D] px-5 text-xs font-semibold text-white hover:bg-black"
          >
            <Send className="h-3.5 w-3.5" />
            <span>{saving ? "Saving..." : "Save & Publish"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

