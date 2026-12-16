"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { Reveal } from "@/components/ui/Reveal";

export function HomeFAQ({ content }: { content?: any } = {}) {
  const title = content?.title || "Frequently Asked Questions";
  const faqs =
    Array.isArray(content?.items) && content.items.length > 0
      ? content.items
          .map((i: any) => ({
            question: i.q || i.question || "",
            answer: i.a || i.answer || "",
          }))
          .filter((i: any) => i.question && i.answer)
      : [];
  const [openIdx, setOpenIdx] = useState<number | null>(0); // First question open by default

  if (faqs.length === 0) return null;

  const toggle = (idx: number) => {
    setOpenIdx(openIdx === idx ? null : idx);
  };

  return (
    <section className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8 !mt-3 sm:!mt-5 md:!mt-6" aria-label="Frequently Asked Questions">
      {/* Section Header with Reveal */}
      <Reveal direction="up" duration={600}>
        <div className="text-center max-w-xl mx-auto">
          <h2 className="font-heading text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-ink">
            {title}
          </h2>
        </div>
      </Reveal>

      {/* Accordion List with Reveal */}
      <Reveal direction="up" delay={150} duration={700}>
        <div className="rounded-3xl border border-gold/25 bg-white divide-y divide-gold/15 overflow-hidden shadow-soft">
          {faqs.map((faq: any, idx: number) => {
            const isOpen = openIdx === idx;
            return (
              <div key={idx} className="transition-colors hover:bg-[#FAF8F5]/80">
                <button
                  type="button"
                  onClick={() => toggle(idx)}
                  className="flex w-full items-center justify-between p-4 sm:p-5 text-left transition-colors"
                  aria-expanded={isOpen}
                >
                  <span className="font-heading text-xs sm:text-sm font-bold text-ink pr-4 leading-snug">
                    {faq.question}
                  </span>
                  <div
                    className={cn(
                      "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-all duration-300",
                      isOpen
                        ? "rotate-180 bg-[#122418] text-gold-light border-gold/40 shadow-xs"
                        : "border-line bg-canvas text-muted hover:text-ink"
                    )}
                  >
                    <ChevronDown className="h-4 w-4" />
                  </div>
                </button>

                {isOpen && (
                  <div className="px-4 sm:px-5 pb-5 text-xs sm:text-sm text-muted leading-relaxed animate-fade-up">
                    <p className="whitespace-pre-line">{faq.answer}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Reveal>
    </section>
  );
}
