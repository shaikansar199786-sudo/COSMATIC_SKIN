"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  GripVertical,
  Eye,
  EyeOff,
  Edit,
  ArrowUp,
  ArrowDown,
  Save,
  Send,
  ExternalLink,
  Layers,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";

interface HomepageSectionItem {
  id: string;
  key: string;
  name: string;
  type: string;
  isVisible: boolean;
  sortOrder: number;
  draftJson: any;
  contentJson: any;
  updatedAt: string;
}

export function HomepageListView() {
  const { success, error } = useToast();
  const [sections, setSections] = useState<HomepageSectionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchSections = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/admin/homepage");
      const data = await res.json();
      if (data.success) {
        setSections(data.sections);
      } else {
        error(data.error || "Failed to load sections");
      }
    } catch (err: any) {
      error("Network error fetching homepage sections");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSections();
  }, []);

  const moveSection = (index: number, direction: "up" | "down") => {
    const targetIdx = direction === "up" ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= sections.length) return;

    const newSections = [...sections];
    const temp = newSections[index];
    newSections[index] = newSections[targetIdx];
    newSections[targetIdx] = temp;

    setSections(newSections);
  };

  const handleSaveOrder = async () => {
    try {
      setSaving(true);
      const res = await fetch("/api/admin/homepage", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "reorder",
          sections: sections.map((s, idx) => ({ id: s.id, sortOrder: idx + 1 })),
        }),
      });
      const data = await res.json();
      if (data.success) {
        success("Homepage sections reordered and published!");
      } else {
        error(data.error || "Failed to save order");
      }
    } catch (err: any) {
      error("Network error saving order");
    } finally {
      setSaving(false);
    }
  };

  const toggleVisibility = async (key: string, currentVal: boolean) => {
    try {
      const res = await fetch("/api/admin/homepage", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "toggle-visibility",
          key,
          isVisible: !currentVal,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setSections((prev) =>
          prev.map((s) => (s.key === key ? { ...s, isVisible: !currentVal } : s))
        );
        success(`Section ${!currentVal ? "visible" : "hidden"} on homepage!`);
      }
    } catch (err) {
      error("Failed to update visibility");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-gold/20 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <Layers className="h-6 w-6 text-gold-dark" />
            <h1 className="font-heading text-2xl font-bold text-ink">Homepage Builder</h1>
          </div>
          <p className="text-xs text-muted mt-1">
            Reorder, toggle, and customize live sections of the OZELIS luxury storefront.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gold/30 bg-white text-xs font-semibold text-ink hover:bg-gold/10 transition-all shadow-xs"
          >
            <span>Live Store</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
          <Button
            onClick={handleSaveOrder}
            disabled={saving}
            className="flex items-center gap-2 shadow-gold"
          >
            <Save className="h-4 w-4" />
            <span>{saving ? "Publishing..." : "Publish Section Order"}</span>
          </Button>
        </div>
      </div>

      {/* Sections Table */}
      <div className="rounded-2xl border border-gold/20 bg-white overflow-hidden shadow-soft">
        <div className="px-5 py-4 border-b border-gold/15 bg-[#FAF7F2] flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-bronze-dark">
            Homepage Structure ({sections.length} Sections)
          </span>
          <span className="text-[11px] text-muted">
            Drag or use arrows to adjust sequence
          </span>
        </div>

        {loading ? (
          <div className="p-12 text-center text-sm text-muted">
            Loading homepage configuration...
          </div>
        ) : (
          <div className="divide-y divide-gold/10">
            {sections.map((sec, idx) => (
              <div
                key={sec.id}
                className="flex items-center justify-between p-4 hover:bg-[#FAF8F5] transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveSection(idx, "up")}
                      className="p-1 text-ink/50 hover:text-ink disabled:opacity-20 hover:bg-gold/15 rounded"
                      title="Move up"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === sections.length - 1}
                      onClick={() => moveSection(idx, "down")}
                      className="p-1 text-ink/50 hover:text-ink disabled:opacity-20 hover:bg-gold/15 rounded"
                      title="Move down"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gold/20 text-[11px] font-bold text-ink">
                    {idx + 1}
                  </span>

                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-bold text-ink">{sec.name || sec.key}</p>
                      <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-gold/15 text-bronze-dark border border-gold/30">
                        {sec.type}
                      </span>
                      {sec.draftJson && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                          Draft Pending
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-muted">Key: {sec.key}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleVisibility(sec.key, sec.isVisible)}
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border transition-all ${
                      sec.isVisible
                        ? "bg-moss/10 text-moss border-moss/30 hover:bg-moss/20"
                        : "bg-red-50 text-red-600 border-red-200 hover:bg-red-100"
                    }`}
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

                  <Link
                    href={`/admin/homepage/${sec.key}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gold/40 bg-white hover:bg-gold hover:text-ink text-xs font-bold transition-all shadow-xs"
                  >
                    <Edit className="h-3.5 w-3.5" />
                    <span>Customize</span>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

