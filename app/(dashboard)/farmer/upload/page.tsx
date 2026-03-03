"use client";

import { useState, useRef } from "react";
import { useToast } from "@/components/ToastContext";
import { Card } from "@/components/Card";
import { Button } from "@/components/Button";

interface DiagnosisResult {
  category: "disease" | "healthy";
  diseaseKey?: string;
  label?: string;
  suggestedMedicine?: string;
}

const ACCEPT = "image/jpeg,image/png,image/webp,image/gif";

function isValidImageFile(file: File): boolean {
  return ACCEPT.split(",").includes(file.type);
}

export default function FarmerUploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [result, setResult] = useState<DiagnosisResult | null>(null);
  const [storagePath, setStoragePath] = useState<string | null>(null);
  const toast = useToast();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  function setFileAndPreview(f: File | null) {
    setPreview((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return f && isValidImageFile(f) ? URL.createObjectURL(f) : null;
    });
    setFile(f);
    setResult(null);
    setStoragePath(null);
    setError("");
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    setFileAndPreview(f ?? null);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files?.[0];
    if (f && isValidImageFile(f)) setFileAndPreview(f);
  }

  function handleDragOver(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(true);
  }

  function handleDragLeave() {
    setDragOver(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!file) {
      setError("Please select an image.");
      return;
    }
    setError("");
    setLoading(true);
    setResult(null);
    setStoragePath(null);
    try {
      const formData = new FormData();
      formData.set("file", file);
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Upload failed");
        return;
      }
      setResult(data.result);
      setStoragePath(data.storagePath ?? null);
      toast.addToast("success", "Diagnosis complete.");
    } catch {
      setError("Something went wrong");
      toast.addToast("error", "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h1 className="mb-4 text-xl font-semibold text-zinc-900">Upload musk melon photo</h1>
      <p className="mb-4 text-sm text-zinc-600">
        Drag an image here or choose a file. Result is based on the file name (e.g. names containing &quot;a&quot;, &quot;b&quot;, &quot;c&quot;, or &quot;d&quot; indicate different diseases).
      </p>
      <form onSubmit={handleSubmit} className="mb-6">
        <div
          role="button"
          tabIndex={0}
          onClick={() => inputRef.current?.click()}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              inputRef.current?.click();
            }
          }}
          className={`mb-4 flex min-h-[140px] cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed px-4 py-6 transition-colors ${
            dragOver
              ? "border-emerald-500 bg-emerald-50/50"
              : "border-zinc-300 bg-zinc-50/50 hover:border-zinc-400 hover:bg-zinc-100/50"
          }`}
        >
          <input
            ref={inputRef}
            type="file"
            accept={ACCEPT}
            onChange={handleFileChange}
            className="sr-only"
            aria-label="Choose image file"
          />
          {preview ? (
            <img
              src={preview}
              alt="Preview"
              className="max-h-24 rounded object-contain"
            />
          ) : (
            <svg className="mx-auto h-10 w-10 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          )}
          <p className="mt-2 text-sm text-zinc-600">
            {file ? file.name : "Drop image or click to browse"}
          </p>
        </div>
        {error && <p className="mb-2 text-sm text-red-600">{error}</p>}
        <Button type="submit" disabled={loading || !file}>
          {loading ? "Checking…" : "Check disease"}
        </Button>
      </form>

      {result && (
        <Card
          className={
            result.category === "healthy"
              ? "border-emerald-200 bg-emerald-50"
              : "border-amber-200 bg-amber-50"
          }
        >
          <h2 className="font-medium text-zinc-900">
            {result.category === "healthy" ? "Healthy" : result.label ?? "Disease detected"}
          </h2>
          <p className="mt-2 text-sm text-zinc-700">{result.suggestedMedicine}</p>
          {(storagePath || preview) && (
            <div className="mt-3">
              <img
                src={storagePath ?? preview ?? ""}
                alt="Uploaded"
                className="max-h-48 rounded border border-zinc-200 object-contain"
              />
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
