export default function ProductsLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 animate-pulse space-y-6">
      <div className="flex items-center justify-between border-b border-line pb-4">
        <div className="h-7 w-48 rounded-lg bg-beige-100" />
        <div className="h-9 w-28 rounded-full bg-beige-100" />
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-5">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="rounded-2xl border border-line bg-white overflow-hidden"
          >
            <div className="aspect-[4/3] w-full bg-beige-50" />
            <div className="p-3.5 space-y-2.5">
              <div className="h-3 w-16 rounded bg-beige-100" />
              <div className="h-4 w-3/4 rounded bg-beige-100" />
              <div className="h-3 w-1/2 rounded bg-beige-50" />
              <div className="h-9 w-full rounded-full bg-beige-100 mt-2" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

