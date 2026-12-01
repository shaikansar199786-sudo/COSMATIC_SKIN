export default function CheckoutLoading() {
  return (
    <div className="min-h-screen bg-[#FFF8E7]/45">
      {/* Minimal Header Skeleton */}
      <div className="border-b border-[#E8E8E8] bg-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 h-16 flex items-center justify-between animate-pulse">
          <div className="h-4 w-24 rounded bg-[#F3EFE6]" />
          <div className="h-8 w-28 rounded bg-[#F3EFE6]" />
          <div className="h-4 w-28 rounded bg-[#F3EFE6]" />
        </div>
      </div>

      {/* Stepper Skeleton */}
      <div className="mx-auto max-w-6xl px-4 sm:px-6 pt-6 pb-4 animate-pulse">
        <div className="mx-auto max-w-xl h-8 rounded-full bg-white border border-[#E8E8E8] mb-5" />
        <div className="h-12 rounded-[12px] bg-white border border-[#E8E8E8] mb-6" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
          <div className="lg:col-span-7 space-y-4">
            <div className="h-28 rounded-[12px] bg-white border border-[#E8E8E8]" />
            <div className="h-56 rounded-[12px] bg-white border border-[#E8E8E8]" />
            <div className="h-24 rounded-[12px] bg-white border border-[#E8E8E8]" />
            <div className="h-64 rounded-[12px] bg-white border border-[#E8E8E8]" />
          </div>
          <div className="lg:col-span-5">
            <div className="h-[420px] rounded-[12px] bg-white border border-[#E8E8E8]" />
          </div>
        </div>
      </div>
    </div>
  );
}
