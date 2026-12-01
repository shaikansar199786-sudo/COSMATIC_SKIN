"use client";

import React, { useState, useCallback } from "react";
import Link from "next/link";
import {
  ExternalLink,
  GripVertical,
  Eye,
  EyeOff,
  Edit,
  Send,
  RotateCcw,
  ArrowUp,
  ArrowDown,
  Save,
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
  products: Array<{ id: string; name: string; slug: string; price: number }>;
}

export function PageSectionsView({ initialPage, products }: PageSectionsViewProps) {
  const [sections, setSections] = useState<CmsSectionRecord[]>(initialPage.sections);
  const [editingSection, setEditingSection] = useState<CmsSectionRecord | null>(null);
  const [busy, setBusy] = useState(false);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const hasDraftChanges = sections.some(
    (s) => JSON.stringify(s.draftData) !== JSON.stringify(s.publishedData)
  );

  const refreshPage = useCallback(async () => {
    const res = await fetch(`/api/admin/cms/pages/${initialPage.key}`, { cache: "no-store" });
    if (res.ok) {
      const json = await res.json();
      if (json.page?.sections) {
        setSections(json.page.sections);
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

  return (
    <div className="space-y-6 pb-12">
      {/* Top Bar */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between border-b border-slate-200 pb-5">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-heading text-2xl font-bold text-[#0F2A1D]">
              {initialPage.title}
            </h1>
            <span
              className={cn(
                "rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase",
                hasDraftChanges
                  ? "bg-amber-100 text-amber-900"
                  : "bg-emerald-100 text-emerald-800"
              )}
            >
              {hasDraftChanges ? "Draft changes" : "Published"}
            </span>
          </div>
          <Link
            href={initialPage.livePath}
            target="_blank"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2E6F40] hover:underline"
          >
            <span>View live page</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={initialPage.livePath}
            target="_blank"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-[#0F2A1D] hover:bg-slate-50"
          >
            <Eye className="h-3.5 w-3.5" />
            <span>Preview</span>
          </Link>

          {hasDraftChanges && (
            <button
              type="button"
              disabled={busy}
              onClick={handleDiscardAll}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 text-xs font-semibold text-rose-700 hover:bg-rose-100"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Discard changes</span>
            </button>
          )}

          <button
            type="button"
            disabled={busy}
            onClick={refreshPage}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-[#0F2A1D] hover:bg-slate-50"
          >
            <Save className="h-3.5 w-3.5" />
            <span>Save draft</span>
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={handlePublishAll}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#0F2A1D] px-5 text-xs font-semibold text-white hover:bg-black disabled:opacity-50"
          >
            <Send className="h-3.5 w-3.5" />
            <span>Publish</span>
          </button>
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

      {/* Sections List */}
      <div className="rounded-2xl border border-slate-200 bg-white divide-y divide-slate-100 overflow-hidden">
        {sections.map((sec, idx) => {
          const isDraftDirty =
            JSON.stringify(sec.draftData) !== JSON.stringify(sec.publishedData);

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
                "flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between transition-colors hover:bg-slate-50/70",
                !sec.isVisible && "opacity-65"
              )}
            >
              <div className="flex items-start sm:items-center gap-3">
                <div className="flex items-center gap-1 pt-0.5 sm:pt-0">
                  <span
                    className="cursor-grab p-2 text-slate-400 hover:text-[#0F2A1D]"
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
                      className="p-0.5 text-slate-400 hover:text-[#0F2A1D] disabled:opacity-30"
                    >
                      <ArrowUp className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === sections.length - 1 || busy}
                      onClick={() => moveSection(idx, 1)}
                      aria-label="Move section down"
                      className="p-0.5 text-slate-400 hover:text-[#0F2A1D] disabled:opacity-30"
                    >
                      <ArrowDown className="h-3 w-3" />
                    </button>
                  </div>
                </div>

                <div className="space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-bold text-[#0F2A1D]">{sec.title}</p>
                    {isDraftDirty && (
                      <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-900">
                        Draft
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500">
                    {sec.description || `Section key: ${sec.key}`}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-center">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleToggleVisible(sec)}
                  className={cn(
                    "inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors",
                    sec.isVisible
                      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                      : "border-slate-200 bg-slate-100 text-slate-600"
                  )}
                >
                  {sec.isVisible ? (
                    <>
                      <Eye className="h-3.5 w-3.5" />
                      <span>Visible</span>
                    </>
                  ) : (
                    <>
                      <EyeOff className="h-3.5 w-3.5" />
                      <span>Hidden</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setEditingSection(sec)}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#0F2A1D] px-4 text-xs font-semibold text-white hover:bg-black"
                >
                  <Edit className="h-3.5 w-3.5" />
                  <span>Edit</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <SectionEditorDrawer
        section={editingSection}
        pageKey={initialPage.key}
        products={products}
        onClose={() => setEditingSection(null)}
        onSaved={async () => {
          await refreshPage();
          setFeedback({ type: "ok", text: "Section updated." });
        }}
      />
    </div>
  );
}

