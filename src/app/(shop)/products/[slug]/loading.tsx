export default function ProductDetailLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 animate-pulse">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-6 space-y-3">
          <div className="aspect-square w-full rounded-3xl bg-beige-100" />
          <div className="grid grid-cols-4 gap-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="aspect-square rounded-xl bg-beige-50" />
            ))}
          </div>
        </div>
        <div className="lg:col-span-6 space-y-5 pt-2">
          <div className="h-4 w-24 rounded-full bg-beige-100" />
          <div className="h-8 w-5/6 rounded-lg bg-beige-100" />
          <div className="h-6 w-32 rounded-lg bg-beige-100" />
          <div className="space-y-2 pt-2">
            <div className="h-3.5 w-full rounded bg-beige-50" />
            <div className="h-3.5 w-4/5 rounded bg-beige-50" />
          </div>
          <div className="flex gap-2 pt-2">
            <div className="h-10 w-24 rounded-full bg-beige-100" />
            <div className="h-10 w-24 rounded-full bg-beige-100" />
          </div>
          <div className="h-12 w-full rounded-full bg-beige-100 mt-4" />
        </div>
      </div>
    </div>
  );
}

