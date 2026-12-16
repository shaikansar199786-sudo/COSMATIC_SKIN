import { CollectionView } from "@/features/shop/account/CollectionView";
import { getFeaturedProducts } from "@/features/shop/home/queries";

export default async function AccountCollectionPage() {
  const products = await getFeaturedProducts();
  return <CollectionView products={products} />;
}
