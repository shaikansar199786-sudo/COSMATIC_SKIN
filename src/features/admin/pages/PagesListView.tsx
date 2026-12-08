"use client";

import React, { useState, useEffect } from "react";
import { FileText, Save, CheckCircle2, Globe, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";

interface PageItem {
  id: string;
  slug: string;
  title: string;
  contentHtml: string;
  published: boolean;
  updatedAt: string;
}

export function PagesListView() {
  const { success, error } = useToast();
  const [pages, setPages] = useState<PageItem[]>([]);
  const [selectedPage, setSelectedPage] = useState<PageItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchPages = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/admin/pages");
      const data = await res.json();
      if (data.success) {
        setPages(data.pages);
        if (data.pages.length > 0) setSelectedPage(data.pages[0]);
      } else {
        error(data.error || "Failed to load pages");
      }
    } catch (e) {
      error("Network error fetching pages");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPages();
  }, []);

  const handleSave = async () => {
    if (!selectedPage) return;
    try {
      setSaving(true);
      const res = await fetch("/api/admin/pages", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(selectedPage),
      });
      const data = await res.json();
      if (data.success) {
        success(`${selectedPage.title} saved and updated live!`);
        fetchPages();
      } else {
        error(data.error || "Failed to save page");
      }
    } catch (err) {
      error("Network error saving page");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-gold/20 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-gold-dark" />
            <h1 className="font-heading text-lg font-bold text-ink">Content & Policy Pages</h1>
          </div>
          <p className="text-[11px] text-muted mt-1">
            Manage About, Contact, Privacy, Terms, Shipping & Refund policy pages.
          </p>
        </div>

        {selectedPage && (
          <Button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 shadow-gold"
          >
            <Save className="h-4 w-4" />
            <span>{saving ? "Saving..." : `Publish ${selectedPage.title}`}</span>
          </Button>
        )}
      </div>

      {loading ? (
        <div className="p-12 text-center text-sm text-muted">Loading pages...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          {/* Left: Page Selector Sidebar */}
          <div className="md:col-span-4 rounded-2xl border border-gold/20 bg-white p-3 shadow-soft space-y-1">
            <p className="text-[11px] font-bold uppercase tracking-wider text-bronze-dark px-3 py-2">
              Select Page ({pages.length})
            </p>
            {pages.map((p) => {
              const isActive = selectedPage?.slug === p.slug;
              return (
                <button
                  key={p.slug}
                  type="button"
                  onClick={() => setSelectedPage(p)}
                  className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-between ${
                    isActive
                      ? "bg-gold text-ink font-extrabold shadow-xs"
                      : "text-ink hover:bg-[#FAF8F5]"
                  }`}
                >
                  <span>{p.title}</span>
                  <span className="text-[10px] opacity-75">/{p.slug}</span>
                </button>
              );
            })}
          </div>

          {/* Right: Rich HTML Editor */}
          {selectedPage && (
            <div className="md:col-span-8 rounded-2xl border border-gold/20 bg-white p-6 shadow-soft space-y-4">
              <div>
                <label className="text-xs font-bold uppercase text-ink">Page Title</label>
                <input
                  type="text"
                  value={selectedPage.title}
                  onChange={(e) =>
                    setSelectedPage({ ...selectedPage, title: e.target.value })
                  }
                  className="w-full mt-1 rounded-xl border border-gold/30 px-3.5 py-2 text-sm text-ink font-semibold focus:border-gold focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold uppercase text-ink">
                  HTML Content (Sanitized)
                </label>
                <textarea
                  rows={14}
                  value={selectedPage.contentHtml}
                  onChange={(e) =>
                    setSelectedPage({ ...selectedPage, contentHtml: e.target.value })
                  }
                  className="w-full mt-1 p-4 rounded-xl border border-gold/30 font-mono text-xs text-ink bg-[#FAF7F2] focus:border-gold focus:outline-none"
                />
              </div>

              {/* Preview Box */}
              <div className="pt-4 border-t border-gold/15">
                <p className="text-xs font-bold uppercase text-bronze-dark mb-2">Live Preview</p>
                <div
                  className="prose prose-sm max-w-none p-4 rounded-xl border border-gold/20 bg-canvas"
                  dangerouslySetInnerHTML={{ __html: selectedPage.contentHtml }}
                />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

