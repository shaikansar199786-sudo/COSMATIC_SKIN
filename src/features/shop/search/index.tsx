import React from "react";
import { getTrendingSearches } from "./queries";
import { SearchClientView } from "./components/SearchClientView";

export async function SearchView({ initialQuery = "" }: { initialQuery?: string } = {}) {
  const trendingSearches = await getTrendingSearches();

  return <SearchClientView trendingSearches={trendingSearches} initialQuery={initialQuery} />;
}

export default SearchView;

