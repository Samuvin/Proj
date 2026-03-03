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
    <div className="animate-fade-in">
      <h1 className="mb-2 text-2xl font-bold text-zinc-900">Upload musk melon photo</h1>
      <p className="mb-6 text-sm text-zinc-600">
        Drag an image here or choose a file. Result is based on the file name (e.g. names containing &quot;a&quot;, &quot;b&quot;, &quot;c&quot;, or &quot;d&quot; indicate different diseases).
      </p>
      <form onSubmit={handleSubmit} className="mb-8">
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
          className={`mb-4 flex min-h-[180px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-8 transition-all duration-200 ${
            dragOver
              ? "border-emerald-600 bg-gradient-to-br from-emerald-100 to-teal-100/90 shadow-lg shadow-emerald-500/10 ring-2 ring-emerald-400/30"
              : "border-zinc-200 bg-zinc-50/50 hover:border-emerald-300 hover:bg-emerald-50/30"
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
          {preview && !dragOver ? (
            <img
              src={preview}
              alt="Preview"
              className="max-h-28 rounded-xl border border-zinc-200 object-contain shadow-sm"
            />
          ) : (
            <div className={`flex h-14 w-14 items-center justify-center rounded-2xl transition-colors ${dragOver ? "bg-emerald-200/80 text-emerald-700" : "bg-zinc-200/60 text-zinc-500"}`}>
              {dragOver ? (
                <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                </svg>
              ) : (
                <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              )}
            </div>
          )}
          <p className={`mt-4 text-sm font-medium ${dragOver ? "text-emerald-700 font-semibold" : "text-zinc-600"}`}>
            {dragOver ? "Drop here" : file ? file.name : "Drop image or click to browse"}
          </p>
        </div>
        {error && <p className="mb-3 text-sm font-medium text-red-600">{error}</p>}
        <Button type="submit" disabled={!file} loading={loading} className="min-w-[140px]">
          {loading ? "Checking…" : "Check disease"}
        </Button>
      </form>

      {result && (
        <Card
          className={`animate-fade-in ${
            result.category === "healthy"
              ? "border-emerald-200 bg-gradient-to-br from-emerald-50 to-teal-50/50"
              : "border-amber-200 bg-gradient-to-br from-amber-50 to-orange-50/50"
          }`}
        >
          <div className="flex items-center gap-3">
            {result.category === "healthy" ? (
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-600">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
              </span>
            ) : (
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/20 text-amber-600">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
              </span>
            )}
            <div>
              <h2 className="font-semibold text-zinc-900">
                {result.category === "healthy" ? "Healthy" : result.label ?? "Disease detected"}
              </h2>
              <p className="mt-2 text-base font-semibold text-zinc-800">
                {result.category === "healthy"
                  ? "No medicine needed"
                  : result.suggestedMedicine ?? "—"}
              </p>
            </div>
          </div>
          {(storagePath || preview) && (
            <div className="mt-5">
              <img
                src={storagePath ?? preview ?? ""}
                alt="Uploaded"
                className="max-h-52 w-full rounded-xl border border-zinc-200 object-contain bg-white/50 shadow-sm"
              />
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
