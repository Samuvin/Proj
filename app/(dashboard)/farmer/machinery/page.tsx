"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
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
  const [q, setQ] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [appliedQ, setAppliedQ] = useState("");
  const [appliedMin, setAppliedMin] = useState("");
  const [appliedMax, setAppliedMax] = useState("");

  useEffect(() => {
    const params = new URLSearchParams();
    if (appliedQ.trim()) params.set("q", appliedQ.trim());
    const min = appliedMin.trim() ? Number(appliedMin) : NaN;
    const max = appliedMax.trim() ? Number(appliedMax) : NaN;
    if (Number.isFinite(min) && min >= 0) params.set("minPrice", String(min));
    if (Number.isFinite(max) && max >= 0) params.set("maxPrice", String(max));
    const query = params.toString();
    const url = query ? `/api/machinery?${query}` : "/api/machinery";
    setLoading(true);
    setError("");
    fetch(url)
      .then((res) => res.json())
      .then((data) => {
        if (data.error) setError(data.error);
        else setList(data.machinery ?? []);
      })
      .catch(() => setError("Failed to load machinery"))
      .finally(() => setLoading(false));
  }, [appliedQ, appliedMin, appliedMax]);

  function applySearch() {
    setAppliedQ(q);
    setAppliedMin(minPrice);
    setAppliedMax(maxPrice);
  }

  const hasActiveFilter = appliedQ.trim() || appliedMin.trim() || appliedMax.trim();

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
        <h1 className="mb-2 text-2xl font-bold text-zinc-900">Browse machinery</h1>
        <p className="mb-6 text-zinc-600">Order equipment from retailers</p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <ListSkeleton count={6} />
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <h1 className="mb-2 text-2xl font-bold text-zinc-900">Browse machinery</h1>
      <p className="mb-6 text-zinc-600">Order equipment from retailers</p>
      <Card className="mb-6 p-4">
        <div className="flex flex-wrap items-end gap-3">
          <div className="min-w-[140px] flex-1">
            <label htmlFor="machinery-q" className="mb-1 block text-sm font-medium text-zinc-700">
              Search by title
            </label>
            <input
              id="machinery-q"
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="e.g. Tractor"
              className="w-full rounded-lg border-2 border-zinc-200 px-3 py-2 text-sm focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2"
            />
          </div>
          <div className="w-28">
            <label htmlFor="machinery-min" className="mb-1 block text-sm font-medium text-zinc-700">
              Min price (₹)
            </label>
            <input
              id="machinery-min"
              type="number"
              min={0}
              step={1}
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              className="w-full rounded-lg border-2 border-zinc-200 px-3 py-2 text-sm focus:border-emerald-400 focus:outline-none"
            />
          </div>
          <div className="w-28">
            <label htmlFor="machinery-max" className="mb-1 block text-sm font-medium text-zinc-700">
              Max price (₹)
            </label>
            <input
              id="machinery-max"
              type="number"
              min={0}
              step={1}
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className="w-full rounded-lg border-2 border-zinc-200 px-3 py-2 text-sm focus:border-emerald-400 focus:outline-none"
            />
          </div>
          <Button onClick={applySearch}>Search</Button>
        </div>
      </Card>
      {error && <p className="mb-2 text-sm text-red-600">{error}</p>}
      {list.length === 0 ? (
        <EmptyState
          message={
            hasActiveFilter
              ? "No machinery matches your search. Try different filters."
              : "No machinery listed at the moment."
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((item, i) => (
            <Card
              key={item._id}
              hover
              className={`animate-fade-in stagger-fade-in-${i % 6}`}
            >
              <Link href={`/farmer/machinery/${item._id}`} className="block">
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
              </Link>
              <div className="mt-3 flex gap-2">
                <Link href={`/farmer/machinery/${item._id}`} className="flex-1">
                  <Button variant="secondary" className="w-full">
                    View details
                  </Button>
                </Link>
                <Button
                  className="flex-1"
                  onClick={() => handleBuy(item._id)}
                  disabled={buyingId !== null}
                  loading={buyingId === item._id}
                >
                  {buyingId === item._id ? "Placing…" : "Buy"}
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
