"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { MediaItem } from "./PolaroidCard";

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
      className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none bg-black/90 text-white backdrop:bg-transparent open:flex flex-col items-center justify-center gap-2 p-4">
      <button type="button" onClick={onClose} aria-label="Close album viewer" className="absolute right-3 top-2 grid size-11 place-items-center rounded-full bg-black/60"><X /></button>
      <figure className="max-w-full text-center" onTouchStart={event => {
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
        {item.type === "VIDEO" || /\.(mp4|webm|mov)(?:[?#]|$)/i.test(item.url)
          ? <video key={item.id} src={item.url} poster={item.thumbnailUrl ?? undefined} controls playsInline autoPlay className="mx-auto max-h-[66dvh] max-w-full" />
          : <img src={item.url} alt={item.altText || item.caption || "Album photo"} className="mx-auto max-h-[66dvh] max-w-full object-contain" />}
        {item.caption && <figcaption className="mt-2 max-h-[12dvh] overflow-auto">{item.caption}</figcaption>}
      </figure>
      <div className="flex items-center gap-4">
        <button type="button" aria-label="Previous photo" disabled={index === 0} onClick={() => move(-1)} className="grid size-11 place-items-center disabled:opacity-30"><ChevronLeft /></button>
        <span aria-live="polite">{index + 1} of {items.length}</span>
        <button type="button" aria-label="Next photo" disabled={index === items.length - 1} onClick={() => move(1)} className="grid size-11 place-items-center disabled:opacity-30"><ChevronRight /></button>
      </div>
    </dialog>
  );
}
