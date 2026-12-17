"use client";

import { useState } from "react";
import StudioDialog from "@/components/studio/StudioDialog";
import StudioPanelState from "@/components/studio/StudioPanelState";
import StudioStatusBadge from "@/components/studio/StudioStatusBadge";
import { Button } from "@/components/ui/button";
import useStudio from "@/hooks/useStudio";
import useStudioResource from "@/hooks/useStudioResource";
import {
  formatStudioDate,
  formatStudioDateTime,
  previewText,
  studioStatusLabel,
} from "@/utils/studio";

const FILTERS = [
  { id: "all", label: "All" },
  { id: "draft", label: "Drafts" },
  { id: "published", label: "Published" },
];

const PostDetail = ({ data, loading, error, onRetry }) => {
  if (loading) {
    return <StudioPanelState tone="loading" title="Loading your work" />;
  }

  if (error) {
    return (
      <StudioPanelState
        title="Could not load this work"
        message={error}
        action={
          <Button type="button" variant="outline" size="sm" onClick={onRetry}>
            Try again
          </Button>
        }
      />
    );
  }

  if (!data?.post) {
    return null;
  }

  const { post, application } = data;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <StudioStatusBadge status={post.status} />

        <span className="text-xs text-ink-300">
          {post.category} · {post.wordCount ?? 0} words
        </span>

        {post.theme ? (
          <span className="text-xs text-ink-300">Theme: {post.theme}</span>
        ) : null}
      </div>

      <dl className="grid gap-2 text-xs sm:grid-cols-3">
        <div>
          <dt className="text-ink-300">Created</dt>
          <dd className="font-semibold text-ink-700">
            {formatStudioDateTime(post.createdAt)}
          </dd>
        </div>

        <div>
          <dt className="text-ink-300">Last update</dt>
          <dd className="font-semibold text-ink-700">
            {formatStudioDateTime(post.updatedAt)}
          </dd>
        </div>

        <div>
          <dt className="text-ink-300">Published</dt>
          <dd className="font-semibold text-ink-700">
            {post.publishedAt ? formatStudioDateTime(post.publishedAt) : "Not published"}
          </dd>
        </div>
      </dl>

      <p className="max-h-[55vh] overflow-y-auto whitespace-pre-wrap break-words rounded-xl bg-paper-50 p-4 text-sm leading-7 text-ink-700">
        {post.content}
      </p>

      {application ? (
        <p className="rounded-xl border border-paper-200 p-3 text-xs leading-5 text-ink-500">
          From your {application.type} application submitted{" "}
          {formatStudioDate(application.submittedAt)} · application status:{" "}
          {studioStatusLabel(application.status)}
        </p>
      ) : null}
    </div>
  );
};

const StudioPosts = () => {
  const { posts } = useStudio();
  const [filter, setFilter] = useState("all");
  const [selectedId, setSelectedId] = useState("");

  const detail = useStudioResource(selectedId ? `/author/posts/${selectedId}` : null);

  const filterCounts = {
    all: posts.length,
    draft: posts.filter((post) => post.status === "draft").length,
    published: posts.filter((post) => post.status === "published").length,
  };

  const visiblePosts =
    filter === "all" ? posts : posts.filter((post) => post.status === filter);

  const closeDetail = () => setSelectedId("");

  return (
    <div className="space-y-4">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-ink">My posts</h2>
          <p className="mt-1 text-sm text-ink-500">
            Read-only workspace. Editing and publishing are handled by the editorial
            team in this phase.
          </p>
        </div>

        <div
          className="flex gap-1 rounded-xl border border-paper-200 bg-white p-1"
          role="group"
          aria-label="Filter works by status"
        >
          {FILTERS.map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => setFilter(option.id)}
              aria-pressed={filter === option.id}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                filter === option.id
                  ? "bg-brand-100 text-brand-900"
                  : "text-ink-500 hover:bg-paper-50"
              }`}
            >
              {option.label} ({filterCounts[option.id]})
            </button>
          ))}
        </div>
      </header>

      {posts.length === 0 ? (
        <StudioPanelState
          title="No works yet"
          message="Your submitted writing will appear here."
        />
      ) : visiblePosts.length === 0 ? (
        <StudioPanelState
          title="Nothing in this filter"
          message="Try another status filter to see your other works."
          action={
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setFilter("all")}
            >
              Show all works
            </Button>
          }
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {visiblePosts.map((post) => (
            <article
              key={post._id}
              className="flex flex-col rounded-2xl border border-paper-200 bg-white p-4 shadow-sm"
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-sm font-bold text-ink">{post.title}</h3>
                <StudioStatusBadge status={post.status} />
              </div>

              <p className="mt-1 text-xs text-ink-300">
                {post.category} · {post.wordCount ?? 0} words
              </p>

              <p className="mt-2 line-clamp-3 flex-1 text-xs leading-5 text-ink-500">
                {previewText(post.content, 140)}
              </p>

              <div className="mt-3 flex items-center justify-between gap-2">
                <span className="text-[11px] text-ink-300">
                  {post.publishedAt
                    ? `Published ${formatStudioDate(post.publishedAt)}`
                    : `Created ${formatStudioDate(post.createdAt)}`}
                </span>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedId(post._id)}
                >
                  Read
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}

      <StudioDialog
        open={Boolean(selectedId)}
        onClose={closeDetail}
        title={detail.data?.post?.title || "Your work"}
        description={
          detail.data?.post
            ? `${detail.data.post.category} · ${studioStatusLabel(
                detail.data.post.status
              )}`
            : "Loading your work"
        }
        size="xl"
        footer={
          <Button type="button" variant="outline" onClick={closeDetail}>
            Close
          </Button>
        }
      >
        <PostDetail
          data={detail.data}
          loading={detail.loading}
          error={detail.error}
          onRetry={detail.reload}
        />
      </StudioDialog>
    </div>
  );
};

export default StudioPosts;

