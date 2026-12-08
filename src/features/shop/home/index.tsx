import React from "react";
import dynamic from "next/dynamic";
import { getHomePageData } from "./queries";
import { getPublishedPage } from "@/lib/cms/queries";
import { Hero } from "./components/Hero";
import { ShopByCategory } from "./components/ShopByCategory";
import { FeaturedProducts } from "./components/FeaturedProducts";
import { RoutineSteps } from "./components/RoutineSteps";

const ComboCollection = dynamic(
  () => import("./components/ComboCollection").then((m) => m.ComboCollection),
  { ssr: true }
);
const BrandStoryVideo = dynamic(
  () => import("./components/BrandStoryVideo").then((m) => m.BrandStoryVideo),
  { ssr: true }
);
const ProductVideos = dynamic(
  () => import("./components/ProductVideos").then((m) => m.ProductVideos),
  { ssr: true }
);
const PromoGrid = dynamic(
  () => import("./components/PromoGrid").then((m) => m.PromoGrid),
  { ssr: true }
);
const HomeFAQ = dynamic(
  () => import("./components/HomeFAQ").then((m) => m.HomeFAQ),
  { ssr: true }
);
const Reviews = dynamic(
  () => import("./components/Reviews").then((m) => m.Reviews),
  { ssr: true }
);

export async function HomeView() {
  const [{ products, dbCategories, dbSections }, cmsHome] = await Promise.all([
    getHomePageData(),
    getPublishedPage("home"),
  ]);

  const fallbackCategories = dbCategories.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    link: c.link || `/products?category=${c.slug}`,
    image: c.image || "/images/categories/category-cleanse.webp",
    alt: `${c.name} category`,
    isBestValue: c.badge === "BEST VALUE",
  }));

  const renderCmsSection = (sec: NonNullable<typeof cmsHome>["sections"][0]) => {
    const d = (sec.data || {}) as Record<string, any>;
    switch (sec.type) {
      case "hero":
        return (
          <Hero
            key={sec.key}
            content={{
              banners: Array.isArray(d.banners) ? d.banners : undefined,
            }}
          />
        );
      case "categories": {
        const cmsCategories =
          Array.isArray(d.items) && d.items.length > 0
            ? d.items.map((item: any, idx: number) => ({
                id: item.id || item.categorySlug || `cat-${idx}`,
                name: item.label || item.name || "Category",
                slug: item.categorySlug || "skincare",
                link: item.link || `/products?category=${item.categorySlug || ""}`,
                image: item.image || "/images/categories/category-cleanse.webp",
                alt: item.alt || item.label || "Category",
                isBestValue: String(item.badge || "").toUpperCase().includes("BEST"),
              }))
            : fallbackCategories;
        return (
          <ShopByCategory
            key={sec.key}
            categories={cmsCategories}
            content={{ title: d.heading }}
          />
        );
      }
      case "products": {
        const filteredProducts =
          d.mode === "manual" && Array.isArray(d.productSlugs) && d.productSlugs.length > 0
            ? d.productSlugs
                .map((slug: string) => products.find((p) => p.slug === slug))
                .filter((p): p is NonNullable<typeof p> => Boolean(p))
            : products;
        return (
          <FeaturedProducts
            key={sec.key}
            products={filteredProducts.length > 0 ? filteredProducts : products}
            content={{ title: d.heading, viewAllLink: d.ctaLink }}
          />
        );
      }
      case "combo":
        return (
          <ComboCollection
            key={sec.key}
            heading={d.heading}
            combos={Array.isArray(d.combos) && d.combos.length > 0 ? d.combos : undefined}
          />
        );
      case "bestsellers":
        return (
          <ProductVideos
            key={sec.key}
            content={{
              title: d.heading,
              subtitle: d.subheading,
              reels: Array.isArray(d.reels) && d.reels.length > 0 ? d.reels : undefined,
            }}
          />
        );
      case "story":
        return (
          <BrandStoryVideo
            key={sec.key}
            content={{
              headline: d.heading,
              paragraph: d.body,
              posterUrl: d.image,
              image: d.image,
              videoUrl: d.videoUrl || undefined,
              ctaLabel: d.ctaLabel,
              ctaLink: d.ctaLink,
              highlights: Array.isArray(d.highlights) ? d.highlights : undefined,
            }}
          />
        );
      case "routine":
        return (
          <RoutineSteps
            key={sec.key}
            content={{
              title: d.heading,
              steps: Array.isArray(d.steps)
                ? d.steps.map((st: any, idx: number) => ({
                    step: st.stepNumber || String(idx + 1).padStart(2, "0"),
                    title: st.title,
                    time: "Daily AM / PM",
                    product: st.title,
                    slug: st.productSlug || "",
                    desc: st.description,
                    image: st.image,
                  }))
                : undefined,
            }}
          />
        );
      case "faq":
        return (
          <HomeFAQ
            key={sec.key}
            content={{
              title: d.heading,
              items: d.items,
            }}
          />
        );
      case "reviews":
        return (
          <Reviews
            key={sec.key}
            content={{
              title: d.heading,
              subtitle: d.subheading,
              reviews:
                Array.isArray(d.items) && d.items.length > 0
                  ? d.items.map((item: any, idx: number) => ({
                      id: item.id || `creator-${idx + 1}`,
                      creatorImage:
                        item.creatorImage || `/images/creators/creator-${(idx % 5) + 1}.webp`,
                      headline: item.headline || item.author || "Skincare Tip",
                      description: item.description || item.quote || "",
                      productName: item.productName || "OZELIS Skincare",
                      productSlug: item.productSlug || "products",
                      rating: item.rating || 5,
                    }))
                  : undefined,
            }}
          />
        );
      default:
        return null;
    }
  };

  const renderLegacySection = (sec: (typeof dbSections)[0]) => {
    const content = (sec.contentJson as any) || {};
    switch (sec.key) {
      case "hero":
        return <Hero key={sec.id || "hero"} content={content} />;
      case "categories":
        return (
          <ShopByCategory
            key={sec.id || "categories"}
            categories={fallbackCategories}
            content={content}
          />
        );
      case "products":
        return (
          <React.Fragment key={sec.id || "products"}>
            <FeaturedProducts products={products} content={content} />
            <ComboCollection />
          </React.Fragment>
        );
      case "story":
        return <BrandStoryVideo key={sec.id || "story"} content={content} />;
      case "reels":
        return <ProductVideos key={sec.id || "reels"} content={content} />;
      case "routine":
        return <RoutineSteps key={sec.id || "routine"} content={content} />;
      case "banners":
        return <PromoGrid key={sec.id || "banners"} content={content} />;
      case "faq":
        return <HomeFAQ key={sec.id || "faq"} content={content} />;
      case "reviews":
        return <Reviews key={sec.id || "reviews"} content={content} />;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-10 sm:space-y-14 md:space-y-20 pb-0">
      {cmsHome && cmsHome.sections.length > 0
        ? cmsHome.sections.map((sec) => renderCmsSection(sec))
        : dbSections.length > 0
        ? dbSections.map((sec) => renderLegacySection(sec))
        : [
            <Hero key="hero" />,
            <ShopByCategory key="categories" categories={fallbackCategories} />,
            <FeaturedProducts key="products" products={products} />,
            <ComboCollection key="combo-collection" />,
            <BrandStoryVideo key="story" />,
            <ProductVideos key="reels" />,
            <RoutineSteps key="routine" />,
            <PromoGrid key="banners" />,
            <HomeFAQ key="faq" />,
            <Reviews key="reviews" />,
          ]}
    </div>
  );
}

export default HomeView;
