import { ProductDetailView } from "@/features/shop/product-detail";

export const revalidate = 300;

interface ProductPageProps {
  params: { slug: string };
}

export default function ProductPage({ params }: ProductPageProps) {
  return <ProductDetailView slug={params.slug} />;
}
