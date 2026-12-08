"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Search as SearchIcon, X, TrendingUp, History, ArrowRight } from "lucide-react";
import { searchAction } from "../actions";

interface SearchClientViewProps {
  trendingSearches: string[];
  initialQuery?: string;
}

export function SearchClientView({ trendingSearches, initialQuery = "" }: SearchClientViewProps) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [results, setResults] = useState<{
    products: any[];
    categories: any[];
  }>({ products: [], categories: [] });
  const [isSearching, setIsSearching] = useState(false);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  // Load recent searches from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem("store_recent_searches");
      if (stored) {
        setRecentSearches(JSON.parse(stored));
      }
    } catch (e) {}
  }, []);

  const saveRecentSearch = (term: string) => {
    try {
      const updated = [term, ...recentSearches.filter((s) => s !== term)].slice(0, 8);
      setRecentSearches(updated);
      localStorage.setItem("store_recent_searches", JSON.stringify(updated));
    } catch (e) {}
  };

  const clearRecentSearches = () => {
    setRecentSearches([]);
    localStorage.removeItem("store_recent_searches");
  };

  // Debounced (250ms) search
  useEffect(() => {
    if (!query.trim()) {
      setResults({ products: [], categories: [] });
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    if (debounceRef.current) clearTimeout(debounceRef.current);

    debounceRef.current = setTimeout(async () => {
      const res = await searchAction(query);
      setResults(res);
      setIsSearching(false);
    }, 250);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query]);

  // Highlight matched substrings safely
  const highlightMatch = (text: string, match: string) => {
    const trimmed = match.trim();
    if (!trimmed) return text;
    const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const parts = text.split(new RegExp(`(${escaped})`, "gi"));
    return parts.map((part, i) =>
      part.toLowerCase() === trimmed.toLowerCase() ? (
        <span key={i} className="text-brand font-bold underline">
          {part}
        </span>
      ) : (
        part
      )
    );
  };

  const fallbackTrending = trendingSearches.length
    ? trendingSearches
    : ["Rice Water Face Wash", "PDRN Serum", "Cloud Cream", "Sunscreen SPF 50+", "Ritual Box"];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    saveRecentSearch(trimmed);
    router.push(`/products?search=${encodeURIComponent(trimmed)}`);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 lg:px-8">
      {/* Search Input Bar */}
      <form onSubmit={handleSubmit} className="relative mb-6">
        <input
          type="search"
          placeholder="Search cleansers, serums, moisturizers, sunscreen..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          autoFocus
          className="w-full rounded-2xl border border-line bg-surface py-3.5 pl-12 pr-10 text-sm text-ink placeholder:text-muted shadow-soft focus:border-brand focus:ring-1 focus:ring-brand focus:outline-none"
        />
        <SearchIcon className="absolute left-4 top-4 h-5 w-5 text-muted pointer-events-none" />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            className="absolute right-4 top-4 text-muted hover:text-ink"
            aria-label="Clear search"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </form>

      {/* State 1: When user hasn't typed anything yet */}
      {!query.trim() && (
        <div className="space-y-6">
          {/* Recent Searches */}
          {recentSearches.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted">
                  <History className="h-4 w-4" />
                  <span>Recent Searches</span>
                </div>
                <button
                  onClick={clearRecentSearches}
                  className="text-xs text-brand hover:underline"
                >
                  Clear All
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {recentSearches.map((term) => (
                  <button
                    key={term}
                    onClick={() => setQuery(term)}
                    className="flex items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-1.5 text-xs font-medium text-ink hover:border-brand transition-colors shadow-xs"
                  >
                    <span>{term}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Trending Searches */}
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted mb-3">
              <TrendingUp className="h-4 w-4 text-brand" />
              <span>Trending Searches</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {fallbackTrending.map((term) => (
                <button
                  key={term}
                  onClick={() => {
                    setQuery(term);
                    saveRecentSearch(term);
                  }}
                  className="rounded-full border border-line bg-surface px-4 py-2 text-xs font-medium text-ink hover:border-brand hover:bg-brand/5 transition-all shadow-xs"
                >
                  {term}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* State 2: While typing with suggestions & highlighted matches */}
      {query.trim().length > 0 && (
        <div className="space-y-6 animate-fade-up">
          {/* Category matches */}
          {results.categories.length > 0 && (
            <div className="rounded-2xl border border-line bg-surface p-4 shadow-soft">
              <span className="text-[10px] font-bold uppercase tracking-widest text-muted">
                In Categories
              </span>
              <div className="mt-2 divide-y divide-line">
                {results.categories.map((c) => (
                  <Link
                    key={c.id}
                    href={`/products?category=${c.slug}`}
                    onClick={() => saveRecentSearch(c.name)}
                    className="flex items-center justify-between py-2 text-sm text-ink hover:text-brand"
                  >
                    <span>{highlightMatch(c.name, query)}</span>
                    <ArrowRight className="h-4 w-4 text-muted" />
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Product suggestions */}
          {results.products.length > 0 && (
            <div className="rounded-2xl border border-line bg-surface p-4 shadow-soft">
              <span className="text-[10px] font-bold uppercase tracking-widest text-muted">
                Product Matches
              </span>
              <div className="mt-2 divide-y divide-line">
                {results.products.map((p) => (
                  <Link
                    key={p.id}
                    href={`/products/${p.slug}`}
                    onClick={() => saveRecentSearch(p.name)}
                    className="flex items-center gap-3 py-2.5 hover:bg-canvas rounded-lg px-2 transition-colors"
                  >
                    <div className="relative h-12 w-10 shrink-0 overflow-hidden rounded bg-canvas border border-line">
                      <Image
                        src={p.images[0]?.url || "/images/products/p-1.webp"}
                        alt={p.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-1">
                      <p className="text-xs font-semibold text-ink line-clamp-1">
                        {highlightMatch(p.name, query)}
                      </p>
                      <p className="text-[11px] font-semibold text-brand mt-0.5">
                        ₹{p.price || p.variants[0]?.price || 0}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Empty state with suggestions */}
          {!isSearching &&
            results.products.length === 0 &&
            results.categories.length === 0 && (
              <div className="rounded-2xl border border-line bg-surface p-8 text-center shadow-soft">
                <p className="font-heading text-lg font-bold text-ink">
                  No exact matches for &ldquo;{query}&rdquo;
                </p>
                <p className="text-xs text-muted mt-1">
                  Check your spelling or explore popular categories below.
                </p>
                <div className="mt-4 flex justify-center gap-2">
                  <Link
                    href="/products"
                    className="rounded-full bg-brand px-4 py-2 text-xs font-semibold text-white shadow hover:bg-brand-dark"
                  >
                    Browse All Collections
                  </Link>
                </div>
              </div>
            )}
        </div>
      )}
    </div>
  );
}

