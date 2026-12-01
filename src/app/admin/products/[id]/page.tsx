import { ProductFormView } from "@/features/admin/products";

export default function AdminEditProductPage({
  params,
}: {
  params: { id: string };
}) {
  return <ProductFormView productId={params.id} />;
}

