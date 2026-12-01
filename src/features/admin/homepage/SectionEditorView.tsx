"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Save,
  Send,
  Upload,
  Plus,
  Trash2,
  Image as ImageIcon,
  CheckCircle2,
  Film,
  Sparkles,
  Layers,
  HelpCircle,
  Star,
  ExternalLink,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";

interface SectionEditorViewProps {
  sectionKey: string;
}

// -------------------------------------------------------------
// Reusable Image Upload Component with Instant Preview
// -------------------------------------------------------------
function ImageUploadField({
  label,
  value,
  onChange,
  description,
  recommendedSize,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  description?: string;
  recommendedSize?: string;
}) {
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploading(true);
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (res.ok && data.url) {
        onChange(data.url);
      } else {
        alert(data.error || "Image upload failed");
      }
    } catch (err) {
      alert("Error uploading image");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <label className="text-xs font-semibold text-gray-700">{label}</label>
        {recommendedSize && (
          <span className="text-[10px] text-gray-400 font-mono">
            {recommendedSize}
          </span>
        )}
      </div>

      <div className="flex items-start gap-3">
        {/* Preview thumbnail */}
        {value ? (
          <div className="relative group shrink-0 h-16 w-24 rounded-lg border border-[#E8E2D9] overflow-hidden bg-[#FAF7F2] shadow-xs">
            <img
              src={value}
              alt={label}
              className="h-full w-full object-cover"
            />
            <button
              type="button"
              onClick={() => onChange("")}
              className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white text-[10px] font-bold transition-opacity"
            >
              Remove
            </button>
          </div>
        ) : (
          <div className="shrink-0 h-16 w-24 rounded-lg border border-dashed border-[#E8E2D9] flex flex-col items-center justify-center bg-[#FAF7F2] text-gray-400 text-[10px] gap-1">
            <ImageIcon className="h-4 w-4 text-gray-300" />
            <span>No image</span>
          </div>
        )}

        {/* Inputs & Upload Button */}
        <div className="flex-1 space-y-1.5">
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={value || ""}
              onChange={(e) => onChange(e.target.value)}
              placeholder="Paste image URL or click Upload"
              className="flex-1 rounded-lg border border-[#E8E2D9] bg-white px-3 py-1.5 text-xs text-[#0F2A1D] placeholder-gray-400 focus:border-[#C9A24B] focus:outline-none"
            />
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#C9A24B] bg-[#C9A24B]/10 px-3 py-1.5 text-xs font-semibold text-[#0F2A1D] hover:bg-[#C9A24B]/20 transition-colors disabled:opacity-50 shrink-0"
            >
              <Upload className="h-3.5 w-3.5 text-[#C9A24B]" />
              {uploading ? "Uploading..." : "Upload Image"}
            </button>
          </div>
          {description && (
            <p className="text-[11px] text-gray-400">{description}</p>
          )}
        </div>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// Main Section Editor Component
// -------------------------------------------------------------
export function SectionEditorView({ sectionKey }: SectionEditorViewProps) {
  const router = useRouter();
  const { success, error } = useToast();
  const [section, setSection] = useState<any>(null);
  const [content, setContent] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showJsonEditor, setShowJsonEditor] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const res = await fetch(`/api/admin/homepage/${sectionKey}`);
        const data = await res.json();
        if (data.success && data.section) {
          setSection(data.section);
          setContent(data.section.draftJson || data.section.contentJson || {});
        } else {
          error(data.error || "Section not found");
        }
      } catch (e) {
        error("Network error loading section");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [sectionKey]);

  const handleSave = async (publishNow: boolean) => {
    try {
      setSaving(true);
      const res = await fetch(`/api/admin/homepage/${sectionKey}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contentJson: content,
          draftJson: publishNow ? null : content,
          publishNow,
        }),
      });
      const data = await res.json();
      if (data.success) {
        success(publishNow ? "Section published live!" : "Draft saved!");
        if (publishNow) {
          router.push("/admin/homepage");
        }
      } else {
        error(data.error || "Failed to save");
      }
    } catch (e) {
      error("Failed to update section");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-12 text-center text-xs text-gray-500">
        Loading editor...
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-16">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#E8E2D9] pb-5">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/homepage"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E8E2D9] bg-white hover:bg-[#FAF7F2] text-[#0F2A1D] transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-serif text-2xl font-bold text-[#0F2A1D]">
                Edit {section?.name || sectionKey}
              </h1>
              <span className="rounded bg-[#C9A24B]/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#C9A24B]">
                {sectionKey}
              </span>
            </div>
            <p className="text-xs text-gray-500">
              Upload images, customize copy, and publish directly to the storefront homepage.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            variant="outline"
            onClick={() => handleSave(false)}
            disabled={saving}
            className="flex items-center gap-2 text-xs"
          >
            <Save className="h-3.5 w-3.5" />
            <span>Save Draft</span>
          </Button>
          <Button
            onClick={() => handleSave(true)}
            disabled={saving}
            className="flex items-center gap-2 bg-[#0F2A1D] text-[#FAF7F2] hover:bg-[#163827] text-xs font-semibold"
          >
            <Send className="h-3.5 w-3.5 text-[#C9A24B]" />
            <span>{saving ? "Publishing..." : "Publish Live"}</span>
          </Button>
        </div>
      </div>

      {/* Editor Body */}
      <div className="rounded-2xl border border-[#E8E2D9] bg-white p-6 shadow-sm space-y-6">
        {/* ========================================================= */}
        {/* SECTION: HERO CAROUSEL */}
        {/* ========================================================= */}
        {sectionKey === "hero" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-[#0F2A1D] uppercase tracking-wider">
                  Hero Carousel Slides
                </h3>
                <p className="text-xs text-gray-500">
                  Slides appear on top of the storefront homepage with automatic rotation.
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setContent({
                    ...content,
                    banners: [
                      ...(content.banners || []),
                      {
                        headline: "Rice Ferment Ceramide Cloud Cream",
                        subheadline: "Deep Cellular Hydration for Glass Skin",
                        image: "/images/ozelis-cloud-cream-banner.jpg",
                        mobileImage: "/images/ozelis-cloud-cream-banner.jpg",
                        link: "/products",
                        ctaText: "Discover Ritual",
                      },
                    ],
                  });
                }}
                className="flex items-center gap-1.5 text-xs font-semibold"
              >
                <Plus className="h-3.5 w-3.5 text-[#C9A24B]" /> Add Slide
              </Button>
            </div>

            <div className="space-y-4">
              {(content.banners || []).map((slide: any, idx: number) => (
                <div
                  key={idx}
                  className="p-5 rounded-xl border border-[#E8E2D9] bg-[#FAF7F2]/60 space-y-4"
                >
                  <div className="flex items-center justify-between border-b border-[#E8E2D9] pb-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#0F2A1D]">
                      Slide #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const copy = [...(content.banners || [])];
                        copy.splice(idx, 1);
                        setContent({ ...content, banners: copy });
                      }}
                      className="text-rose-600 hover:text-rose-700 text-xs font-semibold flex items-center gap-1"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Remove Slide
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-semibold text-gray-700">Headline</label>
                      <input
                        type="text"
                        value={slide.headline || ""}
                        onChange={(e) => {
                          const copy = [...content.banners];
                          copy[idx].headline = e.target.value;
                          setContent({ ...content, banners: copy });
                        }}
                        className="w-full mt-1 rounded-lg border border-[#E8E2D9] px-3 py-2 text-xs text-[#0F2A1D]"
                        placeholder="e.g. Rice Ferment Ceramide Cloud Cream"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-gray-700">Subheadline</label>
                      <input
                        type="text"
                        value={slide.subheadline || ""}
                        onChange={(e) => {
                          const copy = [...content.banners];
                          copy[idx].subheadline = e.target.value;
                          setContent({ ...content, banners: copy });
                        }}
                        className="w-full mt-1 rounded-lg border border-[#E8E2D9] px-3 py-2 text-xs text-[#0F2A1D]"
                        placeholder="e.g. Deep Cellular Hydration for Glass Skin"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-gray-700">Button CTA Text</label>
                      <input
                        type="text"
                        value={slide.ctaText || ""}
                        onChange={(e) => {
                          const copy = [...content.banners];
                          copy[idx].ctaText = e.target.value;
                          setContent({ ...content, banners: copy });
                        }}
                        className="w-full mt-1 rounded-lg border border-[#E8E2D9] px-3 py-2 text-xs text-[#0F2A1D]"
                        placeholder="e.g. Discover Ritual"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-gray-700">Target Link</label>
                      <input
                        type="text"
                        value={slide.link || slide.buttonLink || ""}
                        onChange={(e) => {
                          const copy = [...content.banners];
                          copy[idx].link = e.target.value;
                          copy[idx].buttonLink = e.target.value;
                          setContent({ ...content, banners: copy });
                        }}
                        className="w-full mt-1 rounded-lg border border-[#E8E2D9] px-3 py-2 text-xs text-[#0F2A1D]"
                        placeholder="e.g. /products/rice-ferment-ceramide-cloud-moisturizer"
                      />
                    </div>
                  </div>

                  {/* Desktop and Mobile Image Uploaders */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#E8E2D9]/70">
                    <ImageUploadField
                      label="Desktop Banner Image"
                      recommendedSize="1920 × 640 px (3:1)"
                      description="Used on desktop and wide screens."
                      value={slide.image || slide.desktopImage || ""}
                      onChange={(url) => {
                        const copy = [...content.banners];
                        copy[idx].image = url;
                        copy[idx].desktopImage = url;
                        setContent({ ...content, banners: copy });
                      }}
                    />
                    <ImageUploadField
                      label="Mobile Banner Image"
                      recommendedSize="800 × 1000 px (4:5)"
                      description="Used on mobile phones and small screens."
                      value={slide.mobileImage || ""}
                      onChange={(url) => {
                        const copy = [...content.banners];
                        copy[idx].mobileImage = url;
                        setContent({ ...content, banners: copy });
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* SECTION: PROMOTIONAL BANNERS GRID */}
        {/* ========================================================= */}
        {sectionKey === "banners" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-[#0F2A1D] uppercase tracking-wider">
                  Promotional Banner Grid (3 Cards)
                </h3>
                <p className="text-xs text-gray-500">
                  Featured campaign banners displayed in the 3-column grid on the homepage.
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  const currentCards = content.cards || content.banners || [];
                  setContent({
                    ...content,
                    cards: [
                      ...currentCards,
                      {
                        title: "New Luxury Ritual",
                        image: "/images/banners/ozelis-deep-hydration-banner.webp",
                        link: "/products",
                        label: "Featured",
                      },
                    ],
                  });
                }}
                className="flex items-center gap-1.5 text-xs font-semibold"
              >
                <Plus className="h-3.5 w-3.5 text-[#C9A24B]" /> Add Banner
              </Button>
            </div>

            <div className="space-y-4">
              {(content.cards || content.banners || []).map((card: any, idx: number) => (
                <div
                  key={idx}
                  className="p-5 rounded-xl border border-[#E8E2D9] bg-[#FAF7F2]/60 space-y-4"
                >
                  <div className="flex items-center justify-between border-b border-[#E8E2D9] pb-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#0F2A1D]">
                      Banner Card #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const copy = [...(content.cards || content.banners || [])];
                        copy.splice(idx, 1);
                        setContent({ ...content, cards: copy, banners: copy });
                      }}
                      className="text-rose-600 hover:text-rose-700 text-xs font-semibold flex items-center gap-1"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Remove Banner
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-semibold text-gray-700">Banner Title / Alt</label>
                      <input
                        type="text"
                        value={card.title || card.label || ""}
                        onChange={(e) => {
                          const copy = [...(content.cards || content.banners || [])];
                          copy[idx].title = e.target.value;
                          copy[idx].label = e.target.value;
                          setContent({ ...content, cards: copy, banners: copy });
                        }}
                        className="w-full mt-1 rounded-lg border border-[#E8E2D9] px-3 py-2 text-xs text-[#0F2A1D]"
                        placeholder="e.g. Deep Hydration - Serum & Cleanser"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-gray-700">Target Link</label>
                      <input
                        type="text"
                        value={card.link || card.url || ""}
                        onChange={(e) => {
                          const copy = [...(content.cards || content.banners || [])];
                          copy[idx].link = e.target.value;
                          copy[idx].url = e.target.value;
                          setContent({ ...content, cards: copy, banners: copy });
                        }}
                        className="w-full mt-1 rounded-lg border border-[#E8E2D9] px-3 py-2 text-xs text-[#0F2A1D]"
                        placeholder="e.g. /products/pdrn-multi-peptide-glass-skin-serum"
                      />
                    </div>
                  </div>

                  <ImageUploadField
                    label="Banner Image Upload"
                    recommendedSize="1024 × 687 px (3:2)"
                    description="Upload high-res promotional image for this banner."
                    value={card.image || card.src || ""}
                    onChange={(url) => {
                      const copy = [...(content.cards || content.banners || [])];
                      copy[idx].image = url;
                      copy[idx].src = url;
                      setContent({ ...content, cards: copy, banners: copy });
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* SECTION: BRAND STORY & VIDEO */}
        {/* ========================================================= */}
        {sectionKey === "story" && (
          <div className="space-y-5">
            <div>
              <h3 className="text-sm font-bold text-[#0F2A1D] uppercase tracking-wider">
                Brand Philosophy & Video
              </h3>
              <p className="text-xs text-gray-500">
                Narrative and featured brand video section on the homepage.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-gray-700">Headline</label>
                <input
                  type="text"
                  value={content.headline || ""}
                  onChange={(e) => setContent({ ...content, headline: e.target.value })}
                  className="w-full mt-1 rounded-lg border border-[#E8E2D9] px-3 py-2 text-xs text-[#0F2A1D]"
                  placeholder="Empowering Skin, Naturally Calibrated"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-700">Story Narrative (Paragraph)</label>
                <textarea
                  rows={4}
                  value={content.paragraph || ""}
                  onChange={(e) => setContent({ ...content, paragraph: e.target.value })}
                  className="w-full mt-1 rounded-lg border border-[#E8E2D9] px-3 py-2 text-xs text-[#0F2A1D]"
                  placeholder="Detailed brand story paragraph..."
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-700">Video URL (MP4 / WebM / CDN)</label>
                <input
                  type="text"
                  value={content.videoUrl || ""}
                  onChange={(e) => setContent({ ...content, videoUrl: e.target.value })}
                  className="w-full mt-1 rounded-lg border border-[#E8E2D9] px-3 py-2 text-xs text-[#0F2A1D]"
                  placeholder="e.g. /videos/reel-2.mp4 or https://cdn.example.com/video.mp4"
                />
              </div>

              <ImageUploadField
                label="Video Poster Image"
                recommendedSize="1200 × 800 px (4:3)"
                description="Cover image shown while the video is loading or buffering."
                value={content.posterUrl || content.image || ""}
                onChange={(url) => setContent({ ...content, posterUrl: url, image: url })}
              />
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* SECTION: SHOPPABLE VIDEO REELS */}
        {/* ========================================================= */}
        {sectionKey === "reels" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-[#0F2A1D] uppercase tracking-wider">
                  Shoppable Video Reels (BESTSELLERS)
                </h3>
                <p className="text-xs text-gray-500">
                  Interactive vertical video stories with linked products.
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setContent({
                    ...content,
                    reels: [
                      ...(content.reels || []),
                      {
                        id: `reel-${Date.now()}`,
                        title: "New Bestseller Routine",
                        videoUrl: "/videos/reel-1.mp4",
                        poster: "/images/creators/creator-1.jpg",
                        step: "01",
                        productName: "Rice Water & Amino Acid Face Wash",
                        productSlug: "rice-water-amino-acid-face-wash",
                        price: 599,
                        comparePrice: 799,
                      },
                    ],
                  });
                }}
                className="flex items-center gap-1.5 text-xs font-semibold"
              >
                <Plus className="h-3.5 w-3.5 text-[#C9A24B]" /> Add Reel
              </Button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-gray-700">Section Title</label>
                <input
                  type="text"
                  value={content.title || ""}
                  onChange={(e) => setContent({ ...content, title: e.target.value })}
                  className="w-full mt-1 rounded-lg border border-[#E8E2D9] px-3 py-2 text-xs text-[#0F2A1D]"
                  placeholder="BESTSELLERS"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-700">Section Subtitle</label>
                <input
                  type="text"
                  value={content.subtitle || ""}
                  onChange={(e) => setContent({ ...content, subtitle: e.target.value })}
                  className="w-full mt-1 rounded-lg border border-[#E8E2D9] px-3 py-2 text-xs text-[#0F2A1D]"
                  placeholder="Watch, Learn & Shop the Routine"
                />
              </div>
            </div>

            <div className="space-y-4">
              {(content.reels || []).map((reel: any, idx: number) => (
                <div
                  key={idx}
                  className="p-5 rounded-xl border border-[#E8E2D9] bg-[#FAF7F2]/60 space-y-4"
                >
                  <div className="flex items-center justify-between border-b border-[#E8E2D9] pb-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#0F2A1D]">
                      Reel #{idx + 1} - {reel.title || "Untitled"}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const copy = [...(content.reels || [])];
                        copy.splice(idx, 1);
                        setContent({ ...content, reels: copy });
                      }}
                      className="text-rose-600 hover:text-rose-700 text-xs font-semibold flex items-center gap-1"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Remove Reel
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-semibold text-gray-700">Reel Title</label>
                      <input
                        type="text"
                        value={reel.title || ""}
                        onChange={(e) => {
                          const copy = [...content.reels];
                          copy[idx].title = e.target.value;
                          setContent({ ...content, reels: copy });
                        }}
                        className="w-full mt-1 rounded-lg border border-[#E8E2D9] px-3 py-2 text-xs text-[#0F2A1D]"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-gray-700">Video URL</label>
                      <input
                        type="text"
                        value={reel.videoUrl || ""}
                        onChange={(e) => {
                          const copy = [...content.reels];
                          copy[idx].videoUrl = e.target.value;
                          setContent({ ...content, reels: copy });
                        }}
                        className="w-full mt-1 rounded-lg border border-[#E8E2D9] px-3 py-2 text-xs text-[#0F2A1D]"
                        placeholder="/videos/reel-1.mp4"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-gray-700">Linked Product Name</label>
                      <input
                        type="text"
                        value={reel.productName || ""}
                        onChange={(e) => {
                          const copy = [...content.reels];
                          copy[idx].productName = e.target.value;
                          setContent({ ...content, reels: copy });
                        }}
                        className="w-full mt-1 rounded-lg border border-[#E8E2D9] px-3 py-2 text-xs text-[#0F2A1D]"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-gray-700">Linked Product Slug</label>
                      <input
                        type="text"
                        value={reel.productSlug || ""}
                        onChange={(e) => {
                          const copy = [...content.reels];
                          copy[idx].productSlug = e.target.value;
                          setContent({ ...content, reels: copy });
                        }}
                        className="w-full mt-1 rounded-lg border border-[#E8E2D9] px-3 py-2 text-xs text-[#0F2A1D]"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-gray-700">Price (₹)</label>
                      <input
                        type="number"
                        value={reel.price || ""}
                        onChange={(e) => {
                          const copy = [...content.reels];
                          copy[idx].price = Number(e.target.value);
                          setContent({ ...content, reels: copy });
                        }}
                        className="w-full mt-1 rounded-lg border border-[#E8E2D9] px-3 py-2 text-xs text-[#0F2A1D]"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-gray-700">Compare Price (₹)</label>
                      <input
                        type="number"
                        value={reel.comparePrice || ""}
                        onChange={(e) => {
                          const copy = [...content.reels];
                          copy[idx].comparePrice = Number(e.target.value);
                          setContent({ ...content, reels: copy });
                        }}
                        className="w-full mt-1 rounded-lg border border-[#E8E2D9] px-3 py-2 text-xs text-[#0F2A1D]"
                      />
                    </div>
                  </div>

                  <ImageUploadField
                    label="Reel Poster Image"
                    recommendedSize="720 × 1280 px (9:16 Vertical)"
                    description="Vertical thumbnail preview for this reel card."
                    value={reel.poster || ""}
                    onChange={(url) => {
                      const copy = [...content.reels];
                      copy[idx].poster = url;
                      setContent({ ...content, reels: copy });
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* SECTION: 4-STEP ROUTINE PROTOCOL */}
        {/* ========================================================= */}
        {sectionKey === "routine" && (
          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-bold text-[#0F2A1D] uppercase tracking-wider">
                4-Step Routine Protocol
              </h3>
              <p className="text-xs text-gray-500">
                Educate customers on the daily skincare ritual and sequence.
              </p>
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-700">Section Title</label>
              <input
                type="text"
                value={content.title || ""}
                onChange={(e) => setContent({ ...content, title: e.target.value })}
                className="w-full mt-1 rounded-lg border border-[#E8E2D9] px-3 py-2 text-xs text-[#0F2A1D]"
                placeholder="How the 4 pieces work together"
              />
            </div>

            <div className="space-y-4">
              {(content.steps || []).map((step: any, idx: number) => (
                <div
                  key={idx}
                  className="p-5 rounded-xl border border-[#E8E2D9] bg-[#FAF7F2]/60 space-y-4"
                >
                  <div className="flex items-center justify-between border-b border-[#E8E2D9] pb-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#0F2A1D]">
                      Step {step.step || `0${idx + 1}`} - {step.title || ""}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="text-xs font-semibold text-gray-700">Step Number</label>
                      <input
                        type="text"
                        value={step.step || ""}
                        onChange={(e) => {
                          const copy = [...content.steps];
                          copy[idx].step = e.target.value;
                          setContent({ ...content, steps: copy });
                        }}
                        className="w-full mt-1 rounded-lg border border-[#E8E2D9] px-3 py-2 text-xs text-[#0F2A1D]"
                        placeholder="01"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-gray-700">Step Name</label>
                      <input
                        type="text"
                        value={step.title || ""}
                        onChange={(e) => {
                          const copy = [...content.steps];
                          copy[idx].title = e.target.value;
                          setContent({ ...content, steps: copy });
                        }}
                        className="w-full mt-1 rounded-lg border border-[#E8E2D9] px-3 py-2 text-xs text-[#0F2A1D]"
                        placeholder="Cleanse"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-gray-700">Usage Time</label>
                      <input
                        type="text"
                        value={step.time || ""}
                        onChange={(e) => {
                          const copy = [...content.steps];
                          copy[idx].time = e.target.value;
                          setContent({ ...content, steps: copy });
                        }}
                        className="w-full mt-1 rounded-lg border border-[#E8E2D9] px-3 py-2 text-xs text-[#0F2A1D]"
                        placeholder="Daily AM / PM"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-semibold text-gray-700">Product Name</label>
                      <input
                        type="text"
                        value={step.product || ""}
                        onChange={(e) => {
                          const copy = [...content.steps];
                          copy[idx].product = e.target.value;
                          setContent({ ...content, steps: copy });
                        }}
                        className="w-full mt-1 rounded-lg border border-[#E8E2D9] px-3 py-2 text-xs text-[#0F2A1D]"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-gray-700">Product Slug</label>
                      <input
                        type="text"
                        value={step.slug || ""}
                        onChange={(e) => {
                          const copy = [...content.steps];
                          copy[idx].slug = e.target.value;
                          setContent({ ...content, steps: copy });
                        }}
                        className="w-full mt-1 rounded-lg border border-[#E8E2D9] px-3 py-2 text-xs text-[#0F2A1D]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-gray-700">Description</label>
                    <textarea
                      rows={2}
                      value={step.desc || ""}
                      onChange={(e) => {
                        const copy = [...content.steps];
                        copy[idx].desc = e.target.value;
                        setContent({ ...content, steps: copy });
                      }}
                      className="w-full mt-1 rounded-lg border border-[#E8E2D9] px-3 py-2 text-xs text-[#0F2A1D]"
                    />
                  </div>

                  <ImageUploadField
                    label="Step Product Image (Optional)"
                    recommendedSize="400 × 400 px"
                    value={step.image || ""}
                    onChange={(url) => {
                      const copy = [...content.steps];
                      copy[idx].image = url;
                      setContent({ ...content, steps: copy });
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* SECTION: FREQUENTLY ASKED QUESTIONS */}
        {/* ========================================================= */}
        {sectionKey === "faq" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-[#0F2A1D] uppercase tracking-wider">
                  Frequently Asked Questions (FAQ)
                </h3>
                <p className="text-xs text-gray-500">
                  Manage accordion questions and answers displayed on the homepage.
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setContent({
                    ...content,
                    items: [
                      ...(content.items || []),
                      {
                        q: "New question here?",
                        a: "Answer here...",
                      },
                    ],
                  });
                }}
                className="flex items-center gap-1.5 text-xs font-semibold"
              >
                <Plus className="h-3.5 w-3.5 text-[#C9A24B]" /> Add FAQ
              </Button>
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-700">Section Title</label>
              <input
                type="text"
                value={content.title || ""}
                onChange={(e) => setContent({ ...content, title: e.target.value })}
                className="w-full mt-1 rounded-lg border border-[#E8E2D9] px-3 py-2 text-xs text-[#0F2A1D]"
                placeholder="Frequently Asked Questions"
              />
            </div>

            <div className="space-y-4">
              {(content.items || []).map((faq: any, idx: number) => (
                <div
                  key={idx}
                  className="p-5 rounded-xl border border-[#E8E2D9] bg-[#FAF7F2]/60 space-y-3"
                >
                  <div className="flex items-center justify-between border-b border-[#E8E2D9] pb-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#0F2A1D]">
                      Question #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const copy = [...(content.items || [])];
                        copy.splice(idx, 1);
                        setContent({ ...content, items: copy });
                      }}
                      className="text-rose-600 hover:text-rose-700 text-xs font-semibold flex items-center gap-1"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Remove Question
                    </button>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-gray-700">Question</label>
                    <input
                      type="text"
                      value={faq.q || faq.question || ""}
                      onChange={(e) => {
                        const copy = [...content.items];
                        copy[idx].q = e.target.value;
                        copy[idx].question = e.target.value;
                        setContent({ ...content, items: copy });
                      }}
                      className="w-full mt-1 rounded-lg border border-[#E8E2D9] px-3 py-2 text-xs text-[#0F2A1D]"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-gray-700">Answer</label>
                    <textarea
                      rows={3}
                      value={faq.a || faq.answer || ""}
                      onChange={(e) => {
                        const copy = [...content.items];
                        copy[idx].a = e.target.value;
                        copy[idx].answer = e.target.value;
                        setContent({ ...content, items: copy });
                      }}
                      className="w-full mt-1 rounded-lg border border-[#E8E2D9] px-3 py-2 text-xs text-[#0F2A1D]"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* SECTION: CREATOR & CUSTOMER REVIEWS */}
        {/* ========================================================= */}
        {sectionKey === "reviews" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-[#0F2A1D] uppercase tracking-wider">
                  Creator & Customer Reviews
                </h3>
                <p className="text-xs text-gray-500">
                  Carousel cards showing social proof and testimonials.
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setContent({
                    ...content,
                    reviews: [
                      ...(content.reviews || []),
                      {
                        id: `rev-${Date.now()}`,
                        creatorImage: "/images/creators/creator-1.jpg",
                        headline: "A sharp liner and a bold mascara",
                        description: "Define, lift, and add drama in seconds.",
                        productName: "Rice Ferment Ceramide Cloud Cream",
                        productSlug: "rice-ferment-ceramide-cloud-moisturizer",
                        rating: 5,
                      },
                    ],
                  });
                }}
                className="flex items-center gap-1.5 text-xs font-semibold"
              >
                <Plus className="h-3.5 w-3.5 text-[#C9A24B]" /> Add Review
              </Button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-gray-700">Section Title</label>
                <input
                  type="text"
                  value={content.title || ""}
                  onChange={(e) => setContent({ ...content, title: e.target.value })}
                  className="w-full mt-1 rounded-lg border border-[#E8E2D9] px-3 py-2 text-xs text-[#0F2A1D]"
                  placeholder="Real Tips. Honest Reviews."
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-700">Section Subtitle</label>
                <input
                  type="text"
                  value={content.subtitle || ""}
                  onChange={(e) => setContent({ ...content, subtitle: e.target.value })}
                  className="w-full mt-1 rounded-lg border border-[#E8E2D9] px-3 py-2 text-xs text-[#0F2A1D]"
                  placeholder="Discover what's worth the hype and what truly works."
                />
              </div>
            </div>

            <div className="space-y-4">
              {(content.reviews || []).map((rev: any, idx: number) => (
                <div
                  key={idx}
                  className="p-5 rounded-xl border border-[#E8E2D9] bg-[#FAF7F2]/60 space-y-4"
                >
                  <div className="flex items-center justify-between border-b border-[#E8E2D9] pb-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#0F2A1D]">
                      Review #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const copy = [...(content.reviews || [])];
                        copy.splice(idx, 1);
                        setContent({ ...content, reviews: copy });
                      }}
                      className="text-rose-600 hover:text-rose-700 text-xs font-semibold flex items-center gap-1"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Remove Review
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-semibold text-gray-700">Headline</label>
                      <input
                        type="text"
                        value={rev.headline || ""}
                        onChange={(e) => {
                          const copy = [...content.reviews];
                          copy[idx].headline = e.target.value;
                          setContent({ ...content, reviews: copy });
                        }}
                        className="w-full mt-1 rounded-lg border border-[#E8E2D9] px-3 py-2 text-xs text-[#0F2A1D]"
                        placeholder="Bold review title"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-gray-700">Rating (1 to 5 Stars)</label>
                      <input
                        type="number"
                        min={1}
                        max={5}
                        value={rev.rating || 5}
                        onChange={(e) => {
                          const copy = [...content.reviews];
                          copy[idx].rating = Number(e.target.value);
                          setContent({ ...content, reviews: copy });
                        }}
                        className="w-full mt-1 rounded-lg border border-[#E8E2D9] px-3 py-2 text-xs text-[#0F2A1D]"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-gray-700">Linked Product Name</label>
                      <input
                        type="text"
                        value={rev.productName || ""}
                        onChange={(e) => {
                          const copy = [...content.reviews];
                          copy[idx].productName = e.target.value;
                          setContent({ ...content, reviews: copy });
                        }}
                        className="w-full mt-1 rounded-lg border border-[#E8E2D9] px-3 py-2 text-xs text-[#0F2A1D]"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-gray-700">Linked Product Slug</label>
                      <input
                        type="text"
                        value={rev.productSlug || ""}
                        onChange={(e) => {
                          const copy = [...content.reviews];
                          copy[idx].productSlug = e.target.value;
                          setContent({ ...content, reviews: copy });
                        }}
                        className="w-full mt-1 rounded-lg border border-[#E8E2D9] px-3 py-2 text-xs text-[#0F2A1D]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-gray-700">Review Comment / Description</label>
                    <textarea
                      rows={2}
                      value={rev.description || rev.comment || ""}
                      onChange={(e) => {
                        const copy = [...content.reviews];
                        copy[idx].description = e.target.value;
                        copy[idx].comment = e.target.value;
                        setContent({ ...content, reviews: copy });
                      }}
                      className="w-full mt-1 rounded-lg border border-[#E8E2D9] px-3 py-2 text-xs text-[#0F2A1D]"
                    />
                  </div>

                  <ImageUploadField
                    label="Reviewer / Creator Image"
                    recommendedSize="500 × 550 px (1:1.1)"
                    description="Upload creator photo or customer avatar."
                    value={rev.creatorImage || rev.image || rev.authorImage || ""}
                    onChange={(url) => {
                      const copy = [...content.reviews];
                      copy[idx].creatorImage = url;
                      copy[idx].image = url;
                      setContent({ ...content, reviews: copy });
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* SECTION: ANNOUNCEMENT BAR */}
        {/* ========================================================= */}
        {sectionKey === "announcement" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-[#0F2A1D] uppercase tracking-wider">
                  Announcement Bar Ticker Messages
                </h3>
                <p className="text-xs text-gray-500">
                  Rotates automatically every 4 seconds at the very top of the store.
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setContent({
                    ...content,
                    messages: [
                      ...(content.messages || []),
                      "FREE SHIPPING ON ORDERS ABOVE ₹499",
                    ],
                  });
                }}
                className="flex items-center gap-1.5 text-xs font-semibold"
              >
                <Plus className="h-3.5 w-3.5 text-[#C9A24B]" /> Add Message
              </Button>
            </div>

            <div className="space-y-2">
              {(content.messages || []).map((msg: string, idx: number) => (
                <div key={idx} className="flex gap-2">
                  <input
                    type="text"
                    value={msg}
                    onChange={(e) => {
                      const copy = [...(content.messages || [])];
                      copy[idx] = e.target.value;
                      setContent({ ...content, messages: copy });
                    }}
                    className="flex-1 rounded-lg border border-[#E8E2D9] px-3 py-2 text-xs text-[#0F2A1D]"
                    placeholder={`Announcement message ${idx + 1}`}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const copy = [...(content.messages || [])];
                      copy.splice(idx, 1);
                      setContent({ ...content, messages: copy });
                    }}
                    className="px-3 text-rose-600 hover:bg-rose-50 rounded-lg text-xs font-bold"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* SECTION: HEADER & NAVIGATION */}
        {/* ========================================================= */}
        {sectionKey === "header" && (
          <div className="space-y-5">
            <div>
              <h3 className="text-sm font-bold text-[#0F2A1D] uppercase tracking-wider">
                Header & Main Navigation
              </h3>
              <p className="text-xs text-gray-500">
                Logo and main menu links.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-gray-700">Logo Text</label>
                <input
                  type="text"
                  value={content.logoText || ""}
                  onChange={(e) => setContent({ ...content, logoText: e.target.value })}
                  className="w-full mt-1 rounded-lg border border-[#E8E2D9] px-3 py-2 text-xs text-[#0F2A1D]"
                  placeholder="OZELIS"
                />
              </div>
              <ImageUploadField
                label="Custom Logo Image (Optional)"
                recommendedSize="240 × 60 px"
                value={content.logoImage || ""}
                onChange={(url) => setContent({ ...content, logoImage: url })}
              />
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* SECTION: OUR PRODUCTS GRID */}
        {/* ========================================================= */}
        {sectionKey === "products" && (
          <div className="space-y-4">
            <div>
              <h3 className="text-sm font-bold text-[#0F2A1D] uppercase tracking-wider">
                Our Products Grid Settings
              </h3>
              <p className="text-xs text-gray-500">
                Header title and view all link for the products showcase.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-gray-700">Section Title</label>
                <input
                  type="text"
                  value={content.title || ""}
                  onChange={(e) => setContent({ ...content, title: e.target.value })}
                  className="w-full mt-1 rounded-lg border border-[#E8E2D9] px-3 py-2 text-xs text-[#0F2A1D]"
                  placeholder="Our Products"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-700">View All Target Link</label>
                <input
                  type="text"
                  value={content.viewAllLink || ""}
                  onChange={(e) => setContent({ ...content, viewAllLink: e.target.value })}
                  className="w-full mt-1 rounded-lg border border-[#E8E2D9] px-3 py-2 text-xs text-[#0F2A1D]"
                  placeholder="/products"
                />
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* SECTION: SHOP BY CATEGORY */}
        {/* ========================================================= */}
        {sectionKey === "categories" && (
          <div className="space-y-4">
            <div>
              <h3 className="text-sm font-bold text-[#0F2A1D] uppercase tracking-wider">
                Shop By Category Settings
              </h3>
              <p className="text-xs text-gray-500">
                Categories themselves can also be managed directly in the Admin Categories page.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-gray-700">Section Title</label>
                <input
                  type="text"
                  value={content.title || ""}
                  onChange={(e) => setContent({ ...content, title: e.target.value })}
                  className="w-full mt-1 rounded-lg border border-[#E8E2D9] px-3 py-2 text-xs text-[#0F2A1D]"
                  placeholder="Shop by Category"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-700">Section Subtitle</label>
                <input
                  type="text"
                  value={content.subtitle || ""}
                  onChange={(e) => setContent({ ...content, subtitle: e.target.value })}
                  className="w-full mt-1 rounded-lg border border-[#E8E2D9] px-3 py-2 text-xs text-[#0F2A1D]"
                  placeholder="Targeted Formulations for Indian Skin"
                />
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* SECTION: FOOTER */}
        {/* ========================================================= */}
        {sectionKey === "footer" && (
          <div className="space-y-4">
            <div>
              <h3 className="text-sm font-bold text-[#0F2A1D] uppercase tracking-wider">
                Footer Content & About
              </h3>
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-700">About Narrative</label>
              <textarea
                rows={3}
                value={content.aboutText || ""}
                onChange={(e) => setContent({ ...content, aboutText: e.target.value })}
                className="w-full mt-1 rounded-lg border border-[#E8E2D9] px-3 py-2 text-xs text-[#0F2A1D]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-semibold text-gray-700">Support Phone</label>
                <input
                  type="text"
                  value={content.supportPhone || ""}
                  onChange={(e) => setContent({ ...content, supportPhone: e.target.value })}
                  className="w-full mt-1 rounded-lg border border-[#E8E2D9] px-3 py-2 text-xs text-[#0F2A1D]"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-700">Support Email</label>
                <input
                  type="text"
                  value={content.supportEmail || ""}
                  onChange={(e) => setContent({ ...content, supportEmail: e.target.value })}
                  className="w-full mt-1 rounded-lg border border-[#E8E2D9] px-3 py-2 text-xs text-[#0F2A1D]"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-700">Copyright Line</label>
                <input
                  type="text"
                  value={content.copyright || ""}
                  onChange={(e) => setContent({ ...content, copyright: e.target.value })}
                  className="w-full mt-1 rounded-lg border border-[#E8E2D9] px-3 py-2 text-xs text-[#0F2A1D]"
                />
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* ADVANCED RAW JSON EDITOR COLLAPSIBLE */}
        {/* ========================================================= */}
        <div className="pt-4 border-t border-[#E8E2D9]">
          <button
            type="button"
            onClick={() => setShowJsonEditor(!showJsonEditor)}
            className="flex items-center justify-between w-full text-left py-2 text-xs font-bold text-gray-600 hover:text-[#0F2A1D]"
          >
            <span className="uppercase tracking-wider">
              {showJsonEditor ? "Hide Raw JSON Payload" : "View / Edit Raw JSON Payload (Advanced)"}
            </span>
            {showJsonEditor ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>

          {showJsonEditor && (
            <div className="mt-3 space-y-2">
              <p className="text-[11px] text-gray-500">
                Directly edit the underlying JSON schema. Changes here sync with the visual fields above.
              </p>
              <textarea
                rows={12}
                value={JSON.stringify(content, null, 2)}
                onChange={(e) => {
                  try {
                    const parsed = JSON.parse(e.target.value);
                    setContent(parsed);
                  } catch (err) {
                    // let typing continue
                  }
                }}
                className="w-full font-mono text-xs p-4 rounded-xl border border-[#E8E2D9] bg-[#FAF7F2] text-[#0F2A1D] focus:border-[#C9A24B] focus:outline-none"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
