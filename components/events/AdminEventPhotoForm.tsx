"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { normalizeEventImage } from "@/lib/events/client-image";
import { getBrowserSupabaseClient } from "@/lib/supabase-browser";

const inputClass =
  "mt-1 w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-orange-400";
const buttonClass =
  "min-h-10 rounded-lg border border-white/15 px-3 py-2 text-sm font-semibold hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-orange-400 disabled:opacity-50";

type PhotoResponse = {
  error?: string;
  upload?: { path: string; token: string };
  ok?: boolean;
};

async function postPhoto(body: object) {
  const response = await fetch("/links/manage/events/photo", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = (await response.json().catch(() => ({}))) as PhotoResponse;
  if (!response.ok) throw new Error(data.error || "The photo could not be saved.");
  return data;
}

export default function AdminEventPhotoForm({
  eventId,
  csrf,
  hasImage,
  imageAlt,
  eventName,
}: {
  eventId: string;
  csrf: string;
  hasImage: boolean;
  imageAlt: string;
  eventName: string;
}) {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [alt, setAlt] = useState(imageAlt);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const previewRef = useRef("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => () => {
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
  }, []);

  function selectFile(next: File | null) {
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    previewRef.current = next ? URL.createObjectURL(next) : "";
    setFile(next);
    setPreview(previewRef.current);
    setMessage("");
  }

  function clearSelection() {
    selectFile(null);
    if (inputRef.current) inputRef.current.value = "";
  }

  async function savePhoto() {
    if (!file || pending) return;
    setPending(true);
    setMessage("");
    try {
      const processed = await normalizeEventImage(file);
      const prepared = await postPhoto({
        step: "prepare",
        csrf,
        id: eventId,
        imageType: processed.type,
        imageSize: processed.size,
      });
      if (!prepared.upload) throw new Error("The image upload could not be prepared.");
      const { error } = await getBrowserSupabaseClient()
        .storage
        .from("event-images")
        .uploadToSignedUrl(prepared.upload.path, prepared.upload.token, processed, {
          contentType: "image/webp",
          upsert: false,
        });
      if (error) throw new Error("The image upload failed. Please try again.");
      await postPhoto({
        step: "commit",
        csrf,
        id: eventId,
        path: prepared.upload.path,
        imageAlt: alt,
      });
      clearSelection();
      setMessage("Photo updated.");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "The photo could not be saved.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="mx-4 mb-3 grid gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-4 sm:mx-4">
      <label className="text-sm">
        {hasImage ? "Change photo" : "Add photo"}{" "}
        <span className="text-white/50">(JPEG, PNG, or WebP)</span>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className={`${inputClass} file:mr-3 file:rounded-lg file:border-0 file:bg-white file:px-3 file:py-1.5 file:font-semibold file:text-black`}
          onChange={(changeEvent) => selectFile(changeEvent.target.files?.[0] ?? null)}
        />
      </label>
      {file ? (
        <div className="grid gap-3 sm:grid-cols-[12rem_1fr] sm:items-end">
          {preview ? (
            <Image
              src={preview}
              alt="New photo preview"
              width={384}
              height={240}
              unoptimized
              className="aspect-[8/5] w-full rounded-lg border border-white/10 object-cover"
            />
          ) : null}
          <label className="text-sm">
            Image description
            <input
              value={alt}
              onChange={(changeEvent) => setAlt(changeEvent.target.value)}
              maxLength={300}
              placeholder={eventName}
              className={inputClass}
            />
          </label>
        </div>
      ) : null}
      {file ? (
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={savePhoto}
            disabled={pending}
            className={`${buttonClass} bg-orange-400 text-slate-950 hover:bg-orange-300`}
          >
            {pending ? "Saving…" : hasImage ? "Save new photo" : "Save photo"}
          </button>
          <button type="button" onClick={clearSelection} disabled={pending} className={buttonClass}>
            Cancel
          </button>
        </div>
      ) : null}
      {message ? (
        <p role="status" className="text-sm text-white/75">
          {message}
        </p>
      ) : null}
    </div>
  );
}
