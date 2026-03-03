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

  if (loading) {
    return (
      <div>
        <h1 className="mb-4 text-xl font-semibold text-zinc-900">Orders</h1>
        <ListSkeleton count={3} />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-xl font-semibold text-zinc-900">Orders</h1>
        {unreadCount > 0 && (
          <span className="rounded-full bg-amber-500 px-2.5 py-0.5 text-sm font-medium text-white">
            {unreadCount} new
          </span>
        )}
      </div>
      {orders.length === 0 ? (
        <EmptyState message="No orders yet." />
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
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-zinc-600">
                    Order {order._id.slice(-8)} · Machinery {order.machineryId.slice(-8)}
                  </p>
                  <p className="mt-1 text-sm text-zinc-600">Farmer ID: {order.farmerId.slice(-8)}</p>
                  <p className="mt-1 text-sm font-medium capitalize text-zinc-900">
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
                {order.readByRetailerAt == null && (
                  <Button onClick={() => markRead(order._id)}>Mark read</Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
