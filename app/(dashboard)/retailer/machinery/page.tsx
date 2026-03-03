"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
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
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [imageUploading, setImageUploading] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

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

  async function handleImageSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (imageUrls.length >= 10) {
      setError("Maximum 10 images per listing.");
      return;
    }
    setError("");
    setImageUploading(true);
    try {
      const formData = new FormData();
      formData.set("file", file);
      const res = await fetch("/api/upload/image", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Upload failed");
        return;
      }
      if (data.url) setImageUrls((prev) => [...prev, data.url].slice(0, 10));
    } catch {
      setError("Upload failed");
    } finally {
      setImageUploading(false);
      e.target.value = "";
    }
  }

  function removeImage(url: string) {
    setImageUrls((prev) => prev.filter((u) => u !== url));
  }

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
          imageUrls,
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
      setImageUrls([]);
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
        <h1 className="mb-2 text-2xl font-bold text-zinc-900">My machinery</h1>
        <p className="mb-6 text-zinc-600">List and manage your equipment</p>
        <ListSkeleton count={3} />
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900">My machinery</h1>
          <p className="mt-1 text-zinc-600">List and manage your equipment</p>
        </div>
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
            <div>
              <Label htmlFor="retailer-images">Images</Label>
              <input
                id="retailer-images"
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="hidden"
                onChange={handleImageSelect}
              />
              <div className="mt-1 flex flex-wrap items-center gap-2">
                {imageUrls.map((url) => (
                  <div
                    key={url}
                    className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-lg border-2 border-zinc-200 bg-zinc-100"
                  >
                    <Image
                      src={url}
                      alt=""
                      fill
                      className="object-cover"
                      sizes="80px"
                      unoptimized
                    />
                    <button
                      type="button"
                      onClick={() => removeImage(url)}
                      className="absolute right-1 top-1 rounded-full bg-red-500 p-0.5 text-white hover:bg-red-600"
                      aria-label="Remove image"
                    >
                      <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                ))}
                {imageUrls.length < 10 && (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={imageUploading}
                    className="flex h-20 w-20 flex-shrink-0 items-center justify-center rounded-lg border-2 border-dashed border-zinc-300 bg-zinc-50 text-zinc-500 hover:border-emerald-400 hover:bg-emerald-50 hover:text-emerald-600 disabled:opacity-50"
                  >
                    {imageUploading ? "…" : "+"}
                  </button>
                )}
              </div>
              <p className="mt-1 text-xs text-zinc-500">Up to 10 images. JPEG, PNG, WebP, GIF. Max 5 MB each.</p>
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
          variant="machinery"
          title="No machinery listed yet"
          message="Add your first listing to get started."
          action={
            <Button onClick={() => setShowForm(true)}>Add your first listing</Button>
          }
        />
      ) : (
        <div className="space-y-3">
          {list.map((item) => (
            <Card key={item._id}>
              <div className="flex gap-4">
                {item.imageUrls?.[0] ? (
                  <div className="relative h-20 w-24 flex-shrink-0 overflow-hidden rounded-lg bg-zinc-100">
                    <Image
                      src={item.imageUrls[0]}
                      alt=""
                      fill
                      className="object-cover"
                      sizes="96px"
                      unoptimized
                    />
                  </div>
                ) : (
                  <div className="flex h-20 w-24 flex-shrink-0 items-center justify-center rounded-lg bg-zinc-100 text-xs text-zinc-400">
                    No image
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <h2 className="font-medium text-zinc-900">{item.title}</h2>
                  <p className="mt-1 line-clamp-2 text-sm text-zinc-600">{item.description}</p>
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
