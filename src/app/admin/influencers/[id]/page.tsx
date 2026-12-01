import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin/guard";
import { InfluencerDetailView } from "@/features/admin/influencers/InfluencerDetailView";

export const dynamic = "force-dynamic";

export default async function AdminInfluencerDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const guard = await requireAdmin(undefined, { allowedRoles: ["ADMIN"] });
  if (!guard.authorized) {
    redirect("/admin/login");
  }
  return <InfluencerDetailView influencerId={params.id} />;
}

