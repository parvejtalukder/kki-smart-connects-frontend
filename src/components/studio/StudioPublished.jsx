"use client";

import Link from "next/link";
import { ExternalLink } from "lucide-react";
import StudioPanelState from "@/components/studio/StudioPanelState";
import StudioStatusBadge from "@/components/studio/StudioStatusBadge";
import useStudio from "@/hooks/useStudio";
import {
  formatStudioDate,
  previewText,
  publicAuthorPath,
} from "@/utils/studio";

const StudioPublished = () => {
  const { author, posts } = useStudio();

  const published = posts.filter((post) => post.status === "published");
  const profilePath = publicAuthorPath(author?.slug);

  return (
    <div className="space-y-4">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-ink">Published works</h2>
          <p className="mt-1 text-sm text-ink-500">
            Only works published by the editorial team appear here and on your public
            author profile.
          </p>
        </div>

        {profilePath ? (
          <Link
            href={profilePath}
            className="inline-flex items-center gap-1.5 rounded-xl border border-paper-200 bg-white px-3 py-2 text-xs font-semibold text-ink-700 transition hover:border-brand-200 hover:bg-brand-50"
          >
            View public profile
            <ExternalLink className="size-3.5" />
          </Link>
        ) : null}
      </header>

      {published.length === 0 ? (
        <StudioPanelState
          title="No published works yet"
          message="Works appear here after the editorial team publishes them. Drafts stay private in My posts."
        />
      ) : (
        <div className="space-y-3">
          {published.map((post) => (
            <article
              key={post._id}
              className="rounded-2xl border border-paper-200 bg-white p-4 shadow-sm sm:p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-ink">{post.title}</h3>
                  <p className="mt-1 text-xs text-ink-300">
                    {post.category} · Published {formatStudioDate(post.publishedAt)} ·{" "}
                    {post.wordCount ?? 0} words
                  </p>
                </div>

                <StudioStatusBadge status={post.status} />
              </div>

              <p className="mt-3 line-clamp-3 text-sm leading-6 text-ink-500">
                {previewText(post.content, 220)}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

export default StudioPublished;
