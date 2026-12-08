"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Clock, Sparkles } from "lucide-react";
import { BLUR_DATA_URL } from "@/lib/utils";
import { Reveal } from "@/components/ui/Reveal";
import { BLOG_ARTICLES, BLOG_CATEGORIES, type BlogArticle } from "./articles";

export function BlogListClient() {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  const filteredArticles: BlogArticle[] =
    selectedCategory === "All"
      ? BLOG_ARTICLES
      : BLOG_ARTICLES.filter((a) => a.category === selectedCategory);

  const featured = filteredArticles[0];
  const rest = filteredArticles.slice(1);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-12">
      {/* Category Filter Pills */}
      <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5">
        {BLOG_CATEGORIES.map((category) => {
          const isActive = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={`rounded-full px-4 py-2 text-xs font-bold transition-all ${
                isActive
                  ? "bg-moss text-gold-light border border-gold/40 shadow-soft"
                  : "bg-beige-50 text-ink/80 border border-line hover:border-gold hover:text-moss"
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* Featured Article Spotlight */}
      {featured && (
        <Reveal direction="up" duration={550}>
          <Link
            href={`/blog/${featured.slug}`}
            prefetch={true}
            className="group grid grid-cols-1 lg:grid-cols-12 overflow-hidden rounded-3xl border border-line bg-beige-50 shadow-soft hover:border-gold hover:shadow-card transition-all duration-300"
          >
            <div className="relative aspect-[16/10] lg:aspect-auto lg:min-h-[340px] lg:col-span-6 overflow-hidden bg-moss-dark">
              <Image
                src={featured.coverImage}
                alt={featured.title}
                fill
                priority
                quality={80}
                placeholder="blur"
                blurDataURL={BLUR_DATA_URL}
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
              />
              <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-moss-dark/85 backdrop-blur-md border border-gold/40 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-gold-light">
                <Sparkles className="h-3 w-3 text-gold" />
                Featured Guide
              </span>
            </div>

            <div className="lg:col-span-6 p-6 sm:p-10 flex flex-col justify-between space-y-5">
              <div className="space-y-3">
                <div className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-wider text-gold-dark">
                  <span>{featured.category}</span>
                  <span>•</span>
                  <span className="inline-flex items-center gap-1 text-muted font-medium normal-case">
                    <Clock className="h-3.5 w-3.5" />
                    {featured.readTime}
                  </span>
                </div>
                <h2 className="font-heading text-2xl sm:text-3xl font-bold tracking-tight text-ink group-hover:text-moss transition-colors leading-[1.2]">
                  {featured.title}
                </h2>
                <p className="text-xs sm:text-sm text-muted leading-relaxed">
                  {featured.excerpt}
                </p>
              </div>

              <div className="pt-2 flex items-center justify-between border-t border-line/70">
                <span className="text-xs font-medium text-muted">{featured.publishedAt}</span>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-moss group-hover:text-gold-dark transition-colors">
                  <span>Read Article</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </span>
              </div>
            </div>
          </Link>
        </Reveal>
      )}

      {/* Article Grid */}
      {rest.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {rest.map((article, idx) => (
            <Reveal key={article.slug} delay={idx * 80} duration={550} direction="up">
              <Link
                href={`/blog/${article.slug}`}
                prefetch={true}
                className="group h-full flex flex-col justify-between overflow-hidden rounded-card border border-line bg-surface shadow-soft hover:border-gold hover:shadow-card hover:-translate-y-1 transition-all duration-300"
              >
                <div>
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-beige-50">
                    <Image
                      src={article.coverImage}
                      alt={article.title}
                      fill
                      loading="lazy"
                      quality={75}
                      placeholder="blur"
                      blurDataURL={BLUR_DATA_URL}
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-5 sm:p-6 space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-bold uppercase tracking-wider text-gold-dark">
                        {article.category}
                      </span>
                      <span className="inline-flex items-center gap-1 text-muted">
                        <Clock className="h-3 w-3" />
                        {article.readTime}
                      </span>
                    </div>
                    <h3 className="font-heading text-base sm:text-lg font-bold text-ink group-hover:text-moss transition-colors leading-snug">
                      {article.title}
                    </h3>
                    <p className="text-xs text-muted leading-relaxed line-clamp-3">
                      {article.excerpt}
                    </p>
                  </div>
                </div>

                <div className="px-5 sm:px-6 pb-5 pt-3 border-t border-line/60 flex items-center justify-between text-xs">
                  <span className="text-muted">{article.publishedAt}</span>
                  <span className="inline-flex items-center gap-1 font-bold text-moss group-hover:text-gold-dark transition-colors">
                    <span>Read</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      )}
    </div>
  );
}

