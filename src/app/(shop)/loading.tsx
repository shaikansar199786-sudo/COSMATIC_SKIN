export default function ShopLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 animate-pulse space-y-8">
      <div className="h-44 sm:h-56 w-full rounded-3xl bg-beige-100" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="rounded-2xl border border-line bg-white p-5 space-y-3"
          >
            <div className="h-4 w-24 rounded bg-beige-100" />
            <div className="h-5 w-3/4 rounded bg-beige-100" />
            <div className="h-3.5 w-full rounded bg-beige-50" />
            <div className="h-3.5 w-2/3 rounded bg-beige-50" />
          </div>
        ))}
      </div>
    </div>
  );
}

