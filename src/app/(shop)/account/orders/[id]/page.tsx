import { OrderDetailView } from "@/features/shop/account/OrderDetailView";

export default function AccountOrderDetailPage({
  params,
}: {
  params: { id: string };
}) {
  return <OrderDetailView orderId={params.id} />;
}
