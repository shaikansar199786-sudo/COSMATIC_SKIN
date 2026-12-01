import React from "react";
import { getProductDetailData } from "./queries";
import { ProductDetailClientView } from "./components/ProductDetailClientView";

export async function ProductDetailView({ slug }: { slug: string }) {
  const data = await getProductDetailData(slug);

  return (
    <ProductDetailClientView
      product={data.product}
      relatedProducts={data.relatedProducts}
      bundleProduct={data.bundleProduct}
      coupons={data.coupons}
    />
  );
}

export default ProductDetailView;

