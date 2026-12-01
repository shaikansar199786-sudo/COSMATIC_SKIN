export default function AdminLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-2">
          <div className="h-7 w-48 rounded-lg bg-[#F3EFE9]" />
          <div className="h-4 w-64 rounded-md bg-[#F7F4EF]" />
        </div>
        <div className="h-10 w-64 rounded-xl bg-[#F3EFE9]" />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-28 rounded-xl border border-[#E8E2D9] bg-[#FAF7F2]/60" />
        ))}
      </div>
      <div className="h-64 rounded-xl border border-[#E8E2D9] bg-[#FAF7F2]/60" />
    </div>
  );
}
