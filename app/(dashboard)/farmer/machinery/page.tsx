"use client";

import { useState, useEffect } from "react";
import { useToast } from "@/components/ToastContext";
import { Card } from "@/components/Card";
import { Button } from "@/components/Button";
import { EmptyState } from "@/components/EmptyState";
import { ListSkeleton } from "@/components/Skeleton";

interface MachineryItem {
  _id: string;
  title: string;
  description: string;
  price: number;
  imageUrls: string[];
}

export default function FarmerMachineryPage() {
  const toast = useToast();
  const [list, setList] = useState<MachineryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [buyingId, setBuyingId] = useState<string | null>(null);

  useEffect(() => {
    async function fetchList() {
      try {
        const res = await fetch("/api/machinery");
        const data = await res.json();
        if (res.ok) setList(data.machinery ?? []);
        else setError(data.error ?? "Failed to load");
      } catch {
        setError("Failed to load machinery");
      } finally {
        setLoading(false);
      }
    }
    fetchList();
  }, []);

  async function handleBuy(id: string) {
    setError("");
    setBuyingId(id);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ machineryId: id }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to place order");
        toast.addToast("error", data.error ?? "Failed to place order");
        return;
      }
      setBuyingId(null);
      toast.addToast("success", "Order placed. The retailer will be notified.");
    } catch {
      setError("Something went wrong");
      toast.addToast("error", "Something went wrong");
    } finally {
      setBuyingId(null);
    }
  }

  if (loading) {
    return (
      <div>
        <h1 className="mb-4 text-xl font-semibold text-zinc-900">Browse machinery</h1>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <ListSkeleton count={6} />
        </div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-4 text-xl font-semibold text-zinc-900">Browse machinery</h1>
      {error && <p className="mb-2 text-sm text-red-600">{error}</p>}
      {list.length === 0 ? (
        <EmptyState message="No machinery listed at the moment." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((item) => (
            <Card key={item._id} hover>
              <div className="flex min-h-[80px] items-center justify-center rounded bg-zinc-100 mb-3">
                {item.imageUrls?.[0] ? (
                  <img
                    src={item.imageUrls[0]}
                    alt=""
                    className="max-h-32 w-full object-contain"
                  />
                ) : (
                  <span className="text-xs text-zinc-400">No image</span>
                )}
              </div>
              <h2 className="font-medium text-zinc-900">{item.title}</h2>
              <p className="mt-1 line-clamp-2 text-sm text-zinc-600">{item.description}</p>
              <p className="mt-2 font-medium text-zinc-900">₹{item.price.toFixed(2)}</p>
              <Button
                className="mt-3 w-full"
                onClick={() => handleBuy(item._id)}
                disabled={buyingId !== null}
              >
                {buyingId === item._id ? "Placing…" : "Buy"}
              </Button>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
