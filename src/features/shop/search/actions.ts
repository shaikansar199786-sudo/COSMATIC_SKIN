"use server";

import { getSearchSuggestions, logSearchQuery } from "./queries";

export async function searchAction(query: string) {
  const result = await getSearchSuggestions(query);
  const totalResults = result.products.length + result.categories.length;
  await logSearchQuery(query, totalResults);
  return result;
}

