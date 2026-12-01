import { CustomerDetailView } from "@/features/admin/customers";

export default function AdminCustomerDetailPage({
  params,
}: {
  params: { id: string };
}) {
  return <CustomerDetailView customerId={params.id} />;
}

