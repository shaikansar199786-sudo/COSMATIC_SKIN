"use client";

import React, { useState, useCallback } from "react";
import Link from "next/link";
import {
  GripVertical,
  Eye,
  EyeOff,
  Edit,
  Send,
  RotateCcw,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  Sparkles,
  Image as ImageIcon,
  Layers,
  Megaphone,
  ShoppingBag,
  HelpCircle,
  MessageSquareQuote,
  Mail,
  BookOpen,
  ListChecks,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { SectionEditorDrawer, type CmsSectionRecord } from "./SectionEditorDrawer";

interface PageSectionsViewProps {
  initialPage: {
    id: string;
    key: string;
    title: string;
    livePath: string;
    sections: CmsSectionRecord[];
  };
  products: Array<{ id: string; name: string; slug: string; price: number; image?: string }>;
}

const SECTION_META: Record<
  string,
  {
    label: string;
    badgeClass: string;
    icon: React.ComponentType<{ className?: string }>;
    imageSize?: string;
  }
> = {
  announcement: {
    label: "Announcement",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
    icon: Megaphone,
  },
  hero: {
    label: "Hero Banner",
    badgeClass: "bg-emerald-50 text-emerald-800 border-emerald-200",
    icon: Sparkles,
    imageSize: "Desktop 1600×700 px · Mobile 800×1000 px",
  },
  categories: {
    label: "Categories",
    badgeClass: "bg-teal-50 text-teal-800 border-teal-200",
    icon: Layers,
    imageSize: "600×600 px (1:1 Square)",
  },
  products: {
    label: "Products",
    badgeClass: "bg-sky-50 text-sky-800 border-sky-200",
    icon: ShoppingBag,
  },
  combo: {
    label: "Combo Sets",
    badgeClass: "bg-indigo-50 text-indigo-800 border-indigo-200",
    icon: ShoppingBag,
  },
  bestsellers: {
    label: "Bestsellers",
    badgeClass: "bg-violet-50 text-violet-800 border-violet-200",
    icon: Sparkles,
  },
  story: {
    label: "Brand Story",
    badgeClass: "bg-rose-50 text-rose-800 border-rose-200",
    icon: BookOpen,
    imageSize: "800×1000 px (4:5 Portrait)",
  },
  routine: {
    label: "4-Step Routine",
    badgeClass: "bg-emerald-50 text-emerald-800 border-emerald-200",
    icon: ListChecks,
    imageSize: "800×800 px (1:1 Square)",
  },
  faq: {
    label: "FAQ",
    badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
    icon: HelpCircle,
  },
  reviews: {
    label: "Reviews",
    badgeClass: "bg-orange-50 text-orange-800 border-orange-200",
    icon: MessageSquareQuote,
  },
  newsletter: {
    label: "Newsletter",
    badgeClass: "bg-lime-50 text-lime-800 border-lime-200",
    icon: Mail,
  },
};

function getSectionThumbnail(sec: CmsSectionRecord): string | null {
  const d = sec.draftData || {};
  if (sec.type === "hero" && Array.isArray(d.banners) && d.banners[0]?.desktopImage) {
    return d.banners[0].desktopImage;
  }
  if (sec.type === "categories" && Array.isArray(d.items) && d.items[0]?.image) {
    return d.items[0].image;
  }
  if (sec.type === "combo" && Array.isArray(d.combos) && d.combos[0]?.image) {
    return d.combos[0].image;
  }
  if (sec.type === "bestsellers" && Array.isArray(d.reels) && (d.reels[0]?.poster || d.reels[0]?.productImage)) {
    return d.reels[0].poster || d.reels[0].productImage;
  }
  if (sec.type === "routine" && Array.isArray(d.steps) && d.steps[0]?.image) {
    return d.steps[0].image;
  }
  if (sec.type === "reviews" && Array.isArray(d.items) && d.items[0]?.creatorImage) {
    return d.items[0].creatorImage;
  }
  if (typeof d.image === "string" && d.image) {
    return d.image;
  }
  return null;
}

export function PageSectionsView({ initialPage, products }: PageSectionsViewProps) {
  const [sections, setSections] = useState<CmsSectionRecord[]>(initialPage.sections);
  const [editingSection, setEditingSection] = useState<CmsSectionRecord | null>(null);
  const [busy, setBusy] = useState(false);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const draftCount = sections.filter(
    (s) => JSON.stringify(s.draftData) !== JSON.stringify(s.publishedData)
  ).length;
  const hasDraftChanges = draftCount > 0;

  const refreshPage = useCallback(async () => {
    const res = await fetch(`/api/admin/cms/pages/${initialPage.key}`, { cache: "no-store" });
    if (res.ok) {
      const json = await res.json();
      if (json.page?.sections) {
        setSections(json.page.sections);
        setEditingSection((prev) =>
          prev
            ? json.page.sections.find((s: CmsSectionRecord) => s.id === prev.id) || prev
            : null
        );
      }
    }
  }, [initialPage.key]);

  const handleToggleVisible = async (sec: CmsSectionRecord) => {
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/cms/pages/${initialPage.key}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "TOGGLE_VISIBILITY",
          sectionId: sec.id,
          isVisible: !sec.isVisible,
        }),
      });
      if (res.ok) {
        await refreshPage();
        setFeedback({
          type: "ok",
          text: `${sec.title} is now ${!sec.isVisible ? "visible" : "hidden"} on the live site.`,
        });
      }
    } finally {
      setBusy(false);
    }
  };

  const persistOrder = async (nextList: CmsSectionRecord[]) => {
    setSections(nextList);
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/cms/pages/${initialPage.key}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "REORDER",
          orderedIds: nextList.map((s) => s.id),
        }),
      });
      if (res.ok) {
        setFeedback({ type: "ok", text: "Section order updated." });
      }
    } finally {
      setBusy(false);
    }
  };

  const moveSection = async (idx: number, dir: -1 | 1) => {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= sections.length) return;
    const copy = [...sections];
    [copy[idx], copy[nextIdx]] = [copy[nextIdx], copy[idx]];
    await persistOrder(copy);
  };

  const handlePublishAll = async () => {
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/cms/pages/${initialPage.key}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "PUBLISH_ALL" }),
      });
      if (res.ok) {
        await refreshPage();
        try {
          if (typeof BroadcastChannel !== "undefined") {
            const ch = new BroadcastChannel("ozelis-cms-sync");
            ch.postMessage({ type: "refresh", ts: Date.now() });
            ch.close();
          }
          localStorage.setItem("ozelis-cms-updated", String(Date.now()));
        } catch {}
        setFeedback({ type: "ok", text: "All changes published to the live storefront." });
      } else {
        setFeedback({ type: "err", text: "Failed to publish changes." });
      }
    } finally {
      setBusy(false);
    }
  };

  const handleDiscardAll = async () => {
    if (!confirm("Discard all unpublished draft changes on this page?")) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/cms/pages/${initialPage.key}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "DISCARD_ALL" }),
      });
      if (res.ok) {
        await refreshPage();
        setFeedback({ type: "ok", text: "Unpublished drafts discarded." });
      }
    } finally {
      setBusy(false);
    }
  };

  if (editingSection) {
    return (
      <SectionEditorDrawer
        section={editingSection}
        pageKey={initialPage.key}
        pageTitle={initialPage.title}
        products={products}
        onClose={() => setEditingSection(null)}
        onSaved={async () => {
          await refreshPage();
          setFeedback({ type: "ok", text: "Section updated." });
        }}
      />
    );
  }

  return (
    <div className="space-y-5 pb-12">
      {/* Creative Simple Header Card */}
      <div className="rounded-2xl border border-slate-200/90 bg-gradient-to-br from-[#F7F5F3] via-white to-emerald-50/40 p-5 sm:p-6 shadow-xs">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2">
            <Link
              href="/admin/pages"
              className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 hover:text-[#0F2A1D] transition-colors"
            >
              <ArrowLeft className="h-3 w-3" />
              <span>All Pages</span>
            </Link>

            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-heading text-lg sm:text-xl font-bold text-[#0F2A1D]">
                {initialPage.title} Page
              </h1>
              <span
                className={cn(
                  "rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide border",
                  hasDraftChanges
                    ? "border-amber-200 bg-amber-50 text-amber-900"
                    : "border-emerald-200 bg-emerald-50 text-emerald-800"
                )}
              >
                {hasDraftChanges ? `${draftCount} Draft${draftCount > 1 ? "s" : ""}` : "Live & Published"}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={initialPage.livePath}
              target="_blank"
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-[11px] font-semibold text-[#0F2A1D] shadow-2xs transition-colors hover:bg-slate-50"
            >
              <Eye className="h-3 w-3" />
              <span>Preview Live</span>
            </Link>

            {hasDraftChanges && (
              <button
                type="button"
                disabled={busy}
                onClick={handleDiscardAll}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 text-[11px] font-semibold text-rose-700 transition-colors hover:bg-rose-100"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Discard Drafts</span>
              </button>
            )}

            <button
              type="button"
              disabled={busy}
              onClick={handlePublishAll}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-[#0F2A1D] px-3.5 text-[11px] font-semibold text-white shadow-xs transition-colors hover:bg-black disabled:opacity-50"
            >
              <Send className="h-3 w-3" />
              <span>{hasDraftChanges ? "Publish All Changes" : "Publish"}</span>
            </button>
          </div>
        </div>
      </div>

      {feedback && (
        <div
          className={cn(
            "rounded-xl border px-4 py-3 text-xs font-medium",
            feedback.type === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-900"
              : "border-rose-200 bg-rose-50 text-rose-800"
          )}
        >
          {feedback.text}
        </div>
      )}

      {/* Simple & Visual Section Cards */}
      <div className="space-y-2.5">
        {sections.map((sec, idx) => {
          const isDraftDirty =
            JSON.stringify(sec.draftData) !== JSON.stringify(sec.publishedData);
          const meta = SECTION_META[sec.type] || {
            label: sec.type,
            badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
            icon: Layers,
          };
          const Icon = meta.icon;
          const thumb = getSectionThumbnail(sec);

          return (
            <div
              key={sec.id}
              draggable
              onDragStart={() => setDragIdx(idx)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={async () => {
                if (dragIdx === null || dragIdx === idx) return;
                const copy = [...sections];
                const [moved] = copy.splice(dragIdx, 1);
                copy.splice(idx, 0, moved);
                setDragIdx(null);
                await persistOrder(copy);
              }}
              className={cn(
                "group flex flex-col gap-3 rounded-xl border bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between transition-all hover:border-emerald-300/80 hover:shadow-xs",
                dragIdx === idx ? "border-[#0F2A1D] ring-2 ring-[#0F2A1D]/15" : "border-slate-200/90",
                !sec.isVisible && "opacity-60 bg-slate-50/60"
              )}
            >
              <div className="flex items-center gap-3 min-w-0">
                {/* Drag + Step Controls */}
                <div className="flex items-center gap-1 shrink-0">
                  <span
                    className="cursor-grab rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-[#0F2A1D]"
                    title="Drag to reorder"
                  >
                    <GripVertical className="h-4 w-4" />
                  </span>
                  <div className="flex flex-col">
                    <button
                      type="button"
                      disabled={idx === 0 || busy}
                      onClick={() => moveSection(idx, -1)}
                      aria-label="Move section up"
                      className="p-0.5 text-slate-400 hover:text-[#0F2A1D] disabled:opacity-25"
                    >
                      <ArrowUp className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === sections.length - 1 || busy}
                      onClick={() => moveSection(idx, 1)}
                      aria-label="Move section down"
                      className="p-0.5 text-slate-400 hover:text-[#0F2A1D] disabled:opacity-25"
                    >
                      <ArrowDown className="h-3 w-3" />
                    </button>
                  </div>
                </div>

                {/* Uniform Square Order Number or Thumbnail */}
                {thumb ? (
                  <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                    <img
                      src={thumb}
                      alt={sec.title}
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute bottom-0.5 right-0.5 rounded bg-black/70 px-1 text-[8px] font-bold text-white tabular-nums">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                  </div>
                ) : (
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-[#F7F5F3] text-[11px] font-bold text-[#0F2A1D] tabular-nums">
                    {String(idx + 1).padStart(2, "0")}
                  </div>
                )}

                {/* Title, Badges, Image Size */}
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-xs font-bold text-[#0F2A1D]">{sec.title}</p>

                    <span
                      className={cn(
                        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[9px] font-semibold",
                        meta.badgeClass
                      )}
                    >
                      <Icon className="h-2.5 w-2.5" />
                      <span>{meta.label}</span>
                    </span>

                    {isDraftDirty && (
                      <span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[9px] font-bold text-amber-900">
                        Unpublished Draft
                      </span>
                    )}
                  </div>

                  {meta.imageSize && (
                    <p className="inline-flex items-center gap-1 text-[10px] font-medium text-[#2E6F40]">
                      <ImageIcon className="h-2.5 w-2.5 shrink-0" />
                      <span>Image: {meta.imageSize}</span>
                    </p>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleToggleVisible(sec)}
                  className={cn(
                    "inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border px-2.5 text-[11px] font-semibold transition-colors",
                    sec.isVisible
                      ? "border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100/70"
                      : "border-slate-200 bg-slate-100 text-slate-600 hover:bg-slate-200/70"
                  )}
                >
                  {sec.isVisible ? (
                    <>
                      <Eye className="h-3 w-3" />
                      <span>Visible</span>
                    </>
                  ) : (
                    <>
                      <EyeOff className="h-3 w-3" />
                      <span>Hidden</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setEditingSection(sec)}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-[#0F2A1D] px-3 text-[11px] font-semibold text-white transition-colors hover:bg-black"
                >
                  <Edit className="h-3 w-3" />
                  <span>Edit</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
