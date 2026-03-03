"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useToast } from "@/components/ToastContext";
import { Card } from "@/components/Card";
import { Button } from "@/components/Button";

interface MachineryItem {
  _id: string;
  title: string;
  description: string;
  price: number;
  imageUrls: string[];
  status: string;
}

export default function MachineryDetailPage() {
  const params = useParams();
  const router = useRouter();
  const toast = useToast();
  const id = typeof params.id === "string" ? params.id : "";
  const [item, setItem] = useState<MachineryItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [buying, setBuying] = useState(false);

  useEffect(() => {
    if (!id) return;
    async function fetchItem() {
      try {
        const res = await fetch(`/api/machinery/${id}`);
        const data = await res.json();
        if (res.ok) setItem(data);
        else setItem(null);
      } catch {
        setItem(null);
      } finally {
        setLoading(false);
      }
    }
    fetchItem();
  }, [id]);

  async function handleBuy() {
    if (!item || item.status !== "active") return;
    setBuying(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ machineryId: item._id }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.addToast("error", data.error ?? "Failed to place order");
        return;
      }
      toast.addToast("success", "Order placed. The retailer will be notified.");
      router.push("/farmer/orders");
    } catch {
      toast.addToast("error", "Something went wrong");
    } finally {
      setBuying(false);
    }
  }

  if (loading) {
    return (
      <div>
        <div className="mb-4">
          <Link
            href="/farmer/machinery"
            className="text-sm font-medium text-emerald-600 hover:text-emerald-700"
          >
            ← Back to machinery
          </Link>
        </div>
        <div className="h-64 animate-pulse rounded-2xl bg-zinc-200" />
        <div className="mt-4 h-8 w-3/4 animate-pulse rounded bg-zinc-200" />
        <div className="mt-2 h-4 w-full animate-pulse rounded bg-zinc-100" />
      </div>
    );
  }

  if (!item) {
    return (
      <div className="animate-fade-in">
        <Link
          href="/farmer/machinery"
          className="text-sm font-medium text-emerald-600 hover:text-emerald-700"
        >
          ← Back to machinery
        </Link>
        <p className="mt-4 text-zinc-600">Machinery not found.</p>
      </div>
    );
  }

  const isActive = item.status === "active";

  return (
    <div className="animate-fade-in">
      <div className="mb-4">
        <Link
          href="/farmer/machinery"
          className="text-sm font-medium text-emerald-600 hover:text-emerald-700"
        >
          ← Back to machinery
        </Link>
      </div>
      <Card className="overflow-hidden">
        {item.imageUrls && item.imageUrls.length > 0 ? (
          <div className="relative aspect-video w-full bg-zinc-100">
            <Image
              src={item.imageUrls[0]}
              alt={item.title}
              fill
              className="object-contain"
              sizes="(max-width: 768px) 100vw, 800px"
              priority
              unoptimized
            />
          </div>
        ) : (
          <div className="flex aspect-video w-full items-center justify-center rounded-t-xl bg-zinc-100 text-zinc-400">
            No image
          </div>
        )}
        <div className="p-6">
          <h1 className="text-2xl font-bold text-zinc-900">{item.title}</h1>
          <p className="mt-2 text-3xl font-semibold text-emerald-600">
            ₹{item.price.toFixed(2)}
          </p>
          {item.description && (
            <div className="mt-4">
              <h2 className="text-sm font-semibold text-zinc-700">Description</h2>
              <p className="mt-1 whitespace-pre-wrap text-zinc-600">{item.description}</p>
            </div>
          )}
          {item.imageUrls && item.imageUrls.length > 1 && (
            <div className="mt-4">
              <h2 className="text-sm font-semibold text-zinc-700">More images</h2>
              <div className="mt-2 flex gap-2 overflow-x-auto pb-2">
                {item.imageUrls.slice(1, 5).map((url, i) => (
                  <div
                    key={i}
                    className="relative h-24 w-24 flex-shrink-0 overflow-hidden rounded-lg bg-zinc-100"
                  >
                    <Image
                      src={url}
                      alt=""
                      fill
                      className="object-cover"
                      sizes="96px"
                      unoptimized
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
          <div className="mt-6 flex flex-wrap gap-3">
            <Button
              onClick={handleBuy}
              disabled={!isActive}
              loading={buying}
            >
              {buying ? "Placing order…" : isActive ? "Buy now" : "Unavailable"}
            </Button>
            {!isActive && (
              <span className="rounded-full bg-zinc-200 px-3 py-1 text-sm text-zinc-600">
                No longer available
              </span>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}
