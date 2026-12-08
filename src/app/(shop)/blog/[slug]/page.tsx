import React from "react";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2, Clock } from "lucide-react";
import { siteConfig } from "@/lib/site";
import { BLUR_DATA_URL } from "@/lib/utils";
import { BLOG_ARTICLES } from "../articles";

export function generateStaticParams() {
  return BLOG_ARTICLES.map((article) => ({ slug: article.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }) {
  const article = BLOG_ARTICLES.find((a) => a.slug === params.slug);
  if (!article) return { title: `Blog | ${siteConfig.name}` };
  return {
    title: `${article.title} | ${siteConfig.name} Journal`,
    description: article.excerpt,
  };
}

export default function BlogArticlePage({ params }: { params: { slug: string } }) {
  const article = BLOG_ARTICLES.find((a) => a.slug === params.slug);
  if (!article) {
    notFound();
  }

  const related = BLOG_ARTICLES.filter((a) => a.slug !== article.slug).slice(0, 3);

  return (
    <div className="bg-white text-ink py-8 sm:py-12">
      <article className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Back Link */}
        <Link
          href="/blog"
          prefetch={true}
          className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted hover:text-moss transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Journal</span>
        </Link>

        {/* Article Header */}
        <header className="space-y-4">
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="rounded-full bg-gold/15 border border-gold/30 px-3 py-1 font-bold uppercase tracking-wider text-gold-dark text-[10px]">
              {article.category}
            </span>
            <span className="inline-flex items-center gap-1 text-muted">
              <Clock className="h-3.5 w-3.5" />
              {article.readTime}
            </span>
            <span className="text-muted">•</span>
            <span className="text-muted">{article.publishedAt}</span>
            <span className="text-muted">•</span>
            <span className="font-medium text-ink">{article.author}</span>
          </div>

          <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-ink leading-[1.15]">
            {article.title}
          </h1>

          <p className="text-sm sm:text-base text-muted leading-relaxed">
            {article.excerpt}
          </p>
        </header>

        {/* Cover Image */}
        <div className="relative aspect-[16/9] w-full overflow-hidden rounded-3xl border border-line bg-beige-50 shadow-soft">
          <Image
            src={article.coverImage}
            alt={article.title}
            fill
            priority
            quality={85}
            placeholder="blur"
            blurDataURL={BLUR_DATA_URL}
            sizes="(max-width: 1024px) 100vw, 896px"
            className="object-cover object-center"
          />
        </div>

        {/* Key Takeaways Box */}
        <div className="rounded-2xl border border-gold/35 bg-beige-50 p-5 sm:p-6 space-y-3">
          <h2 className="font-heading text-sm font-bold uppercase tracking-wider text-gold-dark">
            Key Takeaways
          </h2>
          <ul className="space-y-2">
            {article.keyTakeaways.map((point) => (
              <li key={point} className="flex items-start gap-2.5 text-xs sm:text-sm text-ink/90">
                <CheckCircle2 className="h-4 w-4 text-gold-dark shrink-0 mt-0.5" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Article Sections */}
        <div className="space-y-7 pt-2">
          {article.sections.map((section) => (
            <section key={section.heading} className="space-y-2.5">
              <h2 className="font-heading text-xl sm:text-2xl font-bold text-ink">
                {section.heading}
              </h2>
              <p className="text-sm sm:text-base text-muted leading-relaxed">
                {section.body}
              </p>
            </section>
          ))}
        </div>

        {/* Recommended Product Card */}
        <div className="rounded-3xl border border-gold/35 bg-gradient-to-br from-moss-dark to-moss p-5 sm:p-7 text-white shadow-soft">
          <div className="flex flex-col sm:flex-row items-center gap-5">
            <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl border border-white/20 bg-white">
              <Image
                src={article.recommendedProduct.image}
                alt={article.recommendedProduct.name}
                fill
                sizes="96px"
                className="object-cover"
              />
            </div>
            <div className="flex-1 text-center sm:text-left space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-widest text-gold-light">
                Featured In This Guide
              </span>
              <h3 className="font-heading text-lg sm:text-xl font-bold text-white">
                {article.recommendedProduct.name}
              </h3>
              <p className="text-xs text-mist/80">{article.recommendedProduct.tagline}</p>
            </div>
            <Link
              href={`/products/${article.recommendedProduct.slug}`}
              prefetch={true}
              className="inline-flex shrink-0 items-center gap-2 rounded-full bg-gold px-6 py-3 text-xs font-bold text-moss-dark shadow-md hover:bg-gold-light transition-all"
            >
              <span>Shop · ₹{article.recommendedProduct.price}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {/* Related Articles */}
        <div className="pt-8 border-t border-line space-y-5">
          <h2 className="font-heading text-xl font-bold text-ink">Continue Reading</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {related.map((item) => (
              <Link
                key={item.slug}
                href={`/blog/${item.slug}`}
                prefetch={true}
                className="group rounded-card border border-line bg-surface p-4 shadow-soft hover:border-gold transition-all space-y-2"
              >
                <span className="text-[10px] font-bold uppercase tracking-wider text-gold-dark">
                  {item.category}
                </span>
                <h3 className="font-heading text-sm font-bold text-ink group-hover:text-moss line-clamp-2">
                  {item.title}
                </h3>
                <p className="text-[11px] text-muted">{item.readTime}</p>
              </Link>
            ))}
          </div>
        </div>
      </article>
    </div>
  );
}

