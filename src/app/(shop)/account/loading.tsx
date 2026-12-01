export default function AccountLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="space-y-2">
        <div className="h-8 w-56 rounded-lg bg-gray-100" />
        <div className="h-4 w-40 rounded-md bg-gray-100" />
      </div>
      <div className="h-44 rounded-xl border border-[#E5EAE7] bg-gray-50" />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="h-36 rounded-xl border border-[#E5EAE7] bg-gray-50" />
        <div className="h-36 rounded-xl border border-[#E5EAE7] bg-gray-50" />
        <div className="h-36 rounded-xl border border-[#E5EAE7] bg-gray-50" />
      </div>
    </div>
  );
}
