"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Heart, X } from "lucide-react";
import { cloudinaryThumbnail } from "./MediaThumbnail";
import type { MediaItem } from "./PolaroidCard";

const photoSizes = "(max-width: 640px) calc(100vw - 3.5rem), min(75vw, 900px)";
const photoWidths = [480, 768, 1080, 1440, 1920];

function isVideo(item: MediaItem) {
  return item.type === "VIDEO" || /\.(mp4|webm|mov)(?:[?#]|$)/i.test(item.url);
}

function viewerPhoto(url: string) {
  const src = cloudinaryThumbnail(url, false, 768);
  return {
    src: src || url,
    srcSet: src ? photoWidths.map(width => `${cloudinaryThumbnail(url, false, width)} ${width}w`).join(", ") : undefined,
  };
}

function ViewerPhoto({ item, previous, next }: {
  item: MediaItem; previous?: MediaItem; next?: MediaItem;
}) {
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");
  const [useOriginal, setUseOriginal] = useState(false);
  const optimized = viewerPhoto(item.url);
  const source = useOriginal ? { src: item.url, srcSet: undefined } : optimized;

  useEffect(() => {
    if (state !== "ready") return;
    for (const neighbor of [previous, next]) {
      if (!neighbor?.url || isVideo(neighbor)) continue;
      const image = new Image();
      const candidate = viewerPhoto(neighbor.url);
      image.fetchPriority = "low";
      image.sizes = photoSizes;
      if (candidate.srcSet) image.srcset = candidate.srcSet;
      image.src = candidate.src;
    }
  }, [state, previous, next]);

  if (state === "failed" || !item.url) {
    return (
      <div role="status" className="grid min-h-44 w-64 max-w-full place-content-center gap-2 rounded-xl bg-rose-50 px-4 text-sm text-[#83465f]">
        <p>This photo couldn’t load.</p>
        {item.url && (
          <button type="button" onClick={() => { setUseOriginal(false); setState("loading"); }}
            className="min-h-11 rounded-full border border-rose-200 bg-white px-3 font-medium hover:bg-rose-100">
            Try again
          </button>
        )}
      </div>
    );
  }

  return (
    <div className={state === "loading" ? "grid min-h-44 w-64 max-w-full place-items-center rounded-xl bg-rose-50" : "min-h-0"}>
      {state === "loading" && <span role="status" className="text-sm text-[#83465f]">Loading photo…</span>}
      {/* The existing Cloudinary loader handles responsive delivery without another optimization request. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={source.src} srcSet={source.srcSet} sizes={source.srcSet ? photoSizes : undefined}
        alt={item.altText || item.caption || "Album photo"} decoding="async" fetchPriority="high"
        onLoad={() => setState("ready")}
        onError={() => {
          if (!useOriginal && optimized.srcSet) setUseOriginal(true);
          else setState("failed");
        }}
        className={state === "loading" ? "absolute h-px w-px opacity-0" : "mx-auto max-h-[60dvh] max-w-full rounded-xl object-contain sm:max-w-[min(75vw,900px)]"} />
    </div>
  );
}

const albumArrow = "grid size-11 place-items-center rounded-full border border-rose-200 bg-white text-[#a83c66] transition-colors enabled:hover:bg-rose-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a83c66] disabled:opacity-40";

export default function AlbumViewer({ items, start, onClose }: {
  items: MediaItem[]; start: number; onClose: () => void;
}) {
  const [index, setIndex] = useState(start);
  const dialog = useRef<HTMLDialogElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const item = items[index];
  const move = (direction: number) => setIndex(current => Math.min(items.length - 1, Math.max(0, current + direction)));
  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { element.close(); document.body.style.overflow = overflow; };
  }, []);
  return (
    <dialog ref={dialog} aria-label="Album viewer" onCancel={onClose}
      onKeyDown={event => {
        if (event.target instanceof HTMLVideoElement) return;
        if (event.key === "ArrowLeft") move(-1);
        if (event.key === "ArrowRight") move(1);
      }}
      onClick={event => { if (event.target === event.currentTarget) onClose(); }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none bg-black/90 text-white backdrop:bg-transparent open:flex flex-col items-center justify-center gap-2 px-4 pb-3 pt-14">
      <button type="button" onClick={onClose} aria-label="Close album viewer" className="absolute right-3 top-2 grid size-11 place-items-center rounded-full bg-black/60"><X /></button>
      <figure className="relative flex min-h-0 max-w-full flex-col rounded-3xl border border-[var(--line)] bg-gradient-to-b from-[var(--bg)] to-[var(--paper)] px-3 pb-3 pt-4 text-center text-[var(--ink)] shadow-2xl sm:px-4 sm:pb-4" onTouchStart={event => {
        const point = event.touches[0];
        touch.current = event.touches.length === 1 ? { x: point.clientX, y: point.clientY } : null;
      }} onTouchCancel={() => { touch.current = null; }} onTouchEnd={event => {
        const origin = touch.current;
        touch.current = null;
        if (!origin || event.touches.length || event.target instanceof HTMLVideoElement) return;
        const dx = event.changedTouches[0].clientX - origin.x;
        const dy = event.changedTouches[0].clientY - origin.y;
        if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) move(dx < 0 ? 1 : -1);
      }}>
        <span aria-hidden="true" className="absolute -top-3.5 left-1/2 grid size-7 -translate-x-1/2 place-items-center rounded-full border border-[var(--line)] bg-[var(--paper)] text-[var(--rose)]"><Heart className="size-4 fill-current" /></span>
        {isVideo(item)
          ? <video key={item.id} src={item.url} poster={item.thumbnailUrl ?? undefined} controls playsInline autoPlay className="mx-auto min-h-0 max-h-[60dvh] max-w-full rounded-xl" />
          : <ViewerPhoto key={item.id} item={item} previous={items[index - 1]} next={items[index + 1]} />}
        <figcaption className="mt-2 max-h-[12dvh] shrink-0 overflow-auto break-words px-2 font-serif text-base italic">{item.caption || "A special moment"}</figcaption>
      </figure>
      <div role="group" aria-label="Album navigation"
        className="mt-1 grid shrink-0 grid-cols-[auto_minmax(4.5rem,auto)_auto] items-center gap-1 rounded-full border border-rose-200 bg-[#fff7fa] p-1 text-[#74334f] shadow-[0_8px_24px_rgba(0,0,0,0.2)]">
        <button type="button" aria-label="Previous photo" disabled={index === 0} onClick={() => move(-1)}
          className={albumArrow}><ChevronLeft aria-hidden="true" className="size-5" /></button>
        <span aria-live="polite" aria-atomic="true" className="whitespace-nowrap px-2 text-center text-sm font-semibold tabular-nums">
          {index + 1} <span className="font-normal text-[#835469]">of</span> {items.length}
        </span>
        <button type="button" aria-label="Next photo" disabled={index === items.length - 1} onClick={() => move(1)}
          className={albumArrow}><ChevronRight aria-hidden="true" className="size-5" /></button>
      </div>
    </dialog>
  );
}
