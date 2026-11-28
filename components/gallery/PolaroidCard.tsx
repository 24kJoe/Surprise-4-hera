"use client";

import AlbumViewer from "./AlbumViewer";
import MediaThumbnail from "./MediaThumbnail";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Play, Heart } from "lucide-react";

export type MediaType = "IMAGE" | "VIDEO";

export interface MediaItem {
  id: string;
  type?: MediaType;
  url: string;
  thumbnailUrl?: string | null;
  caption?: string | null;
  altText?: string | null;
}

interface PolaroidCardProps {
  photo: MediaItem;
  tilt: number;
  album?: MediaItem[];
  onClick?: () => void;
  index?: number;
  href?: string;
  memoryStyle?: boolean;
}

export default function PolaroidCard({
  photo,
  tilt,
  album,
  onClick,
  index = 0,
  href,
  memoryStyle = false,
}: PolaroidCardProps) {
  const [isOpen, setIsOpen] = useState(false);
  const isVideo = photo.type === "VIDEO";

  const handleCardClick = () => {
    if (onClick) onClick();
    if (!href) {
      setIsOpen(true);
    }
  };

  const content = (
    <>
      {memoryStyle && <span aria-hidden="true" className="absolute -top-4 left-1/2 z-10 -translate-x-1/2 flex h-8 w-8 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--paper)]"><Heart className="h-[18px] w-[18px] fill-current text-[var(--rose)]" strokeWidth={1.4} /></span>}
      {/* Media frame with smooth rounded-2xl corners */}
      <div className="aspect-[4/5] w-full rounded-2xl overflow-hidden bg-gradient-to-br from-[var(--rose-dim)] to-[var(--gold-soft)] flex items-center justify-center relative group shadow-inner">
        {photo.url ? (
          isVideo ? (
            /* عرض معاينة الفيديو داخل البطاقة */
            <div className="w-full h-full relative">
              <MediaThumbnail
                src={photo.url}
                poster={photo.thumbnailUrl}
                video
                sizes="(min-width: 768px) 360px, 85vw"
                alt=""
                className="w-full h-full object-cover rounded-2xl"
              />
              <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-80 group-hover:opacity-100 transition-opacity rounded-2xl">
                <div className="w-9 h-9 rounded-full bg-black/60 text-white flex items-center justify-center backdrop-blur-md shadow-md">
                  <Play className="w-4 h-4 fill-white translate-x-0.5" />
                </div>
              </div>
            </div>
          ) : (
            /* عرض الصورة */
            <MediaThumbnail
              src={photo.url}
                sizes="(min-width: 768px) 360px, 85vw"
              alt={photo.caption || photo.altText || "Gallery photo"}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 rounded-2xl"
            />
          )
        ) : (
          <span className="text-xs text-white/70">No Media</span>
        )}
      </div>

      <div className={memoryStyle ? "font-serif italic text-base sm:text-lg text-center mt-3 text-[var(--cream)] line-clamp-2 px-2" : "font-serif italic text-sm text-center mt-3.5 text-rose-950/80 line-clamp-2 px-1"}>
        {photo.caption || "A special moment"}
      </div>
    </>
  );

  // Soft rounded-3xl container styling
  const cardClasses = memoryStyle ? "relative bg-gradient-to-b from-[var(--bg)] to-[var(--paper)] p-3 pb-4 rounded-3xl text-[var(--ink)] shadow-[0_8px_24px_-12px_rgba(224,85,134,0.2)] border border-[var(--line)] flex flex-col justify-between w-full cursor-pointer" :
    "bg-[#fffdfa] p-3.5 pb-6 rounded-3xl text-[var(--ink)] shadow-md hover:shadow-xl border border-rose-200/80 hover:border-rose-300 transition-all duration-300 flex flex-col justify-between block w-full";

  return (
    <>
      {href ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: index * 0.05 }}
          whileHover={{ scale: 1.03, rotate: 0, zIndex: 20 }}
          style={{ rotate: `${tilt}deg` }}
        >
          <Link href={href} className={cardClasses}>
            {content}
          </Link>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: index * 0.05 }}
          whileHover={{ scale: 1.03, rotate: 0, zIndex: 20 }}
          onClick={handleCardClick}
          style={{ rotate: `${tilt}deg` }}
          className={cardClasses}
        >
          {content}
        </motion.div>
      )}

      {isOpen && <AlbumViewer items={album ?? [photo]} start={album ? index : 0} onClose={() => setIsOpen(false)} />}
    </>
  );
}
