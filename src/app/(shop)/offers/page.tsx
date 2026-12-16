import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Sparkles, ArrowRight, Percent } from "lucide-react";
import { db } from "@/lib/db";
import { siteConfig } from "@/lib/site";
import { BLUR_DATA_URL } from "@/lib/utils";
import { getPublishedPage } from "@/lib/cms/queries";
import { getHomePageData } from "@/features/shop/home/queries";
import { FeaturedProducts } from "@/features/shop/home/components/FeaturedProducts";
import { Hero } from "@/features/shop/home/components/Hero";
import { LiveCmsSync } from "@/features/shop/home/components/LiveCmsSync";

export const dynamic = "force-dynamic";

export const metadata = {
  title: `Offers & Deals | ${siteConfig.name}`,
  description: "Explore live store offers and curated skincare deals.",
};

async function getLiveOffers() {
  const now = new Date();
  return db.offer
    .findMany({
      where: {
        isActive: true,
        startsAt: { lte: now },
        endsAt: { gte: now },
      },
      orderBy: { createdAt: "desc" },
      take: 12,
    })
    .catch(() => []);
}

export default async function OffersPage() {
  const [activeOffers, homeData, cmsOffers] = await Promise.all([
    getLiveOffers(),
    getHomePageData(),
    getPublishedPage("offers").catch(() => null),
  ]);

  const getSec = (key: string) =>
    (cmsOffers?.sections.find((s) => s.key === key)?.data || null) as Record<string, any> | null;

  const categoriesData = getSec("offers.categories");
  const topCategories = (
    Array.isArray(categoriesData?.items) ? categoriesData.items : []
  ).filter((c: any) => Boolean(c?.image && c?.label));

  const heroData = getSec("offers.hero");
  const offerBanners = Array.isArray(heroData?.banners) ? heroData.banners : [];

  const featuredStripsData = getSec("offers.featured_strips");
  const featuredStrips = (
    Array.isArray(featuredStripsData?.banners) ? featuredStripsData.banners : []
  ).filter((b: any) => Boolean(b?.image));

  const seasonalGridData = getSec("offers.seasonal_grid");
  const seasonalGrid = (
    Array.isArray(seasonalGridData?.banners) ? seasonalGridData.banners : []
  ).filter((b: any) => Boolean(b?.image));

  return (
    <div className="bg-white text-ink min-h-screen pb-16">
      <LiveCmsSync />

      {/* 1. Circular Category Offers Strip at Top (from Admin -> Pages -> Offers or Admin -> Categories) */}
      {topCategories.length > 0 && (
        <section className="bg-white border-b border-line/60">
          <div className="mx-auto max-w-[1440px] px-3 sm:px-6 lg:px-8 py-4 sm:py-6">
            <div className="flex items-start justify-start lg:justify-center gap-4 sm:gap-10 overflow-x-auto no-scrollbar snap-x snap-mandatory">
              {topCategories.map((cat: any, idx: number) => (
                <Link
                  key={cat.id || idx}
                  href={cat.link || "/products"}
                  className="group shrink-0 snap-start min-w-[108px] sm:min-w-[165px] text-center flex flex-col items-center"
                >
                  <div className="relative h-20 w-20 sm:h-28 sm:w-28 rounded-full overflow-hidden bg-[#FAF7F2] ring-2 ring-gold/30 group-hover:ring-gold shadow-soft transition-all duration-300 group-hover:scale-105">
                    <Image
                      src={cat.image}
                      alt={cat.alt || cat.label}
                      fill
                      sizes="(max-width: 640px) 80px, 112px"
                      className="object-cover object-center transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <span className="mt-2 sm:mt-3 font-heading text-xs sm:text-[15px] font-bold text-ink group-hover:text-moss transition-colors whitespace-nowrap">
                    {cat.label}
                  </span>
                  {cat.offerText && (
                    <span className="mt-0.5 sm:mt-1 font-heading text-xs sm:text-[15px] font-extrabold text-[#1E2A78] leading-tight whitespace-nowrap">
                      {cat.offerText}
                    </span>
                  )}
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 2. Top Sliding Offer Banner Carousel */}
      {offerBanners.length > 0 && (
        <div className="bg-white border-b border-line/60">
          <Hero content={{ banners: offerBanners }} />
        </div>
      )}

      <div className="mx-auto max-w-[1440px] px-3 sm:px-6 lg:px-8 space-y-7 sm:space-y-12 pt-5 sm:pt-10">
        {/* 2. Horizontal Wide Banner Carousel ("Best Sellers" style from reference) */}
        {featuredStrips.length > 0 && (
          <section className="space-y-3 sm:space-y-4">
            {featuredStripsData?.heading && (
              <h2 className="font-heading text-lg sm:text-2xl md:text-[26px] font-semibold tracking-tight text-ink">
                {featuredStripsData.heading}
              </h2>
            )}
            <div className="flex gap-3 sm:gap-5 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-2">
              {featuredStrips.map((banner: any, idx: number) => {
                const isVideo = /\.(mp4|webm|mov|m4v|ogg)(\?.*)?$/i.test(banner.image);
                return (
                  <Link
                    key={banner.id || idx}
                    href={banner.link || "/products"}
                    className="group relative shrink-0 snap-start w-[86vw] sm:w-[460px] lg:w-[520px] aspect-[16/9] sm:aspect-[16/8.2] rounded-2xl overflow-hidden bg-[#FAF7F2] border border-line/60 shadow-soft hover:shadow-card transition-all duration-300"
                  >
                    {isVideo ? (
                      <video
                        src={banner.image}
                        autoPlay
                        muted
                        loop
                        playsInline
                        className="object-cover object-center w-full h-full"
                      />
                    ) : (
                      <Image
                        src={banner.image}
                        alt={banner.alt || featuredStripsData?.heading || "Offer Banner"}
                        fill
                        loading={idx < 2 ? "eager" : "lazy"}
                        quality={80}
                        placeholder="blur"
                        blurDataURL={BLUR_DATA_URL}
                        sizes="(max-width: 640px) 84vw, 520px"
                        className="object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    )}
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {/* 3. 2-Column Wide Banner Grid ("Popular This Season" style from reference) */}
        {seasonalGrid.length > 0 && (
          <section className="space-y-4">
            {seasonalGridData?.heading && (
              <h2 className="font-heading text-xl sm:text-2xl md:text-[26px] font-semibold tracking-tight text-ink">
                {seasonalGridData.heading}
              </h2>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
              {seasonalGrid.map((banner: any, idx: number) => {
                const isVideo = /\.(mp4|webm|mov|m4v|ogg)(\?.*)?$/i.test(banner.image);
                return (
                  <Link
                    key={banner.id || idx}
                    href={banner.link || "/products"}
                    className="group relative block w-full aspect-[16/9] rounded-2xl overflow-hidden bg-[#FAF7F2] border border-line/60 shadow-soft hover:shadow-card transition-all duration-300"
                  >
                    {isVideo ? (
                      <video
                        src={banner.image}
                        autoPlay
                        muted
                        loop
                        playsInline
                        className="object-cover object-center w-full h-full"
                      />
                    ) : (
                      <Image
                        src={banner.image}
                        alt={banner.alt || seasonalGridData?.heading || "Seasonal Offer"}
                        fill
                        loading="lazy"
                        quality={80}
                        placeholder="blur"
                        blurDataURL={BLUR_DATA_URL}
                        sizes="(max-width: 768px) 100vw, 50vw"
                        className="object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    )}
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {/* 4. Live Store Promotions (from Admin -> Offers) */}
        {activeOffers.length > 0 && (
          <section id="deals" className="scroll-mt-24 space-y-4">
            <h2 className="font-heading text-xl sm:text-2xl font-semibold tracking-tight text-ink">
              Live Store Deals
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              {activeOffers.map((offer) => (
                <div
                  key={offer.id}
                  className="rounded-2xl border border-line bg-white p-5 shadow-soft flex flex-col justify-between hover:border-gold transition-colors"
                >
                  <div className="space-y-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#FDF3EE] px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#9A4B2E]">
                      <Percent className="h-3 w-3" />
                      {offer.type}
                    </span>
                    <h3 className="font-heading text-lg font-bold text-ink">{offer.title}</h3>
                    <p className="text-xs text-muted">
                      Applies to: <span className="font-medium text-ink">{offer.appliesTo}</span>
                    </p>
                  </div>
                  <div className="mt-5 pt-3.5 border-t border-line/60 flex items-center justify-between text-[11px] text-muted">
                    <span>
                      Ends{" "}
                      {new Date(offer.endsAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                    <Link
                      href="/products"
                      className="inline-flex items-center gap-1 font-bold text-ink hover:text-gold-dark"
                    >
                      <span>Shop Deal</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 5. Live Products Grid */}
        {homeData.products.length > 0 && (
          <div id="products" className="scroll-mt-24">
            <FeaturedProducts
              products={homeData.products}
              content={{ title: "Shop the Collection", viewAllLink: "/products" }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
