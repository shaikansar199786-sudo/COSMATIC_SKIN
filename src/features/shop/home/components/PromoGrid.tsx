import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Reveal } from "@/components/ui/Reveal";
import { BLUR_DATA_URL } from "@/lib/utils";

const PROMO_CARDS = [
  {
    id: "promo-deep-hydration",
    src: "/images/banners/ozelis-deep-hydration-banner.webp",
    alt: "Deep Hydration - Experience Natural Moisture with Rice Ferment & Ceramide (Serum + Cleanser)",
    link: "/products/pdrn-multi-peptide-glass-skin-serum",
    label: "Deep Hydration",
  },
  {
    id: "promo-barrier-defense",
    src: "/images/banners/ozelis-barrier-defense-banner.webp",
    alt: "Barrier Defense - Strengthen & Nourish with Ceramides (Premium Moisturizer)",
    link: "/products/rice-ferment-ceramide-cloud-moisturizer",
    label: "Barrier Defense",
  },
  {
    id: "promo-daily-protection",
    src: "/images/banners/ozelis-daily-protection-banner.webp",
    alt: "Daily Protection - SPF 50 PA++++ & Natural Radiance (Premium Sunscreen)",
    link: "/products/rice-ferment-ectoin-sunscreen-spf50",
    label: "Daily Protection",
  },
];

export function PromoGrid({ content }: { content?: any } = {}) {
  const cards =
    content?.cards && content.cards.length > 0
      ? content.cards
      : content?.banners && content.banners.length > 0
      ? content.banners
      : PROMO_CARDS;

  return (
    <section
      className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-4 sm:space-y-6"
      aria-label="OZELIS Featured Collections"
    >
      {/* 3 New Wide Campaign Banners: 3 columns on tablet/desktop, stacked on mobile */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
        {cards.map((card: any, idx: number) => {
          const imgSrc = card.image || card.src || "/images/banners/ozelis-deep-hydration-banner.webp";
          const altText = card.title || card.alt || card.label || card.headline || "OZELIS Campaign Banner";
          const linkHref = card.link || card.url || "/products";

          return (
            <Reveal
              key={card.id || idx}
              delay={idx * 120}
              duration={650}
              direction="up"
            >
              <Link
                href={linkHref}
                className="group relative block aspect-[1024/687] w-full overflow-hidden rounded-2xl sm:rounded-3xl border border-gold/30 bg-[#FAF7F2] shadow-soft transition-all duration-300 hover:border-gold hover:shadow-card hover:-translate-y-1.5"
                aria-label={altText}
              >
                <Image
                  src={imgSrc}
                  alt={altText}
                  fill
                  loading="lazy"
                  quality={75}
                  placeholder="blur"
                  blurDataURL={BLUR_DATA_URL}
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                />
                {/* Subtle gold sheen on hover */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100 pointer-events-none" />
              </Link>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}

