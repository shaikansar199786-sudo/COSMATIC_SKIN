import { OrderDetailView } from "@/features/admin/orders";

export default function AdminOrderDetailPage({
  params,
}: {
  params: { id: string };
}) {
  return <OrderDetailView orderId={params.id} />;
}

