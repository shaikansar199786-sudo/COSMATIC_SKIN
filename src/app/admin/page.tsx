import { DashboardView } from "@/features/admin/dashboard";
import { getDashboardData } from "@/features/admin/dashboard/queries";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const initialData = await getDashboardData("7d");
  return <DashboardView initialData={initialData} />;
}
