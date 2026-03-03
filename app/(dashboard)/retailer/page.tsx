import Link from "next/link";

export default function RetailerDashboardPage() {
  return (
    <div>
      <h1 className="mb-4 text-xl font-semibold text-zinc-900">Retailer Dashboard</h1>
      <div className="grid gap-4 sm:grid-cols-2">
        <Link
          href="/retailer/machinery"
          className="rounded-lg border border-zinc-200 bg-white p-4 shadow-sm hover:border-emerald-500 hover:shadow"
        >
          <h2 className="font-medium text-zinc-900">My machinery</h2>
          <p className="mt-1 text-sm text-zinc-600">Add and manage listings</p>
        </Link>
        <Link
          href="/retailer/orders"
          className="rounded-lg border border-zinc-200 bg-white p-4 shadow-sm hover:border-emerald-500 hover:shadow"
        >
          <h2 className="font-medium text-zinc-900">Orders</h2>
          <p className="mt-1 text-sm text-zinc-600">View and fulfill orders</p>
        </Link>
      </div>
    </div>
  );
}
