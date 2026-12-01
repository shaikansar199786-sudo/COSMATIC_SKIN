import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin/guard";
import { InfluencersListView } from "@/features/admin/influencers/InfluencersListView";

export const dynamic = "force-dynamic";

export default async function AdminInfluencersPage() {
  const guard = await requireAdmin(undefined, { allowedRoles: ["ADMIN"] });
  if (!guard.authorized) {
    redirect("/admin/login");
  }
  return <InfluencersListView />;
}

