"use client";

import Image from "next/image";
import { useState } from "react";

// Shows the event photo in the admin list. If it fails to load, the large
// empty frame is replaced by a short note instead.
export default function AdminEventImage({ src, alt }: { src: string; alt: string }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <p className="mx-4 mb-3 rounded-xl border border-dashed border-white/15 px-4 py-3 text-sm text-white/50">
        Photo could not be loaded.
      </p>
    );
  }

  return (
    <div className="relative mx-4 mb-3 aspect-[16/9] overflow-hidden rounded-xl bg-black/30 sm:aspect-[21/9]">
      <Image
        src={src}
        alt={alt}
        fill
        unoptimized
        onError={() => setFailed(true)}
        className="object-cover"
        sizes="(max-width: 767px) 100vw, 1024px"
      />
    </div>
  );
}
