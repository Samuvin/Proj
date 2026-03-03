"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { Card } from "@/components/Card";
import { EmptyState } from "@/components/EmptyState";
import { ListSkeleton } from "@/components/Skeleton";

interface UploadItem {
  _id: string;
  filename: string;
  storagePath: string;
  result: {
    category: string;
    diseaseKey?: string;
    suggestedMedicine?: string;
    label?: string;
  };
  createdAt: string;
}

export default function FarmerHistoryPage() {
  const [uploads, setUploads] = useState<UploadItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchUploads() {
      try {
        const res = await fetch("/api/uploads");
        const data = await res.json();
        if (res.ok) setUploads(data.uploads ?? []);
      } finally {
        setLoading(false);
      }
    }
    fetchUploads();
  }, []);

  if (loading) {
    return (
      <div>
        <h1 className="mb-2 text-2xl font-bold text-zinc-900">Upload history</h1>
        <p className="mb-6 text-zinc-600">Past musk melon diagnoses</p>
        <ListSkeleton count={3} />
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <h1 className="mb-2 text-2xl font-bold text-zinc-900">Upload history</h1>
      <p className="mb-6 text-zinc-600">Past musk melon diagnoses</p>
      {uploads.length === 0 ? (
        <EmptyState variant="uploads" title="No uploads yet" message="Upload a photo to get started." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {uploads.map((upload) => (
            <Card key={upload._id} className="overflow-hidden">
              <div className="relative aspect-video w-full bg-zinc-100">
                <Image
                  src={upload.storagePath}
                  alt={upload.filename}
                  fill
                  className="object-cover"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  unoptimized
                />
              </div>
              <div className="p-4">
                <p className="truncate text-sm font-medium text-zinc-900" title={upload.filename}>
                  {upload.filename}
                </p>
                <p className="mt-1 text-sm text-zinc-600">
                  {upload.result.label ?? upload.result.category}
                </p>
                {upload.result.suggestedMedicine && (
                  <p className="mt-1 text-xs text-zinc-500">
                    Suggested: {upload.result.suggestedMedicine}
                  </p>
                )}
                <p className="mt-2 text-xs text-zinc-400">
                  {new Date(upload.createdAt).toLocaleString()}
                </p>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
