"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/Card";
import { EmptyState } from "@/components/EmptyState";
import { ListSkeleton } from "@/components/Skeleton";

interface Order {
  _id: string;
  machineryId: string;
  retailerId: string;
  status: string;
  createdAt: string;
  machineryTitle?: string | null;
}

const STATUS_LABELS: Record<string, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  shipped: "Shipped",
  cancelled: "Cancelled",
};

export default function FarmerOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchOrders() {
      try {
        const res = await fetch("/api/orders");
        const data = await res.json();
        if (res.ok) setOrders(data.orders ?? []);
      } finally {
        setLoading(false);
      }
    }
    fetchOrders();
  }, []);

  if (loading) {
    return (
      <div>
        <h1 className="mb-2 text-2xl font-bold text-zinc-900">My orders</h1>
        <p className="mb-6 text-zinc-600">Your order history</p>
        <ListSkeleton count={3} />
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <h1 className="mb-2 text-2xl font-bold text-zinc-900">My orders</h1>
      <p className="mb-6 text-zinc-600">Your order history</p>
      {orders.length === 0 ? (
        <EmptyState variant="orders" title="No orders yet" message="Browse machinery to place an order." />
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <Card key={order._id}>
              <p className="text-sm font-medium text-zinc-900">
                {order.machineryTitle ?? `Machinery ${order.machineryId.slice(-8)}`}
              </p>
              <p className="mt-1 text-sm text-zinc-600">
                Status: {STATUS_LABELS[order.status] ?? order.status}
              </p>
              <p className="mt-1 text-xs text-zinc-500">
                {new Date(order.createdAt).toLocaleString()}
              </p>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
