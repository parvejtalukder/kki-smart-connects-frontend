"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { formatPublicDate } from "@/utils/publicAuthor";

const COLLAPSE_LENGTH = 420;

const PublishedWork = ({ post }) => {
  const [expanded, setExpanded] = useState(false);

  const content = typeof post.content === "string" ? post.content : "";
  const isLong = content.length > COLLAPSE_LENGTH;
  const visibleContent =
    expanded || !isLong
      ? content
      : `${content.slice(0, COLLAPSE_LENGTH).trimEnd()}…`;

  return (
    <article className="rounded-2xl border border-paper-200 bg-white p-5 shadow-sm sm:p-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-ink sm:text-xl">{post.title}</h3>

          <p className="mt-1 text-xs text-ink-300">
            {post.category} · Published {formatPublicDate(post.publishedAt)} ·{" "}
            {post.wordCount ?? 0} words
          </p>

          {post.theme ? (
            <p className="mt-1 text-xs text-ink-300">Theme: {post.theme}</p>
          ) : null}
        </div>

        <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200">
          Published
        </span>
      </header>

      {visibleContent ? (
        <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-7 text-ink-700">
          {visibleContent}
        </p>
      ) : null}

      {isLong ? (
        <button
          type="button"
          onClick={() => setExpanded((value) => !value)}
          aria-expanded={expanded}
          className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-royal-700 transition hover:underline"
        >
          {expanded ? (
            <>
              Show less
              <ChevronUp className="size-3.5" />
            </>
          ) : (
            <>
              Read full text
              <ChevronDown className="size-3.5" />
            </>
          )}
        </button>
      ) : null}
    </article>
  );
};

export default PublishedWork;
