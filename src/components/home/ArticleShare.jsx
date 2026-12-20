"use client";

import { useState } from "react";
import { Bookmark, Share2 } from "lucide-react";
import toast from "react-hot-toast";

const iconButtonClass =
  "inline-flex size-9 items-center justify-center rounded-sm border border-border-hairline bg-light-surface text-light-on-surface-variant transition-colors hover:border-light-primary hover:bg-paper-warm hover:text-light-primary";

const ArticleShare = ({ title }) => {
  const [bookmarked, setBookmarked] = useState(false);

  const handleBookmark = () => {
    const next = !bookmarked;

    setBookmarked(next);
    toast.success(next ? "Article bookmarked for this visit" : "Bookmark removed");
  };

  const handleShare = async () => {
    const url = window.location.href;

    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        return;
      }

      await navigator.clipboard.writeText(url);
      toast.success("Article link copied");
    } catch (error) {
      if (error?.name === "AbortError") return;

      toast.error("Could not share this article.");
    }
  };

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        aria-label={bookmarked ? "Remove bookmark" : "Bookmark article"}
        aria-pressed={bookmarked}
        title={bookmarked ? "Remove bookmark (this visit only)" : "Bookmark article (this visit only)"}
        onClick={handleBookmark}
        className={`${iconButtonClass} ${
          bookmarked ? "text-light-primary" : ""
        }`}
      >
        <Bookmark
          className={`size-[18px] ${bookmarked ? "fill-current" : ""}`}
        />
      </button>

      <button
        type="button"
        aria-label="Share article"
        onClick={handleShare}
        className={iconButtonClass}
      >
        <Share2 className="size-[18px]" />
      </button>
    </div>
  );
};

export default ArticleShare;
