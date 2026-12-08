import { SearchView } from "@/features/shop/search";

export default function SearchPage({
  searchParams,
}: {
  searchParams?: { q?: string; search?: string };
}) {
  const initialQuery = searchParams?.q || searchParams?.search || "";
  return <SearchView initialQuery={initialQuery} />;
}
