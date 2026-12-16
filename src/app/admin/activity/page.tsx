import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin/guard";
import { ActivityLogView } from "@/features/admin/activity/ActivityLogView";

export const dynamic = "force-dynamic";

export default async function AdminActivityPage() {
  const guard = await requireAdmin(undefined, { allowedRoles: ["ADMIN"] });
  if (!guard.authorized) {
    redirect("/admin");
  }

  return <ActivityLogView />;
}

