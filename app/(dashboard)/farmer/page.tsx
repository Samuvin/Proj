import Link from "next/link";

export default function FarmerDashboardPage() {
  return (
    <div>
      <h1 className="mb-4 text-xl font-semibold text-zinc-900">Farmer Dashboard</h1>
      <div className="grid gap-4 sm:grid-cols-3">
        <Link
          href="/farmer/upload"
          className="rounded-lg border border-zinc-200 bg-white p-4 shadow-sm hover:border-emerald-500 hover:shadow"
        >
          <h2 className="font-medium text-zinc-900">Upload photo</h2>
          <p className="mt-1 text-sm text-zinc-600">Check musk melon for disease</p>
        </Link>
        <Link
          href="/farmer/machinery"
          className="rounded-lg border border-zinc-200 bg-white p-4 shadow-sm hover:border-emerald-500 hover:shadow"
        >
          <h2 className="font-medium text-zinc-900">Browse machinery</h2>
          <p className="mt-1 text-sm text-zinc-600">Buy from retailers</p>
        </Link>
        <Link
          href="/farmer/orders"
          className="rounded-lg border border-zinc-200 bg-white p-4 shadow-sm hover:border-emerald-500 hover:shadow"
        >
          <h2 className="font-medium text-zinc-900">My orders</h2>
          <p className="mt-1 text-sm text-zinc-600">View order history</p>
        </Link>
      </div>
    </div>
  );
}
