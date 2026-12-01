import { Suspense } from "react";
import { DashboardView } from "@/features/admin/dashboard";
import { getDashboardData } from "@/features/admin/dashboard/queries";
import AdminLoading from "./loading";

export const dynamic = "force-dynamic";

async function DashboardLoader() {
  const initialData = await getDashboardData("today");
  return <DashboardView initialData={initialData} />;
}

export default function AdminDashboardPage() {
  return (
    <Suspense fallback={<AdminLoading />}>
      <DashboardLoader />
    </Suspense>
  );
}
