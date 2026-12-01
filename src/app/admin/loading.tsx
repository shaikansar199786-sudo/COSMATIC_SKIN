export default function AdminLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="flex items-center justify-between">
        <div className="h-8 w-56 rounded-lg bg-beige-200/70" />
        <div className="h-9 w-36 rounded-lg bg-beige-200/70" />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-28 rounded-xl bg-white border border-line" />
        ))}
      </div>
      <div className="h-72 rounded-xl bg-white border border-line" />
    </div>
  );
}

