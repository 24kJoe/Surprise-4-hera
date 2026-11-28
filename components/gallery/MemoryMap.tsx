"use client";

import { useState } from "react";
import { MapPin } from "lucide-react";
import { getCollectionBySlug } from "@/lib/gallery/queries";
import { memoryPlaces } from "@/lib/config/extras";
import MediaThumbnail from "./MediaThumbnail";
import type { MediaItem } from "./PolaroidCard";

export default function MemoryMap() {
  const [selected, setSelected] = useState<number | null>(null);
  const [photos, setPhotos] = useState<MediaItem[] | null>(null);
  const place = selected === null ? null : memoryPlaces[selected];
  const photo = place && photos?.find(item => place.captionMatch.test(item.caption ?? ""));

  async function selectPin(index: number) {
    setSelected(selected === index ? null : index);
    if (selected === index || photos !== null) return;
    try {
      const collection = await getCollectionBySlug("our-memories");
      if (collection) setPhotos(collection.media);
    } catch {
      // The pin's story remains available if the album cannot load.
    }
  }

  return (
    <article aria-labelledby="memory-map-heading" className="min-w-0 rounded-3xl border border-rose-200 bg-white p-5 shadow-sm sm:p-6">
      <h2 id="memory-map-heading" className="font-serif text-2xl text-[#4a2036]">Our memory map</h2>
      <p className="mb-4 mt-1 text-sm text-[#83465f]">Tap a pin to revisit a day together.</p>
      <div className="relative isolate h-36 sm:h-40 overflow-hidden rounded-2xl border border-rose-100 bg-[#fff3f6] text-[#74334f]">
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[repeating-linear-gradient(25deg,transparent_0_30px,#fff_31px_35px,transparent_36px_58px),repeating-linear-gradient(110deg,#fff0f4_0_44px,#f6dbe5_45px_47px,#fff0f4_48px_70px)]" />
        <span className="absolute bottom-2 right-2 rounded-md bg-white px-2 py-1 text-xs">Illustrated map</span>
        {memoryPlaces.map((entry, index) => (
          <button key={entry.name} type="button" aria-pressed={selected === index} aria-controls="memory-pin-detail"
            onClick={() => void selectPin(index)}
            style={{ left: entry.x + "%", top: entry.y + "%" }}
            className="absolute flex min-h-11 -translate-x-1/2 -translate-y-1/2 items-center gap-1 rounded-full border border-rose-200 bg-white px-3 text-sm font-semibold shadow-sm aria-pressed:bg-rose-100">
            <MapPin aria-hidden="true" className="size-5" />{entry.name}
          </button>
        ))}
      </div>
      <div id="memory-pin-detail" aria-live="polite">
        {place && (
          <article className="mt-4 flex flex-wrap items-center gap-4 rounded-2xl bg-rose-50 p-3">
            {photo && <MediaThumbnail src={photo.url} poster={photo.thumbnailUrl} video={photo.type === "VIDEO"} sizes="128px" alt={photo.caption || place.name} className="size-32 rounded-xl object-cover" />}
            <div className="min-w-0 flex-1">
              <h3 className="font-serif text-lg text-[#4a2036]">{place.name}</h3>
              <p className="text-sm text-[#83465f]">{place.story}</p>
            </div>
          </article>
        )}
      </div>
    </article>
  );
}
