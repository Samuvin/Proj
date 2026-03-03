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
}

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
        <h1 className="mb-4 text-xl font-semibold text-zinc-900">My orders</h1>
        <ListSkeleton count={3} />
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-4 text-xl font-semibold text-zinc-900">My orders</h1>
      {orders.length === 0 ? (
        <EmptyState message="You have no orders yet. Browse machinery to place an order." />
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <Card key={order._id}>
              <p className="text-sm text-zinc-600">
                Order {order._id.slice(-8)} · Machinery {order.machineryId.slice(-8)}
              </p>
              <p className="mt-1 text-sm font-medium capitalize text-zinc-900">
                Status: {order.status}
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
