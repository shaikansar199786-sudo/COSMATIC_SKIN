"use client";

import React, { useState } from "react";
import Image from "next/image";
import { ZoomIn, X, ChevronLeft, ChevronRight } from "lucide-react";
import { BLUR_DATA_URL } from "@/lib/utils";

interface ImageGalleryProps {
  images: { id: string; url: string; alt?: string | null }[];
  title: string;
}

const FALLBACK_EXTRA_GALLERY = [
  { id: "extra-1", url: "/images/banners/ozelis-deep-hydration-banner.webp", alt: "Botanical Hydration" },
  { id: "extra-2", url: "/images/banners/ozelis-barrier-defense-banner.webp", alt: "Barrier Defense" },
  { id: "extra-3", url: "/images/products/combo-festive-glow-kit.webp", alt: "Complete OZELIS Ritual" },
];

export function ImageGallery({ images, title }: ImageGalleryProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [isZoomOpen, setIsZoomOpen] = useState(false);

  const baseImages = images.length
    ? images
    : [
        {
          id: "placeholder",
          url: "/images/products/p-1.webp",
          alt: title,
        },
      ];

  const galleryImages =
    baseImages.length > 1
      ? baseImages
      : [
          ...baseImages,
          ...FALLBACK_EXTRA_GALLERY.filter((extra) => extra.url !== baseImages[0]?.url),
        ];

  const currentImg = galleryImages[activeIdx] || galleryImages[0];

  return (
    <div className="relative max-w-[420px] mx-auto w-full">
      {/* Main Image Container */}
      <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-canvas border border-line">
        <Image
          src={currentImg.url}
          alt={currentImg.alt || title}
          fill
          priority
          quality={75}
          placeholder="blur"
          blurDataURL={BLUR_DATA_URL}
          sizes="(max-width: 768px) 100vw, 420px"
          className="object-cover"
        />

        {/* Zoom trigger button */}
        <button
          onClick={() => setIsZoomOpen(true)}
          className="absolute top-3 right-3 flex h-10 w-10 items-center justify-center rounded-full bg-surface/80 backdrop-blur-xs text-ink shadow-soft hover:bg-surface active:scale-95 transition-all"
          aria-label="Zoom image"
        >
          <ZoomIn className="h-5 w-5" />
        </button>

        {/* Mobile quick swipe arrows */}
        {galleryImages.length > 1 && (
          <div className="flex md:hidden absolute inset-y-0 inset-x-2 items-center justify-between pointer-events-none">
            <button
              onClick={() =>
                setActiveIdx(
                  (prev) => (prev - 1 + galleryImages.length) % galleryImages.length
                )
              }
              className="pointer-events-auto h-8 w-8 rounded-full bg-surface/70 flex items-center justify-center text-ink"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={() =>
                setActiveIdx((prev) => (prev + 1) % galleryImages.length)
              }
              className="pointer-events-auto h-8 w-8 rounded-full bg-surface/70 flex items-center justify-center text-ink"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {/* Thumbnails row */}
      {galleryImages.length > 1 && (
        <div className="mt-3 flex gap-2.5 overflow-x-auto pb-1">
          {galleryImages.map((img, i) => (
            <button
              key={img.id}
              type="button"
              onClick={() => setActiveIdx(i)}
              className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 transition-all bg-canvas ${
                activeIdx === i ? "border-brand shadow-sm" : "border-line opacity-75 hover:opacity-100"
              }`}
            >
              <Image
                src={img.url}
                alt={`Thumbnail ${i + 1}`}
                fill
                loading="lazy"
                quality={75}
                sizes="64px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}

      {/* Full-screen Pinch / Zoom Modal */}
      {isZoomOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-4 animate-fade-up">
          <button
            onClick={() => setIsZoomOpen(false)}
            className="absolute top-4 right-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/20 text-white hover:bg-white/30"
          >
            <X className="h-6 w-6" />
          </button>
          <div className="relative h-[85vh] w-full max-w-3xl">
            <Image
              src={currentImg.url}
              alt={title}
              fill
              sizes="100vw"
              className="object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}

