import Link from "next/link";

export default function ShopNotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center space-y-4">
      <p className="text-xs font-bold uppercase tracking-widest text-[#2E6F40]">404</p>
      <h1 className="font-heading text-2xl font-bold text-[#0F2A1D]">
        Page not found
      </h1>
      <p className="text-xs text-slate-600">
        The page you&apos;re looking for may have moved or is no longer available.
      </p>
      <div className="pt-2">
        <Link
          href="/products"
          className="inline-flex min-h-[40px] items-center rounded-xl bg-[#0F2A1D] px-5 text-xs font-semibold text-white hover:bg-black"
        >
          Explore Products
        </Link>
      </div>
    </div>
  );
}

