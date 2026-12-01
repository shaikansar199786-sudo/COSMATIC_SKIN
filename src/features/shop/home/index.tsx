import React from "react";
import dynamic from "next/dynamic";
import { getHomePageData } from "./queries";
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
  const { products, dbCategories, dbSections } = await getHomePageData();

  const categories = dbCategories.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    link: c.link || `/products/${c.slug}`,
    image: c.image || "/images/categories/category-cleanse.webp",
    alt: `${c.name} category`,
    isBestValue: c.badge === "BEST VALUE",
  }));

  const renderSection = (sec: (typeof dbSections)[0]) => {
    const content = (sec.contentJson as any) || {};
    switch (sec.key) {
      case "hero":
        return <Hero key={sec.id || "hero"} content={content} />;
      case "categories":
        return <ShopByCategory key={sec.id || "categories"} categories={categories} content={content} />;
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
      {dbSections.length > 0
        ? dbSections.map((sec) => renderSection(sec))
        : [
            <Hero key="hero" />,
            <ShopByCategory key="categories" categories={categories} />,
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
