import React from "react";
import { unstable_cache } from "next/cache";
import Link from "next/link";
import Image from "next/image";
import {
  Tag,
  Sparkles,
  Truck,
  CreditCard,
  Gift,
  ArrowRight,
  Clock,
} from "lucide-react";
import { db } from "@/lib/db";
import { siteConfig } from "@/lib/site";
import { BLUR_DATA_URL } from "@/lib/utils";
import { getPublishedSiteSettings } from "@/lib/cms/queries";
import { getStorePricingSettings } from "@/lib/pricing-server";
import { getHomePageData } from "@/features/shop/home/queries";
import { FeaturedProducts } from "@/features/shop/home/components/FeaturedProducts";
import { Reveal } from "@/components/ui/Reveal";
import { CopyCodeButton } from "./CopyCodeButton";

export const revalidate = 300;

export const metadata = {
  title: `Special Offers & Perks | ${siteConfig.name} Luxury Botanical Skincare`,
  description:
    "Explore active OZELIS coupon codes, prepaid discounts, free express delivery, and value ritual sets.",
};

const getCachedOffersAndCoupons = unstable_cache(
  async () => {
    const now = new Date();
    const [activeOffers, activeCoupons] = await Promise.all([
      db.offer
        .findMany({
          where: {
            isActive: true,
            startsAt: { lte: now },
            endsAt: { gte: now },
          },
          orderBy: { createdAt: "desc" },
          take: 6,
        })
        .catch(() => []),
      db.coupon
        .findMany({
          where: {
            active: true,
            isInfluencer: false,
            startsAt: { lte: now },
            OR: [{ expiresAt: null }, { expiresAt: { gte: now } }],
          },
          orderBy: { createdAt: "desc" },
          take: 8,
        })
        .catch(() => []),
    ]);
    return { activeOffers, activeCoupons };
  },
  ["public-offers-and-coupons"],
  { revalidate: 300, tags: ["offers", "coupons"] }
);

export default async function OffersPage() {
  const [siteSettings, pricingSettings, { activeOffers, activeCoupons }, homeData] =
    await Promise.all([
      getPublishedSiteSettings().catch(() => null),
      getStorePricingSettings(),
      getCachedOffersAndCoupons(),
      getHomePageData(),
    ]);

  const welcomeCode = siteSettings?.welcomeCouponCode || siteConfig.welcomeCouponCode;
  const freeDeliveryLimit = pricingSettings.freeDeliveryThreshold;
  const prepaidPercent = pricingSettings.prepaidDiscountPercent;
  const codFee = pricingSettings.codFee;

  const displayCoupons =
    activeCoupons.length > 0
      ? activeCoupons
      : [
          {
            id: "default-welcome",
            code: welcomeCode,
            type: "PERCENT",
            value: 10,
            minOrder: freeDeliveryLimit,
            maxDiscount: null,
            expiresAt: null,
          },
        ];

  return (
    <div className="bg-white text-ink space-y-12 sm:space-y-16 pb-12">
      {/* 1. Breadcrumb Hero */}
      <section className="relative overflow-hidden bg-moss-dark text-white border-b border-white/10">
        <Image
          src="/images/ozelis-collection-banner.webp"
          alt="OZELIS Special Offers and Ritual Perks"
          fill
          priority
          quality={75}
          placeholder="blur"
          blurDataURL={BLUR_DATA_URL}
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0E1C14]/90 via-[#132620]/80 to-[#0E1C14]/65" />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20 text-center">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-gold-light bg-gold/15 px-3.5 py-1 rounded-full border border-gold/30 mb-4">
            <Sparkles className="h-3 w-3 text-gold" />
            Exclusive Ritual Perks
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold tracking-tight leading-[1.1] drop-shadow-sm">
            Special Offers
          </h1>
          <p className="mt-3 max-w-2xl mx-auto text-xs sm:text-sm md:text-base text-mist/85 leading-relaxed">
            Unlock curated savings on your 4-step botanical ritual—from welcome coupon codes to
            automatic prepaid discounts and complimentary express shipping.
          </p>
          <nav
            aria-label="Breadcrumb"
            className="mt-5 flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-gold-light/90"
          >
            <Link href="/" prefetch={true} className="hover:text-white transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="text-gold-light">Offers</span>
          </nav>
        </div>
      </section>

      {/* 2. Always-On Storefront Perks */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <Reveal delay={0} duration={550} direction="up">
            <div className="h-full rounded-card border border-gold/35 bg-gradient-to-br from-moss-dark to-moss p-6 text-white shadow-soft flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gold/20 border border-gold/40 text-gold-light">
                  <Gift className="h-5 w-5" />
                </div>
                <span className="inline-block text-[10px] font-bold uppercase tracking-widest text-gold-light">
                  Welcome Gift
                </span>
                <h2 className="font-heading text-xl font-bold text-white">
                  10% Off Your First Ritual
                </h2>
                <p className="text-xs text-mist/80 leading-relaxed">
                  Apply code <strong className="text-gold-light">{welcomeCode}</strong> at checkout
                  on orders above ₹{freeDeliveryLimit}.
                </p>
              </div>
              <div className="mt-5 pt-4 border-t border-white/15 flex items-center justify-between gap-2">
                <span className="font-mono text-sm font-bold tracking-wider text-gold-light">
                  {welcomeCode}
                </span>
                <CopyCodeButton code={welcomeCode} />
              </div>
            </div>
          </Reveal>

          <Reveal delay={90} duration={550} direction="up">
            <div className="h-full rounded-card border border-line bg-beige-50 p-6 shadow-soft flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gold-surface border border-gold/30 text-gold-dark">
                  <CreditCard className="h-5 w-5" />
                </div>
                <span className="inline-block text-[10px] font-bold uppercase tracking-widest text-gold-dark">
                  Automatic Checkout Perk
                </span>
                <h2 className="font-heading text-xl font-bold text-ink">
                  Extra {prepaidPercent}% Off Prepaid Orders
                </h2>
                <p className="text-xs text-muted leading-relaxed">
                  Pay via UPI, Cards, or Netbanking to save {prepaidPercent}% automatically and
                  skip the ₹{codFee} COD handling fee. Stacks with coupon codes!
                </p>
              </div>
              <div className="mt-5 pt-4 border-t border-line/80">
                <Link
                  href="/products"
                  prefetch={true}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-moss hover:text-gold-dark transition-colors"
                >
                  <span>Shop & Save Now</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </Reveal>

          <Reveal delay={180} duration={550} direction="up">
            <div className="h-full rounded-card border border-line bg-beige-50 p-6 shadow-soft flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gold-surface border border-gold/30 text-gold-dark">
                  <Truck className="h-5 w-5" />
                </div>
                <span className="inline-block text-[10px] font-bold uppercase tracking-widest text-gold-dark">
                  Pan-India Delivery
                </span>
                <h2 className="font-heading text-xl font-bold text-ink">
                  Free Express Shipping Above ₹{freeDeliveryLimit}
                </h2>
                <p className="text-xs text-muted leading-relaxed">
                  Enjoy complimentary doorstep delivery across India on all orders of ₹
                  {freeDeliveryLimit} or more. Dispatched same day before 2 PM IST.
                </p>
              </div>
              <div className="mt-5 pt-4 border-t border-line/80">
                <Link
                  href="/products"
                  prefetch={true}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-moss hover:text-gold-dark transition-colors"
                >
                  <span>Build Your Ritual</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 3. Active Coupon Codes */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-gold-dark">
              Ready To Apply
            </span>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold tracking-tight text-ink mt-1">
              Active Coupon Codes
            </h2>
          </div>
          <p className="text-xs text-muted">
            Copy a code and apply it in your Shopping Bag or Checkout
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {displayCoupons.map((coupon, idx) => {
            const discountLabel =
              coupon.type === "PERCENT"
                ? `${coupon.value}% OFF`
                : `₹${coupon.value} OFF`;

            return (
              <Reveal key={coupon.id} delay={idx * 70} duration={500} direction="up">
                <div className="h-full rounded-card border-2 border-dashed border-gold/45 bg-gold-surface/50 p-5 sm:p-6 flex flex-col justify-between hover:border-gold transition-colors">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-moss px-3 py-1 text-[11px] font-bold text-gold-light">
                        <Tag className="h-3 w-3" />
                        {discountLabel}
                      </span>
                      {coupon.expiresAt && (
                        <span className="inline-flex items-center gap-1 text-[11px] text-muted">
                          <Clock className="h-3 w-3" />
                          Ends{" "}
                          {new Date(coupon.expiresAt).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                          })}
                        </span>
                      )}
                    </div>

                    <div className="pt-1">
                      <p className="font-mono text-lg font-extrabold tracking-wider text-ink">
                        {coupon.code}
                      </p>
                      <p className="text-xs text-muted mt-1">
                        {coupon.minOrder > 0
                          ? `Valid on orders above ₹${coupon.minOrder}`
                          : "Valid on all orders"}
                        {coupon.maxDiscount ? ` · Max discount ₹${coupon.maxDiscount}` : ""}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 pt-3.5 border-t border-gold/25 flex items-center justify-between">
                    <CopyCodeButton code={coupon.code} />
                    <Link
                      href="/products"
                      className="text-xs font-bold text-moss hover:text-gold-dark transition-colors"
                    >
                      Shop Now →
                    </Link>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* 4. Active Seasonal Promotions (if configured in Admin) */}
      {activeOffers.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-line bg-beige-50 p-6 sm:p-10 shadow-soft">
            <div className="mb-6">
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-gold-dark">
                Limited Time
              </span>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold tracking-tight text-ink mt-1">
                Live Store Promotions
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {activeOffers.map((offer) => (
                <div
                  key={offer.id}
                  className="rounded-2xl border border-line bg-white p-5 shadow-soft flex flex-col justify-between"
                >
                  <div>
                    <span className="inline-block rounded-full bg-gold/15 px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider text-gold-dark">
                      {offer.type}
                    </span>
                    <h3 className="font-heading text-base font-bold text-ink mt-2.5">
                      {offer.title}
                    </h3>
                    <p className="text-xs text-muted mt-1">
                      Applies to: <span className="font-medium text-ink">{offer.appliesTo}</span>
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-line/60 flex items-center justify-between text-[11px] text-muted">
                    <span>
                      Ends{" "}
                      {new Date(offer.endsAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                    <Link href="/products" className="font-bold text-moss hover:underline">
                      Shop →
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 5. Featured Products */}
      <FeaturedProducts
        products={homeData.products}
        content={{ title: "Shop the Collection", viewAllLink: "/products" }}
      />
    </div>
  );
}

