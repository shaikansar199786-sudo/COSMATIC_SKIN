import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin/guard";
import { TeamPermissionsView } from "@/features/admin/pages/TeamPermissionsView";

export const dynamic = "force-dynamic";

export default async function AdminPagePermissionsPage() {
  const guard = await requireAdmin(undefined, { allowedRoles: ["ADMIN"] });
  if (!guard.authorized) {
    redirect("/admin/pages");
  }

  return <TeamPermissionsView currentAdminId={guard.user.id} />;
}

