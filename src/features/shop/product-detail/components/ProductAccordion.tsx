"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";

export interface ProductDetailSection {
  id: string;
  title: string;
  content: string;
}

export const DEFAULT_PRODUCT_DETAIL_SECTIONS: ProductDetailSection[] = [
  {
    id: "ingredients",
    title: "Key Actives & Botanical Formula",
    content:
      "Formulated with pure Rice Ferment Filtrate (Rice Water), bio-identical Ceramide Complex (NP/AP/EOP), Amino Acids, Centella Asiatica, and multi-molecular Hyaluronic Acid. 100% free of drying alcohols, artificial fragrance, and parabens.",
  },
  {
    id: "usage",
    title: "How to Use & Routine Placement",
    content:
      "Apply to clean, slightly damp skin in your daily AM and PM ritual. For best absorption, layer in order of consistency: Cleanser → Serum → Moisturizer → SPF 50+ Sunscreen (AM only).",
  },
  {
    id: "standards",
    title: "Clean Formulation Standards",
    content:
      "Dermatologically tested for sensitive and acne-prone Indian skin. Non-comedogenic, pH-balanced (5.0 - 5.5), cruelty-free, and PETA certified vegan.",
  },
  {
    id: "shipping",
    title: "Delivery & Returns",
    content:
      "Dispatched on the same day for orders before 2:00 PM IST. Free doorstep delivery on orders above ₹499 across India. 7-day hassle-free doorstep returns.",
  },
];

export function ProductAccordion({
  sections: customSections,
}: {
  sections?: ProductDetailSection[] | null;
}) {
  const sections =
    Array.isArray(customSections) && customSections.length > 0
      ? customSections.filter((s) => s && (s.title?.trim() || s.content?.trim()))
      : DEFAULT_PRODUCT_DETAIL_SECTIONS;

  const [openSection, setOpenSection] = useState<string | null>(sections[0]?.id || null);

  const toggle = (sec: string) => {
    setOpenSection(openSection === sec ? null : sec);
  };

  if (sections.length === 0) return null;

  return (
    <div className="rounded-2xl border border-line bg-surface divide-y divide-line overflow-hidden shadow-soft">
      {sections.map((s) => {
        const isOpen = openSection === s.id;
        return (
          <div key={s.id}>
            <button
              onClick={() => toggle(s.id)}
              className="flex w-full items-center justify-between p-4 text-left text-xs font-bold uppercase tracking-wider text-ink hover:bg-canvas transition-colors"
            >
              <span>{s.title}</span>
              <ChevronDown
                className={`h-4 w-4 text-muted transition-transform duration-300 ${
                  isOpen ? "rotate-180 text-moss" : ""
                }`}
              />
            </button>
            {isOpen && (
              <div className="px-4 pb-4 text-xs text-muted leading-relaxed animate-fade-up whitespace-pre-line">
                {s.content}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
