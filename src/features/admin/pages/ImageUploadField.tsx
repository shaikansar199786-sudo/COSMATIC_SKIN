"use client";

import React, { useState } from "react";
import { Upload, Image as ImageIcon, X, Check } from "lucide-react";

interface MediaItem {
  id: string;
  url: string;
  alt: string;
  width?: number | null;
  height?: number | null;
}

interface ImageUploadFieldProps {
  label: string;
  hint?: string;
  value: string;
  altValue: string;
  onChangeUrl: (url: string) => void;
  onChangeAlt: (alt: string) => void;
  requiredAlt?: boolean;
}

export function ImageUploadField({
  label,
  hint = "Recommended WebP or JPG",
  value,
  altValue,
  onChangeUrl,
  onChangeAlt,
  requiredAlt = true,
}: ImageUploadFieldProps) {
  const [uploading, setUploading] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [mediaList, setMediaList] = useState<MediaItem[]>([]);
  const [loadingMedia, setLoadingMedia] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("alt", altValue || file.name.replace(/\.[^.]+$/, ""));
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const json = await res.json();
      if (res.ok && json.url) {
        onChangeUrl(json.url);
        if (!altValue && json.media?.alt) {
          onChangeAlt(json.media.alt);
        }
      } else {
        setUploadError(json.error || "Upload failed");
      }
    } catch {
      setUploadError("Network error uploading image.");
    } finally {
      setUploading(false);
    }
  };

  const openPicker = async () => {
    setPickerOpen(true);
    setLoadingMedia(true);
    try {
      const res = await fetch("/api/admin/media");
      const json = await res.json();
      if (res.ok && Array.isArray(json.media)) {
        setMediaList(json.media);
      }
    } finally {
      setLoadingMedia(false);
    }
  };

  return (
    <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/60 p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-[#0F2A1D]">{label}</span>
        <span className="text-[11px] text-slate-500">{hint}</span>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {value ? (
          <img
            src={value}
            alt={altValue || label}
            className="h-16 w-20 rounded-lg border border-slate-200 bg-white object-cover"
          />
        ) : (
          <div className="flex h-16 w-20 items-center justify-center rounded-lg border border-dashed border-slate-300 bg-white text-slate-400">
            <ImageIcon className="h-5 w-5" />
          </div>
        )}

        <div className="flex flex-1 flex-wrap gap-2">
          <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-lg bg-[#0F2A1D] px-3 text-xs font-semibold text-white hover:bg-black">
            <Upload className="h-3.5 w-3.5" />
            <span>{uploading ? "Converting to WebP..." : "Upload Image"}</span>
            <input
              type="file"
              accept="image/*"
              onChange={handleUpload}
              disabled={uploading}
              className="hidden"
            />
          </label>

          <button
            type="button"
            onClick={openPicker}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-[#0F2A1D] hover:bg-slate-50"
          >
            <ImageIcon className="h-3.5 w-3.5" />
            <span>Choose Uploaded</span>
          </button>
        </div>
      </div>

      {uploadError && <p className="text-[11px] text-rose-600">{uploadError}</p>}

      <input
        type="text"
        value={value}
        onChange={(e) => onChangeUrl(e.target.value)}
        placeholder="/images/... or https://..."
        className="w-full min-h-[40px] rounded-lg border border-slate-200 bg-white px-3 text-xs text-[#0F2A1D]"
      />

      <div className="space-y-1">
        <label className="block text-[11px] font-medium text-slate-600">
          Alt text (describes image for accessibility & SEO) {requiredAlt ? "*" : ""}
        </label>
        <input
          type="text"
          value={altValue}
          onChange={(e) => onChangeAlt(e.target.value)}
          placeholder="e.g. OZELIS glass skin serum bottle"
          className="w-full min-h-[40px] rounded-lg border border-slate-200 bg-white px-3 text-xs text-[#0F2A1D]"
        />
      </div>

      {pickerOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setPickerOpen(false)}
          />
          <div className="relative z-10 w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl space-y-4 max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h4 className="text-sm font-bold text-[#0F2A1D]">Previously Uploaded Media</h4>
              <button
                type="button"
                onClick={() => setPickerOpen(false)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              {loadingMedia ? (
                <p className="py-8 text-center text-xs text-slate-500">Loading media...</p>
              ) : mediaList.length === 0 ? (
                <p className="py-8 text-center text-xs text-slate-500">
                  No uploaded images yet. Upload an image first.
                </p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {mediaList.map((m) => {
                    const selected = value === m.url;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          onChangeUrl(m.url);
                          if (!altValue && m.alt) onChangeAlt(m.alt);
                          setPickerOpen(false);
                        }}
                        className={`group relative overflow-hidden rounded-xl border text-left transition-all ${
                          selected
                            ? "border-[#0F2A1D] ring-2 ring-[#0F2A1D]/20"
                            : "border-slate-200 hover:border-slate-400"
                        }`}
                      >
                        <img
                          src={m.url}
                          alt={m.alt || "Media"}
                          className="h-24 w-full object-cover bg-slate-50"
                        />
                        {selected && (
                          <span className="absolute top-1.5 right-1.5 rounded-full bg-[#0F2A1D] p-1 text-white">
                            <Check className="h-3 w-3" />
                          </span>
                        )}
                        <p className="truncate px-2 py-1.5 text-[10px] text-slate-600">
                          {m.alt || m.url.split("/").pop()}
                        </p>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

