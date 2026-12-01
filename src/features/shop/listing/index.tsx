import React from "react";
import { getListingData, ProductFilterParams } from "./queries";
import { ListingClientView } from "./components/ListingClientView";

export async function ListingView({
  searchParams,
}: {
  searchParams: ProductFilterParams;
}) {
  const { products, totalCount, categories } = await getListingData(searchParams);

  return (
    <ListingClientView
      products={products}
      totalCount={totalCount}
      categories={categories}
    />
  );
}

export default ListingView;

