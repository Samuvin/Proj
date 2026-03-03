"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/Card";
import { Button } from "@/components/Button";
import { Label, Input, Textarea } from "@/components/Input";
import { EmptyState } from "@/components/EmptyState";
import { ListSkeleton } from "@/components/Skeleton";

interface MachineryItem {
  _id: string;
  title: string;
  description: string;
  price: number;
  imageUrls: string[];
  status: string;
}

export default function RetailerMachineryPage() {
  const [list, setList] = useState<MachineryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function fetchList() {
    setLoading(true);
    try {
      const res = await fetch("/api/machinery?mine=1");
      const data = await res.json();
      if (res.ok) setList(data.machinery ?? []);
      else setError(data.error ?? "Failed to load");
    } catch {
      setError("Failed to load machinery");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchList();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/machinery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          price: price === "" ? 0 : Number(price),
          imageUrls: [],
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to add");
        return;
      }
      setTitle("");
      setDescription("");
      setPrice("");
      setShowForm(false);
      await fetchList();
    } catch {
      setError("Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Remove this listing?")) return;
    try {
      const res = await fetch(`/api/machinery/${id}`, { method: "DELETE" });
      if (res.ok) await fetchList();
      else {
        const data = await res.json();
        setError(data.error ?? "Failed to delete");
      }
    } catch {
      setError("Failed to delete");
    }
  }

  if (loading) {
    return (
      <div>
        <h1 className="mb-4 text-xl font-semibold text-zinc-900">My machinery</h1>
        <ListSkeleton count={3} />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-xl font-semibold text-zinc-900">My machinery</h1>
        <Button onClick={() => setShowForm(!showForm)}>
          {showForm ? "Cancel" : "Add listing"}
        </Button>
      </div>

      {showForm && (
        <Card className="mb-6">
          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <Label htmlFor="retailer-title">Title</Label>
              <Input
                id="retailer-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>
            <div>
              <Label htmlFor="retailer-desc">Description</Label>
              <Textarea
                id="retailer-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
              />
            </div>
            <div>
              <Label htmlFor="retailer-price">Price</Label>
              <Input
                id="retailer-price"
                type="number"
                min={0}
                step={0.01}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
              />
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <Button type="submit" disabled={submitting}>
              {submitting ? "Adding…" : "Add"}
            </Button>
          </form>
        </Card>
      )}

      {error && !showForm && <p className="mb-2 text-sm text-red-600">{error}</p>}

      {list.length === 0 ? (
        <EmptyState
          message="No machinery listed yet."
          action={
            <Button onClick={() => setShowForm(true)}>Add your first listing</Button>
          }
        />
      ) : (
        <div className="space-y-3">
          {list.map((item) => (
            <Card key={item._id}>
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <h2 className="font-medium text-zinc-900">{item.title}</h2>
                  <p className="mt-1 text-sm text-zinc-600">{item.description}</p>
                  <p className="mt-1 text-sm font-medium text-zinc-900">₹{item.price.toFixed(2)}</p>
                </div>
                <Button variant="danger" onClick={() => handleDelete(item._id)}>
                  Remove
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
