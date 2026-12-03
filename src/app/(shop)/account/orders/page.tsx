// Allowed APIs: /api/bootstrap, /api/orders, /api/orders/[id]/cancel
import { OrdersView } from "@/features/shop/account/OrdersView";

export default function AccountOrdersPage() {
  return <OrdersView />;
}
