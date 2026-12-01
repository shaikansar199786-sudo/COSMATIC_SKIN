import React from "react";
import { getTrendingSearches } from "./queries";
import { SearchClientView } from "./components/SearchClientView";

export async function SearchView() {
  const trendingSearches = await getTrendingSearches();

  return <SearchClientView trendingSearches={trendingSearches} />;
}

export default SearchView;

