"use client";

import { useState } from "react";
import Image from "next/image";
import { ImageOff, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/utils/admin";
import {
  formatMediaBytes,
  formatMediaDimensions,
  formatMediaFormat,
  mediaTitle,
} from "@/utils/media";

const MediaCard = ({ media, onOpen, onDelete }) => {
  const [failed, setFailed] = useState(false);
  const title = mediaTitle(media);
  const uploaderLabel = media.uploaderType === "admin" ? "Admin" : "Author";

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-paper-200 bg-white shadow-sm transition hover:border-brand-200 hover:shadow-md">
      <button
        type="button"
        onClick={() => onOpen(media._id)}
        aria-label={`View ${title}`}
        className="group relative block aspect-[4/3] w-full overflow-hidden bg-paper-100"
      >
        {failed ? (
          <span className="flex h-full w-full flex-col items-center justify-center gap-2 text-ink-300">
            <ImageOff className="size-6" />
            <span className="text-[11px] font-semibold">Preview unavailable</span>
          </span>
        ) : (
          <Image
            src={media.url}
            alt={media.alt || title}
            fill
            unoptimized
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            onError={() => setFailed(true)}
            className="object-cover transition duration-300 group-hover:scale-[1.02]"
          />
        )}

        <span className="absolute left-2 top-2 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-ink-700 shadow-sm">
          {formatMediaFormat(media.format)}
        </span>

        <span
          className={`absolute right-2 top-2 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide shadow-sm ${
            media.uploaderType === "admin"
              ? "bg-royal-50 text-royal-700"
              : "bg-brand-50 text-brand-800"
          }`}
        >
          {uploaderLabel}
        </span>
      </button>

      <div className="flex flex-1 flex-col gap-1 p-4">
        <p className="truncate text-sm font-semibold text-ink-700" title={title}>
          {title}
        </p>

        <p className="text-[11px] text-ink-300">
          {formatMediaDimensions(media.width, media.height)} ·{" "}
          {formatMediaBytes(media.bytes)}
        </p>

        <p className="text-[11px] text-ink-300">
          Uploaded {formatDate(media.createdAt)}
        </p>

        <div className="mt-3 flex items-center justify-between gap-2 border-t border-paper-100 pt-3">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onOpen(media._id)}
          >
            View
          </Button>

          <Button
            type="button"
            variant="destructive"
            size="sm"
            onClick={() => onDelete(media)}
          >
            <Trash2 className="size-3.5" />
            Delete
          </Button>
        </div>
      </div>
    </article>
  );
};

export default MediaCard;
