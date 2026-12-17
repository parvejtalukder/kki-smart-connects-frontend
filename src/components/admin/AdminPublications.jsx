"use client";

import { useEffect, useMemo, useState } from "react";
import { BookOpen, RotateCcw, Search } from "lucide-react";
import toast from "react-hot-toast";
import AdminConfirmDialog from "@/components/admin/AdminConfirmDialog";
import AdminDialog from "@/components/admin/AdminDialog";
import AdminListState from "@/components/admin/AdminListState";
import AdminPagination from "@/components/admin/AdminPagination";
import AdminStatusBadge from "@/components/admin/AdminStatusBadge";
import { Button } from "@/components/ui/button";
import useAdminResource from "@/hooks/useAdminResource";
import apiFetch from "@/utils/apiFetch";
import {
  ADMIN_PAGE_SIZE,
  CATEGORY_OPTIONS,
  POST_STATUS_OPTIONS,
  adminFieldClass,
  adminPanelClass,
  buildAdminUrl,
  formatDate,
  formatDateTime,
} from "@/utils/admin";

const AdminPublications = () => {
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [status, setStatus] = useState("");
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(1);
  const [pending, setPending] = useState(null);
  const [readingPost, setReadingPost] = useState(null);
  const [actioning, setActioning] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setAppliedSearch(search.trim());
      setPage(1);
    }, 350);

    return () => clearTimeout(timer);
  }, [search]);

  const listUrl = useMemo(
    () =>
      buildAdminUrl("/admin/posts", {
        status,
        category,
        q: appliedSearch,
        page,
        limit: ADMIN_PAGE_SIZE,
      }),
    [status, category, appliedSearch, page]
  );

  const readUrl = readingPost?.applicationId
    ? `/admin/applications/${readingPost.applicationId}`
    : null;

  const list = useAdminResource(listUrl);
  const readDetail = useAdminResource(readUrl);

  const posts = list.data?.posts ?? [];
  const pagination = list.data?.pagination ?? null;

  const fullPost = readingPost
    ? (readDetail.data?.posts ?? []).find(
        (post) => String(post._id) === String(readingPost._id)
      )
    : null;

  const resetFilters = () => {
    setSearch("");
    setAppliedSearch("");
    setStatus("");
    setCategory("");
    setPage(1);
  };

  const changeStatusFilter = (value) => {
    setStatus(value);
    setPage(1);
  };

  const changeCategoryFilter = (value) => {
    setCategory(value);
    setPage(1);
  };

  const requestStatusChange = (post, nextStatus) => {
    setPending({ post, nextStatus });
  };

  const runStatusChange = async () => {
    if (!pending || actioning) return;

    setActioning(true);

    try {
      const result = await apiFetch(`/admin/posts/${pending.post._id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: pending.nextStatus }),
      });

      toast.success(result?.message || "Publication updated.");
      setPending(null);
      await list.reload();
    } catch (error) {
      toast.error(error.message || "Could not update this publication.");
    } finally {
      setActioning(false);
    }
  };

  const filters = (
    <section className={adminPanelClass}>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <label className="relative sm:col-span-2">
          <span className="sr-only">Search publications</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-300" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by title or author"
            className={`${adminFieldClass} pl-9`}
          />
        </label>

        <select
          value={status}
          onChange={(event) => changeStatusFilter(event.target.value)}
          aria-label="Filter by publication status"
          className={adminFieldClass}
        >
          {POST_STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        <select
          value={category}
          onChange={(event) => changeCategoryFilter(event.target.value)}
          aria-label="Filter by category"
          className={adminFieldClass}
        >
          {CATEGORY_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-ink-500">
          {pagination
            ? `${pagination.total} ${
                pagination.total === 1 ? "publication" : "publications"
              }`
            : "Loading publications..."}
        </p>

        <Button type="button" variant="ghost" size="sm" onClick={resetFilters}>
          <RotateCcw className="size-3.5" />
          Reset filters
        </Button>
      </div>
    </section>
  );

  const listState = list.loading ? (
    <AdminListState tone="loading" title="Loading publications" />
  ) : list.error ? (
    <AdminListState
      title="Could not load publications"
      message={list.error}
      action={
        <Button type="button" variant="outline" size="sm" onClick={list.reload}>
          Try again
        </Button>
      }
    />
  ) : posts.length === 0 ? (
    <AdminListState
      title="No publications found"
      message="Adjust the filters or try a different search."
      action={
        <Button type="button" variant="outline" size="sm" onClick={resetFilters}>
          Reset filters
        </Button>
      }
    />
  ) : null;

  const tableView = (
    <div className="hidden overflow-x-auto md:block">
      <table className="w-full min-w-[860px] text-left text-sm">
        <thead>
          <tr className="border-b border-paper-100 text-[11px] uppercase tracking-wide text-ink-300">
            <th className="px-4 py-3 font-semibold">Publication</th>
            <th className="px-4 py-3 font-semibold">Author</th>
            <th className="px-4 py-3 font-semibold">Category</th>
            <th className="px-4 py-3 font-semibold">Status</th>
            <th className="px-4 py-3 font-semibold">Published</th>
            <th className="px-4 py-3 text-right font-semibold">Actions</th>
          </tr>
        </thead>

        <tbody>
          {posts.map((post) => (
            <tr
              key={post._id}
              className="border-b border-paper-100 last:border-0 hover:bg-paper-50/70"
            >
              <td className="max-w-xs px-4 py-3">
                <p className="truncate font-semibold text-ink-700">{post.title}</p>
                <p className="mt-0.5 line-clamp-2 text-xs leading-5 text-ink-300">
                  {post.contentPreview || "No preview available"}
                </p>
              </td>

              <td className="px-4 py-3">
                <p className="text-xs font-semibold text-ink-700">
                  {post.author?.publicName || "Unknown author"}
                </p>
                <p className="text-xs text-ink-300">
                  {post.author?.verified ? "Verified" : "Not verified"}
                </p>
              </td>

              <td className="px-4 py-3 text-ink-700">{post.category}</td>

              <td className="px-4 py-3">
                <AdminStatusBadge status={post.status} />
              </td>

              <td className="px-4 py-3 text-xs text-ink-500">
                {post.status === "published"
                  ? formatDate(post.publishedAt)
                  : "Not published"}
              </td>

              <td className="px-4 py-3">
                <div className="flex flex-wrap items-center justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setReadingPost(post)}
                  >
                    Read
                  </Button>

                  {post.status === "published" ? (
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      onClick={() => requestStatusChange(post, "draft")}
                    >
                      Unpublish
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      size="sm"
                      disabled={!post.author?.verified}
                      title={
                        post.author?.verified
                          ? "Publish this work"
                          : "Only a verified author's work can be published"
                      }
                      onClick={() => requestStatusChange(post, "published")}
                    >
                      Publish
                    </Button>
                  )}
                </div>

                {post.status !== "published" && !post.author?.verified ? (
                  <p className="mt-1 text-right text-[11px] text-ink-300">
                    Author not verified
                  </p>
                ) : null}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const cardsView = (
    <div className="space-y-3 p-4 md:hidden">
      {posts.map((post) => (
        <article key={post._id} className="rounded-xl border border-paper-200 p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate font-semibold text-ink-700">{post.title}</p>
              <p className="mt-0.5 text-xs text-ink-300">
                {post.author?.publicName || "Unknown author"} · {post.category}
              </p>
            </div>

            <AdminStatusBadge status={post.status} />
          </div>

          <p className="mt-2 line-clamp-2 text-xs leading-5 text-ink-500">
            {post.contentPreview || "No preview available"}
          </p>

          <p className="mt-2 text-[11px] text-ink-300">
            {post.status === "published"
              ? `Published ${formatDate(post.publishedAt)}`
              : "Not published yet"}
          </p>

          <div className="mt-3 flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="flex-1"
              onClick={() => setReadingPost(post)}
            >
              <BookOpen className="size-3.5" />
              Read
            </Button>

            {post.status === "published" ? (
              <Button
                type="button"
                variant="destructive"
                size="sm"
                className="flex-1"
                onClick={() => requestStatusChange(post, "draft")}
              >
                Unpublish
              </Button>
            ) : (
              <Button
                type="button"
                size="sm"
                className="flex-1"
                disabled={!post.author?.verified}
                onClick={() => requestStatusChange(post, "published")}
              >
                Publish
              </Button>
            )}
          </div>

          {post.status !== "published" && !post.author?.verified ? (
            <p className="mt-2 text-[11px] text-ink-300">
              Only a verified author&apos;s work can be published.
            </p>
          ) : null}
        </article>
      ))}
    </div>
  );

  const listView = listState ?? (
    <section className="rounded-2xl border border-paper-200 bg-white shadow-sm">
      {tableView}
      {cardsView}

      <div className="px-4 pb-4">
        <AdminPagination
          pagination={pagination}
          onPageChange={setPage}
          disabled={list.loading}
        />
      </div>
    </section>
  );

  const readDialog = (
    <AdminDialog
      open={Boolean(readingPost)}
      onClose={() => setReadingPost(null)}
      title={readingPost?.title || "Publication"}
      description={
        readingPost
          ? `${readingPost.category} · ${readingPost.author?.publicName || "Unknown author"}`
          : ""
      }
      size="xl"
    >
      {readDetail.loading ? (
        <AdminListState tone="loading" title="Loading the full text" />
      ) : readDetail.error ? (
        <AdminListState
          title="Could not load the full text"
          message={readDetail.error}
          action={
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={readDetail.reload}
            >
              Try again
            </Button>
          }
        />
      ) : fullPost ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <AdminStatusBadge status={fullPost.status} />

            <span className="text-xs text-ink-300">
              {fullPost.category} · {fullPost.wordCount ?? 0} words
            </span>

            {fullPost.publishedAt ? (
              <span className="text-xs text-ink-300">
                Published {formatDateTime(fullPost.publishedAt)}
              </span>
            ) : null}
          </div>

          <p className="max-h-[55vh] overflow-y-auto whitespace-pre-wrap break-words rounded-xl bg-paper-50 p-4 text-sm leading-7 text-ink-700">
            {fullPost.content}
          </p>
        </div>
      ) : (
        <AdminListState
          title="Full text not available"
          message="This publication could not be matched to its application record."
        />
      )}
    </AdminDialog>
  );

  const confirmDialog = (
    <AdminConfirmDialog
      open={Boolean(pending)}
      title={
        pending?.nextStatus === "published"
          ? "Publish this work?"
          : "Unpublish this work?"
      }
      message={
        pending?.nextStatus === "published"
          ? "Publishing makes this work visible on the author's public profile and adds it to the published count. Publishing is separate from application approval — approval never publishes a work automatically."
          : "Unpublishing removes this work from the public author profile and from publication counts. The text stays stored and can be published again later."
      }
      confirmLabel={
        pending?.nextStatus === "published" ? "Publish work" : "Unpublish work"
      }
      tone={pending?.nextStatus === "published" ? "primary" : "danger"}
      loading={actioning}
      onConfirm={runStatusChange}
      onClose={() => {
        if (actioning) return;

        setPending(null);
      }}
    >
      <div className="mt-4 rounded-xl bg-paper-50 p-3">
        <p className="text-sm font-semibold text-ink-700">
          {pending?.post?.title || "This work"}
        </p>
        <p className="mt-0.5 text-xs text-ink-300">
          {pending?.post?.author?.publicName || "Unknown author"}
        </p>
      </div>
    </AdminConfirmDialog>
  );

  return (
    <div className="space-y-5">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-600">
          Publication desk
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink">
          Publications
        </h1>
        <p className="mt-1 text-sm text-ink-500">
          Publish accepted work to author profiles. Approval and publication are
          separate steps.
        </p>
      </header>

      {filters}
      {listView}
      {readDialog}
      {confirmDialog}
    </div>
  );
};

export default AdminPublications;



