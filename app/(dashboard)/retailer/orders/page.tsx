"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/Card";
import { Button } from "@/components/Button";
import { EmptyState } from "@/components/EmptyState";
import { ListSkeleton } from "@/components/Skeleton";

interface Order {
  _id: string;
  farmerId: string;
  machineryId: string;
  status: string;
  createdAt: string;
  readByRetailerAt: string | null;
  machineryTitle?: string | null;
  farmerName?: string | null;
}

export default function RetailerOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  async function fetchOrders() {
    try {
      const res = await fetch("/api/orders");
      const data = await res.json();
      if (res.ok) {
        setOrders(data.orders ?? []);
        setUnreadCount(data.unreadCount ?? 0);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchOrders();
  }, []);

  async function markRead(id: string) {
    try {
      const res = await fetch(`/api/orders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ read: true }),
      });
      if (res.ok) await fetchOrders();
    } catch {
      // ignore
    }
  }

  async function updateStatus(id: string, status: string) {
    try {
      const res = await fetch(`/api/orders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (res.ok) await fetchOrders();
    } catch {
      // ignore
    }
  }

  if (loading) {
    return (
      <div>
        <h1 className="mb-2 text-2xl font-bold text-zinc-900">Orders</h1>
        <p className="mb-6 text-zinc-600">Incoming orders from farmers</p>
        <ListSkeleton count={3} />
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900">Orders</h1>
          <p className="mt-1 text-zinc-600">Incoming orders from farmers</p>
        </div>
        {unreadCount > 0 && (
          <span className="rounded-full bg-amber-500 px-2.5 py-0.5 text-sm font-medium text-white">
            {unreadCount} new
          </span>
        )}
      </div>
      {orders.length === 0 ? (
        <EmptyState variant="orders" title="No orders yet" message="Orders from farmers will appear here." />
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <Card
              key={order._id}
              className={
                order.readByRetailerAt == null
                  ? "border-amber-300 bg-amber-50/50"
                  : ""
              }
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-zinc-900">
                    {order.machineryTitle ?? `Machinery ${order.machineryId.slice(-8)}`}
                  </p>
                  <p className="mt-1 text-sm text-zinc-600">
                    Farmer: {order.farmerName ?? order.farmerId.slice(-8)}
                  </p>
                  <p className="mt-1 text-sm capitalize text-zinc-600">
                    Status: {order.status}
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    {new Date(order.createdAt).toLocaleString()}
                  </p>
                  {order.readByRetailerAt == null && (
                    <span className="mt-2 inline-block rounded bg-amber-200 px-2 py-0.5 text-xs font-medium text-amber-800">
                      New
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {order.readByRetailerAt == null && (
                    <Button onClick={() => markRead(order._id)} variant="secondary">
                      Mark read
                    </Button>
                  )}
                  <select
                    value={order.status}
                    onChange={(e) => updateStatus(order._id, e.target.value)}
                    className="rounded-lg border-2 border-zinc-200 px-3 py-2 text-sm font-medium text-zinc-700 focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2"
                  >
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="shipped">Shipped</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
