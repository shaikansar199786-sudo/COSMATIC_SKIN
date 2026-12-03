import { redirect } from "next/navigation";

export default function OrderDetailRedirectPage({
  params,
}: {
  params: { id: string };
}) {
  redirect(`/account/orders/${params.id}`);
}
