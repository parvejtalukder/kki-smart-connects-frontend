"use client";

import { Share2 } from "lucide-react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";

const ArticleShare = ({ title }) => {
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
    <Button type="button" variant="outline" size="sm" onClick={handleShare}>
      <Share2 className="size-3.5" />
      Share
    </Button>
  );
};

export default ArticleShare;
