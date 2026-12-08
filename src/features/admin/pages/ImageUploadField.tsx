"use client";

import React, { useState } from "react";
import { Upload, Image as ImageIcon, X, Check, Maximize2 } from "lucide-react";

interface MediaItem {
  id: string;
  url: string;
  alt: string;
  width?: number | null;
  height?: number | null;
}

function isVideoUrl(url: string): boolean {
  return /\.(mp4|webm|mov|m4v|ogg)(\?.*)?$/i.test(url || "");
}

interface ImageUploadFieldProps {
  label: string;
  hint?: string;
  recommendedSize?: string;
  uploadFolder?: string;
  accept?: string;
  hideAlt?: boolean;
  value: string;
  altValue: string;
  onChangeUrl: (url: string) => void;
  onChangeAlt: (alt: string) => void;
  requiredAlt?: boolean;
}

export function ImageUploadField({
  label,
  hint = "WebP, PNG, or JPG",
  recommendedSize,
  uploadFolder,
  accept = "image/*",
  hideAlt = false,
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
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);
  const [compressVideo, setCompressVideo] = useState(true);
  const [naturalDims, setNaturalDims] = useState<{ w: number; h: number } | null>(null);
  const isVideoField = accept.includes("video");

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    setUploadNotice(null);

    const isVideoFile =
      file.type.startsWith("video/") ||
      /\.(mp4|webm|mov|m4v|ogg)$/i.test(file.name || "");
    if (isVideoFile && file.size > 10 * 1024 * 1024) {
      setUploadError(
        "Video too large (max 10 MB). Compress this video before uploading (720p, no sound recommended)."
      );
      return;
    }
    if (isVideoFile && file.size > 3 * 1024 * 1024) {
      setUploadNotice(
        compressVideo
          ? "Compressing video to 720p H.264 (no audio)..."
          : "Compress this video before uploading (720p, no sound recommended)"
      );
    }

    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("alt", altValue || file.name.replace(/\.[^.]+$/, ""));
      if (uploadFolder) {
        fd.append("folder", uploadFolder);
      }
      if (isVideoFile && compressVideo) {
        fd.append("compressVideo", "true");
      }
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const json = await res.json();
      if (res.ok && json.url) {
        setNaturalDims(null);
        onChangeUrl(json.url);
        if (!altValue && json.media?.alt) {
          onChangeAlt(json.media.alt);
        }
        if (json.videoNotice) {
          setUploadNotice(json.videoNotice);
        }
      } else {
        setUploadError(json.error || "Upload failed");
        setUploadNotice(null);
      }
    } catch {
      setUploadError("Network error uploading file.");
      setUploadNotice(null);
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

  const sizeLabel = recommendedSize || hint;

  return (
    <div className="space-y-3 rounded-2xl border border-slate-200/90 bg-[#FAF9F7] p-3.5 transition-colors hover:border-slate-300">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] font-bold text-[#0F2A1D]">{label}</span>
        <div className="flex flex-wrap items-center gap-1.5">
          {sizeLabel && (
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[9px] font-semibold text-[#1B4D3E]">
              <Maximize2 className="h-2.5 w-2.5" />
              <span>Size: {sizeLabel}</span>
            </span>
          )}
          {naturalDims && value && (
            <span className="rounded-full border border-slate-200 bg-white px-2 py-0.5 text-[9px] font-medium text-slate-600 tabular-nums">
              Actual: {naturalDims.w}×{naturalDims.h} px
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {value ? (
          <div className="relative group shrink-0">
            {isVideoUrl(value) ? (
              <video
                src={value}
                muted
                loop
                autoPlay
                playsInline
                className="h-20 w-24 rounded-xl border border-slate-200 bg-black object-cover shadow-xs"
              />
            ) : (
              <img
                src={value}
                alt={altValue || label}
                onLoad={(e) => {
                  const img = e.currentTarget;
                  if (img.naturalWidth && img.naturalHeight) {
                    setNaturalDims({ w: img.naturalWidth, h: img.naturalHeight });
                  }
                }}
                className="h-20 w-24 rounded-xl border border-slate-200 bg-white object-cover shadow-xs"
              />
            )}
            <button
              type="button"
              onClick={() => {
                setNaturalDims(null);
                onChangeUrl("");
              }}
              title="Remove media"
              aria-label="Remove media"
              className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-slate-800 text-white opacity-0 shadow-sm transition-opacity group-hover:opacity-100 hover:bg-rose-600"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        ) : (
          <div className="flex h-20 w-24 shrink-0 flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-slate-300 bg-white text-slate-400">
            <ImageIcon className="h-5 w-5" />
            <span className="text-[9px] font-medium">No media</span>
          </div>
        )}

        <div className="flex flex-1 flex-wrap gap-2">
          <label className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-lg bg-[#0F2A1D] px-3 text-[11px] font-semibold text-white transition-colors hover:bg-black">
            <Upload className="h-3 w-3" />
            <span>
              {uploading
                ? "Uploading..."
                : accept === "video/*"
                ? "Upload Video"
                : accept.includes("video")
                ? "Upload Image / Video"
                : "Upload Image"}
            </span>
            <input
              type="file"
              accept={accept}
              onChange={handleUpload}
              disabled={uploading}
              className="hidden"
            />
          </label>

          <button
            type="button"
            onClick={openPicker}
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-[11px] font-semibold text-[#0F2A1D] transition-colors hover:bg-slate-50"
          >
            <ImageIcon className="h-3 w-3" />
            <span>Media Library</span>
          </button>
        </div>
      </div>

      {isVideoField && (
        <label className="inline-flex items-center gap-2 text-[11px] text-slate-600 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={compressVideo}
            onChange={(e) => setCompressVideo(e.target.checked)}
            className="h-3.5 w-3.5 rounded border-slate-300 text-[#0F2A1D] focus:ring-[#0F2A1D]"
          />
          <span>Auto-compress background video (&gt;3 MB → 720p H.264, no audio)</span>
        </label>
      )}

      {uploadNotice && (
        <p className="text-[11px] font-medium text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5">
          {uploadNotice}
        </p>
      )}
      {uploadError && <p className="text-[11px] font-medium text-rose-600">{uploadError}</p>}

      <div className={hideAlt ? "space-y-1" : "grid grid-cols-1 sm:grid-cols-2 gap-2.5"}>
        <div className="space-y-1">
          <label className="block text-[10px] font-bold uppercase tracking-wide text-slate-500">
            {accept === "video/*" ? "Video URL" : "Image URL"}
          </label>
          <input
            type="text"
            value={value}
            onChange={(e) => {
              setNaturalDims(null);
              onChangeUrl(e.target.value);
            }}
            placeholder={accept === "video/*" ? "/videos/... or https://..." : "/images/... or https://..."}
            className="w-full min-h-[34px] rounded-xl border border-slate-200 bg-white px-3 text-[11px] text-[#0F2A1D] focus:border-[#0F2A1D] focus:outline-none"
          />
        </div>

        {!hideAlt && (
          <div className="space-y-1">
            <label className="block text-[10px] font-bold uppercase tracking-wide text-slate-500">
              Alt text (SEO & accessibility) {requiredAlt ? "*" : ""}
            </label>
            <input
              type="text"
              value={altValue}
              onChange={(e) => onChangeAlt(e.target.value)}
              placeholder="e.g. OZELIS glass skin serum bottle"
              className="w-full min-h-[34px] rounded-xl border border-slate-200 bg-white px-3 text-[11px] text-[#0F2A1D] focus:border-[#0F2A1D] focus:outline-none"
            />
          </div>
        )}
      </div>

      {pickerOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => setPickerOpen(false)}
          />
          <div className="relative z-10 w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl space-y-4 max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h4 className="text-sm font-bold text-[#0F2A1D]">Previously Uploaded Media</h4>
                {recommendedSize && (
                  <p className="text-[11px] text-slate-500">
                    Recommended for this slot: <span className="font-semibold text-[#1B4D3E]">{recommendedSize}</span>
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setPickerOpen(false)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100"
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
                          setNaturalDims(null);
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
                        <div className="px-2 py-1.5 space-y-0.5">
                          <p className="truncate text-[10px] font-medium text-slate-700">
                            {m.alt || m.url.split("/").pop()}
                          </p>
                          {m.width && m.height && (
                            <p className="text-[9px] text-slate-400 tabular-nums">
                              {m.width}×{m.height} px
                            </p>
                          )}
                        </div>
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
