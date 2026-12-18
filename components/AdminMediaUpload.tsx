"use client";

import Image from "next/image";
import { ImagePlus, LoaderCircle, Trash2, Upload } from "lucide-react";
import { useId, useRef, useState } from "react";

type AdminMediaUploadProps = {
  label: string;
  hint: string;
  value: string;
  onChange: (url: string) => void;
  previewFit?: "cover" | "contain";
};

export function AdminMediaUpload({ label, hint, value, onChange, previewFit = "contain" }: AdminMediaUploadProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function upload(file?: File) {
    if (!file) return;
    setError("");
    if (!(["image/png", "image/jpeg", "image/webp"] as string[]).includes(file.type)) {
      setError("Choose a PNG, JPEG, or WebP image.");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setError("This image is over the 8 MB limit.");
      return;
    }

    setUploading(true);
    try {
      const form = new FormData();
      form.set("file", file);
      const response = await fetch("/api/admin/upload", { method: "POST", body: form });
      const result = await response.json() as { ok?: boolean; url?: string; error?: string };
      if (!response.ok || !result.ok || !result.url) throw new Error(result.error || "Upload failed. Try again.");
      onChange(result.url);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Upload failed. Try again.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="admin-media-field">
      <div className="admin-media-copy">
        <strong>{label}</strong>
        <span>{hint}</span>
      </div>
      <div className={`admin-media-preview is-${previewFit}`}>
        {value ? (
          <Image src={value} alt={`${label} preview`} fill sizes="240px" unoptimized />
        ) : (
          <span><ImagePlus aria-hidden="true" />No image uploaded</span>
        )}
      </div>
      <div className="admin-media-actions">
        <input
          id={inputId}
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={(event) => void upload(event.target.files?.[0])}
          disabled={uploading}
        />
        <button type="button" onClick={() => inputRef.current?.click()} disabled={uploading}>
          {uploading ? <LoaderCircle className="is-spinning" aria-hidden="true" /> : <Upload aria-hidden="true" />}
          {uploading ? "Uploading…" : value ? "Replace image" : "Upload image"}
        </button>
        {value && <button className="is-remove" type="button" onClick={() => onChange("")} disabled={uploading}><Trash2 aria-hidden="true" />Remove</button>}
      </div>
      {error && <p className="admin-media-error" role="alert">{error}</p>}
    </div>
  );
}
