export default function AccountLoading() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-8 md:grid-cols-[240px_1fr]">
        <div className="hidden md:block space-y-2">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-10 rounded-xl bg-[#F7F5F3] animate-pulse"
            />
          ))}
        </div>
        <div className="space-y-4">
          <div className="h-8 w-48 rounded-lg bg-[#F7F5F3] animate-pulse" />
          <div className="h-32 rounded-2xl border border-line bg-[#F7F5F3]/60 animate-pulse" />
          <div className="h-48 rounded-2xl border border-line bg-[#F7F5F3]/60 animate-pulse" />
        </div>
      </div>
    </div>
  );
}
