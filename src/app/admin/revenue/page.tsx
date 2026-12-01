import dynamic from "next/dynamic";

const AdminRevenueView = dynamic(
  () => import("@/features/admin/revenue").then((m) => m.AdminRevenueView),
  {
    ssr: false,
    loading: () => (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 w-64 rounded-lg bg-line/60" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="h-28 rounded-2xl bg-line/40" />
          <div className="h-28 rounded-2xl bg-line/40" />
          <div className="h-28 rounded-2xl bg-line/40" />
        </div>
        <div className="h-80 rounded-3xl bg-line/40" />
      </div>
    ),
  }
);

export default function AdminRevenuePage() {
  return <AdminRevenueView />;
}
