import { Suspense } from "react";
import { ListingView } from "@/features/shop/listing";

export const revalidate = 300;

export default function ProductsPage({
  searchParams,
}: {
  searchParams: Record<string, string | undefined>;
}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-canvas" />}>
      <ListingView
        searchParams={{
          ...searchParams,
          search: searchParams.search || searchParams.q,
        }}
      />
    </Suspense>
  );
}
