"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import StudioDialog from "@/components/studio/StudioDialog";
import StudioPanelState from "@/components/studio/StudioPanelState";
import StudioStatusBadge from "@/components/studio/StudioStatusBadge";
import { Button } from "@/components/ui/button";
import useStudioResource from "@/hooks/useStudioResource";
import {
  formatStudioDate,
  formatStudioDateTime,
  previewText,
  studioStatusLabel,
} from "@/utils/studio";

const FILTERS = [
  {
    id: "all",
    label: "All",
    matches: () => true,
  },
  {
    id: "review",
    label: "In Review",
    matches: (post) =>
      post.status === "pending" ||
      ["submitted", "under_review"].includes(post.application?.status),
  },
  {
    id: "draft",
    label: "Drafts",
    matches: (post) => post.status === "draft",
  },
  {
    id: "published",
    label: "Published",
    matches: (post) => post.status === "published",
  },
];

const filterButtonClass = (active) =>
  `rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
    active
      ? "bg-brand-100 text-brand-900"
      : "text-ink-500 hover:bg-paper-50"
  }`;

const postStatusKey = (post) => {
  if (post.status === "published") return "published";
  if (post.status === "pending") return "pending";

  const applicationStatus = post.application?.status;

  if (applicationStatus) return applicationStatus;

  return post.status || "draft";
};

const PostDetail = ({ detail, applicationDetail, onRetry }) => {
  if (detail.loading || applicationDetail.loading) {
    return <StudioPanelState tone="loading" title="Loading your manuscript" />;
  }

  if (detail.error) {
    return (
      <StudioPanelState
        title="Could not load this manuscript"
        message={detail.error}
        action={
          <Button type="button" variant="outline" size="sm" onClick={onRetry}>
            Try again
          </Button>
        }
      />
    );
  }

  if (!detail.data?.post) {
    return null;
  }

  const { post } = detail.data;
  const application = applicationDetail.data?.application ?? null;
  const statusKey = postStatusKey({
    ...post,
    application: application
      ? { ...post.application, ...application }
      : post.application,
  });

  return (
    <div className="flex flex-col gap-5">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-600">
        Submission #{String(post._id)}
      </p>

      <div className="flex flex-wrap items-center gap-3">
        <StudioStatusBadge status={statusKey} />

        <span className="text-xs text-ink-500">
          {post.category} · {post.wordCount ?? 0} words
        </span>

        {post.theme ? (
          <span className="text-xs text-ink-500">Theme: {post.theme}</span>
        ) : null}
      </div>

      <dl className="grid gap-3 text-xs sm:grid-cols-3">
        <div>
          <dt className="text-ink-300">Created</dt>
          <dd className="mt-1 font-semibold tabular-nums text-ink-700">
            {formatStudioDateTime(post.createdAt)}
          </dd>
        </div>

        <div>
          <dt className="text-ink-300">Last update</dt>
          <dd className="mt-1 font-semibold tabular-nums text-ink-700">
            {formatStudioDateTime(post.updatedAt)}
          </dd>
        </div>

        <div>
          <dt className="text-ink-300">Published</dt>
          <dd className="mt-1 font-semibold tabular-nums text-ink-700">
            {post.publishedAt
              ? formatStudioDateTime(post.publishedAt)
              : "Not published"}
          </dd>
        </div>
      </dl>

      {application?.reviewNote ? (
        <div className="rounded-xl border border-paper-200 bg-paper-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-300">
            Editorial Note
            {application.reviewedAt
              ? ` · ${formatStudioDate(application.reviewedAt)}`
              : ""}
          </p>

          <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-ink-700">
            {application.reviewNote}
          </p>
        </div>
      ) : null}

      {post.application ? (
        <p className="text-xs leading-5 text-ink-500">
          From your {post.application.type} application submitted{" "}
          {formatStudioDate(post.application.submittedAt)} · application status:{" "}
          {studioStatusLabel(post.application.status)}
        </p>
      ) : null}

      <div
        className={`whitespace-pre-wrap break-words rounded-xl border border-paper-200 bg-paper-50 p-5 text-sm leading-7 text-ink-700 ${
          post.category === "Poem" ? "italic" : ""
        }`}
      >
        {post.content || "No content available."}
      </div>
    </div>
  );
};

const StudioPostTable = ({
  posts = [],
  heading = "",
  limit = 0,
  showFilters = true,
  emptyTitle = "No works yet",
  emptyMessage = "Your submitted writing will appear here.",
}) => {
  const [filter, setFilter] = useState("all");
  const [selectedId, setSelectedId] = useState("");

  const filterCounts = useMemo(
    () =>
      FILTERS.reduce((counts, option) => {
        counts[option.id] = posts.filter(option.matches).length;
        return counts;
      }, {}),
    [posts]
  );

  const activeFilter = FILTERS.find((option) => option.id === filter) ?? FILTERS[0];
  const filteredPosts = posts.filter(activeFilter.matches);
  const visiblePosts = limit > 0 ? filteredPosts.slice(0, limit) : filteredPosts;

  const selectedPost = selectedId
    ? posts.find((post) => String(post._id) === String(selectedId))
    : null;

  const detail = useStudioResource(selectedId ? `/author/posts/${selectedId}` : null);
  const applicationId = selectedPost?.application?._id || null;
  const applicationDetail = useStudioResource(
    applicationId ? `/author/applications/${applicationId}` : null
  );

  const closeDetail = () => setSelectedId("");

  return (
    <div className="space-y-4">
      {heading || showFilters ? (
        <div
          className={`flex flex-wrap items-center gap-3 ${
            heading ? "justify-between" : "justify-end"
          }`}
        >
          {heading ? (
            <h2 className="text-lg font-bold text-ink">{heading}</h2>
          ) : null}

          {showFilters ? (
            <div
              role="group"
              aria-label="Filter works by status"
              className="flex gap-1 rounded-xl border border-paper-200 bg-white p-1"
            >
              {FILTERS.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setFilter(option.id)}
                  aria-pressed={filter === option.id}
                  className={filterButtonClass(filter === option.id)}
                >
                  {option.label} ({filterCounts[option.id] ?? 0})
                </button>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}

      {visiblePosts.length ? (
        <div className="overflow-x-auto rounded-2xl border border-paper-200 bg-white shadow-sm">
          <table className="w-full min-w-[680px] border-collapse text-left">
            <thead>
              <tr className="border-b border-paper-100 bg-paper-50">
                <th
                  scope="col"
                  className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-ink-500"
                >
                  Manuscript Title
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-ink-500"
                >
                  Category
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-ink-500"
                >
                  Submitted
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-ink-500"
                >
                  Status
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-ink-500"
                >
                  Action
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-paper-100">
              {visiblePosts.map((post) => (
                <tr key={post._id} className="hover:bg-paper-50/70">
                  <td className="max-w-xs px-4 py-3.5">
                    <p className="truncate font-semibold text-ink-700">
                      {post.title}
                    </p>

                    <p className="mt-0.5 line-clamp-1 text-xs text-ink-300">
                      {previewText(post.content, 90)}
                    </p>
                  </td>

                  <td className="px-4 py-3.5 text-sm text-ink-500">
                    {post.category}
                  </td>

                  <td className="whitespace-nowrap px-4 py-3.5 text-xs text-ink-500 tabular-nums">
                    {formatStudioDate(
                      post.application?.submittedAt ||
                        post.publishedAt ||
                        post.createdAt
                    )}
                  </td>

                  <td className="px-4 py-3.5">
                    <StudioStatusBadge status={postStatusKey(post)} />
                  </td>

                  <td className="px-4 py-3.5 text-right">
                    <div className="inline-flex items-center gap-2">
                      {post.status !== "published" ? (
                        <Button asChild variant="outline" size="sm">
                          <Link href={`/m/studio/new?postId=${post._id}`}>
                            Edit
                          </Link>
                        </Button>
                      ) : null}

                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedId(post._id)}
                      >
                        Inspect
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <StudioPanelState
          title={filter === "all" ? emptyTitle : "Nothing in this filter"}
          message={
            filter === "all"
              ? emptyMessage
              : "Try another status filter to see your other works."
          }
          action={
            filter !== "all" ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setFilter("all")}
              >
                Show all works
              </Button>
            ) : null
          }
        />
      )}

      <StudioDialog
        open={Boolean(selectedId)}
        onClose={closeDetail}
        title={detail.data?.post?.title || selectedPost?.title || "Manuscript"}
        description={
          selectedPost
            ? `${selectedPost.category} · ${studioStatusLabel(
                postStatusKey(selectedPost)
              )}`
            : "Read-only manuscript details"
        }
        size="lg"
        footer={
          <Button type="button" variant="outline" onClick={closeDetail}>
            Close
          </Button>
        }
      >
        <PostDetail
          detail={detail}
          applicationDetail={applicationDetail}
          onRetry={detail.reload}
        />
      </StudioDialog>
    </div>
  );
};

export default StudioPostTable;
