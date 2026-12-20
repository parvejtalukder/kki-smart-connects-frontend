"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
} from "lucide-react";
import toast from "react-hot-toast";
import AdminConfirmDialog from "@/components/admin/AdminConfirmDialog";
import AdminDialog from "@/components/admin/AdminDialog";
import AdminListState from "@/components/admin/AdminListState";
import AdminPagination from "@/components/admin/AdminPagination";
import AdminStatusBadge from "@/components/admin/AdminStatusBadge";
import { Button } from "@/components/ui/button";
import useAdminResource from "@/hooks/useAdminResource";
import apiFetch from "@/utils/apiFetch";
import { articlePath, categorySegmentOf } from "@/utils/publicAuthor";
import {
  ADMIN_PAGE_SIZE,
  CATEGORY_OPTIONS,
  POST_STATUS_OPTIONS,
  adminFieldClass,
  adminPanelClass,
  buildAdminUrl,
  formatDate,
} from "@/utils/admin";

const EMPTY_FORM = {
  title: "",
  theme: "",
  category: "Poem",
  content: "",
  authorId: "",
  featuredMediaId: "",
};

const CLOSED_EDITOR = {
  open: false,
  mode: "create",
  postId: "",
  loading: false,
};

const AdminPublications = () => {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [status, setStatus] = useState("");
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(1);
  const [pending, setPending] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [editor, setEditor] = useState(CLOSED_EDITOR);
  const [form, setForm] = useState(EMPTY_FORM);
  const [actioning, setActioning] = useState(false);
  const [saving, setSaving] = useState(false);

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

  const list = useAdminResource(listUrl);
  const authorsResource = useAdminResource("/admin/authors?page=1&limit=50");
  const mediaResource = useAdminResource("/media?page=1&limit=50");

  const posts = list.data?.posts ?? [];
  const pagination = list.data?.pagination ?? null;
  const authors = authorsResource.data?.authors ?? [];
  const mediaItems = mediaResource.data?.media ?? [];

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

  const requestDelete = (post) => {
    setPendingDelete(post);
  };

  const updateFormField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const openEditor = async (post = null) => {
    if (!post) {
      setForm({ ...EMPTY_FORM, authorId: authors[0]?._id || "" });
      setEditor({ open: true, mode: "create", postId: "", loading: false });
      return;
    }

    setEditor({ open: true, mode: "edit", postId: post._id, loading: true });
    setForm({ ...EMPTY_FORM });

    try {
      const result = await apiFetch(`/admin/posts/${post._id}`);
      const loaded = result?.post;

      if (!loaded) {
        throw new Error("Publication could not be loaded.");
      }

      setForm({
        title: loaded.title || "",
        theme: loaded.theme || "",
        category: loaded.category || "Poem",
        content: loaded.content || "",
        authorId: String(loaded.authorId || loaded.author?._id || ""),
        featuredMediaId: loaded.featuredMediaId
          ? String(loaded.featuredMediaId)
          : "",
      });
      setEditor((current) => ({ ...current, loading: false }));
    } catch (error) {
      toast.error(error.message || "Could not load this publication.");
      setEditor(CLOSED_EDITOR);
    }
  };

  const closeEditor = () => {
    if (saving) return;

    setEditor(CLOSED_EDITOR);
    setForm(EMPTY_FORM);
  };

  const savePublication = async () => {
    if (saving) return;

    if (!form.title.trim() || !form.authorId) {
      toast.error("Title and author are required.");
      return;
    }

    setSaving(true);

    try {
      const payload = {
        title: form.title,
        theme: form.theme,
        category: form.category,
        content: form.content,
        authorId: form.authorId,
        featuredMediaId: form.featuredMediaId || null,
      };

      const result = await apiFetch(
        editor.mode === "edit"
          ? `/admin/posts/${editor.postId}`
          : "/admin/posts",
        {
          method: editor.mode === "edit" ? "PATCH" : "POST",
          body: JSON.stringify(payload),
        }
      );

      toast.success(result?.message || "Publication saved.");
      setEditor(CLOSED_EDITOR);
      setForm(EMPTY_FORM);
      await list.reload();
    } catch (error) {
      toast.error(error.message || "Could not save this publication.");
    } finally {
      setSaving(false);
    }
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

  const runDelete = async () => {
    if (!pendingDelete || actioning) return;

    setActioning(true);

    try {
      const result = await apiFetch(`/admin/posts/${pendingDelete._id}`, {
        method: "DELETE",
      });

      toast.success(result?.message || "Publication deleted.");
      setPendingDelete(null);
      await list.reload();
    } catch (error) {
      toast.error(error.message || "Could not delete this publication.");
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
            <option key={option.value || "all"} value={option.value}>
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
            <option key={option.value || "all"} value={option.value}>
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

  const openPublicArticle = (post) => {
    const slug = typeof post?.slug === "string" ? post.slug.trim() : "";
    const isValidSlug = /^[a-z0-9-]{1,60}$/.test(slug);
    const category = categorySegmentOf(post?.category);

    if (!isValidSlug || !category) {
      toast.error(
        isValidSlug
          ? "This publication does not have a valid public category yet."
          : "This publication does not have a valid public slug yet."
      );
      return;
    }

    router.push(articlePath(post));
  };

  const renderActions = (post) => (
    <div className="inline-flex flex-wrap items-center justify-end gap-2">
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => openPublicArticle(post)}
      >
        View
      </Button>

      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => openEditor(post)}
      >
        <Pencil className="size-3.5" />
        Edit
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

      <Button
        type="button"
        variant="destructive"
        size="sm"
        onClick={() => requestDelete(post)}
      >
        <Trash2 className="size-3.5" />
        Delete
      </Button>
    </div>
  );

  const tableView = (
    <div className="hidden overflow-x-auto md:block">
      <table className="w-full min-w-[980px] border-collapse text-left text-sm">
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

              <td className="px-4 py-3 text-right">{renderActions(post)}</td>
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

          <div className="mt-3">{renderActions(post)}</div>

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

  const deleteDialog = (
    <AdminConfirmDialog
      open={Boolean(pendingDelete)}
      title="Delete this publication?"
      message="Deleting removes this publication permanently. Author records, application history, and media library assets are not deleted."
      confirmLabel="Delete publication"
      tone="danger"
      loading={actioning}
      onConfirm={runDelete}
      onClose={() => {
        if (actioning) return;

        setPendingDelete(null);
      }}
    >
      {pendingDelete ? (
        <div className="mt-4 rounded-xl bg-paper-50 p-3">
          <p className="text-sm font-semibold text-ink-700">
            {pendingDelete.title}
          </p>
          <p className="mt-0.5 text-xs text-ink-300">
            {pendingDelete.author?.publicName || "Unknown author"}
          </p>
        </div>
      ) : null}
    </AdminConfirmDialog>
  );

  const selectedMedia = mediaItems.find(
    (item) => String(item._id) === String(form.featuredMediaId)
  );
  const selectedAuthorAvailable = authors.some(
    (author) => String(author._id) === String(form.authorId)
  );

  const editorDialog = (
    <AdminDialog
      open={editor.open}
      onClose={closeEditor}
      title={editor.mode === "edit" ? "Edit Publication" : "New Publication"}
      description={
        editor.mode === "edit"
          ? "Update the publication metadata and content. Publishing is managed from the publications list."
          : "Create a new draft publication. It can be published from the publications list."
      }
      size="xl"
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            onClick={closeEditor}
            disabled={saving}
          >
            Cancel
          </Button>

          <Button
            type="button"
            onClick={savePublication}
            disabled={saving || editor.loading}
          >
            {saving ? "Saving..." : "Save Publication"}
          </Button>
        </>
      }
    >
      {editor.loading ? (
        <AdminListState tone="loading" title="Loading publication" />
      ) : (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            savePublication();
          }}
          className="space-y-4"
        >
          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-ink-700">
              Title
            </span>
            <input
              value={form.title}
              onChange={(event) =>
                updateFormField("title", event.target.value)
              }
              maxLength={150}
              required
              placeholder="Publication title"
              className={adminFieldClass}
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-ink-700">
                Category
              </span>
              <select
                value={form.category}
                onChange={(event) =>
                  updateFormField("category", event.target.value)
                }
                className={adminFieldClass}
              >
                {CATEGORY_OPTIONS.filter((option) => option.value).map(
                  (option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  )
                )}
              </select>
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-ink-700">
                Theme
              </span>
              <input
                value={form.theme}
                onChange={(event) =>
                  updateFormField("theme", event.target.value)
                }
                maxLength={150}
                placeholder="Optional theme"
                className={adminFieldClass}
              />
            </label>
          </div>

          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-ink-700">
              Author
            </span>
            <select
              value={form.authorId}
              onChange={(event) =>
                updateFormField("authorId", event.target.value)
              }
              required
              className={adminFieldClass}
            >
              <option value="">Choose an author</option>
              {form.authorId && !selectedAuthorAvailable ? (
                <option value={form.authorId}>Current author</option>
              ) : null}
              {authors.map((author) => (
                <option key={author._id} value={author._id}>
                  {author.publicName || author.account?.displayName || "Author"}
                  {author.verified ? "" : " (Unverified)"}
                </option>
              ))}
            </select>
            {authorsResource.loading ? (
              <span className="mt-1 block text-xs text-ink-300">
                Loading authors...
              </span>
            ) : null}
            {authorsResource.error ? (
              <span className="mt-1 block text-xs text-red-600">
                Authors could not be loaded. {authorsResource.error}
              </span>
            ) : null}
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-ink-700">
              Featured image
            </span>
            <select
              value={form.featuredMediaId}
              onChange={(event) =>
                updateFormField("featuredMediaId", event.target.value)
              }
              className={adminFieldClass}
            >
              <option value="">No featured image</option>
              {selectedMedia ? null : form.featuredMediaId ? (
                <option value={form.featuredMediaId}>
                  Current featured image
                </option>
              ) : null}
              {mediaItems.map((item) => (
                <option key={item._id} value={item._id}>
                  {item.title || item.alt || "Untitled image"} ({item.format})
                </option>
              ))}
            </select>
            {mediaResource.loading ? (
              <span className="mt-1 block text-xs text-ink-300">
                Loading media library...
              </span>
            ) : null}
            {selectedMedia?.url ? (
              <span className="mt-1 block break-all text-xs text-ink-300">
                {selectedMedia.url}
              </span>
            ) : null}
          </label>

          <label className="block">
            <span className="mb-2 flex items-center justify-between gap-3 text-sm font-semibold text-ink-700">
              <span>Content</span>
              <span className="text-xs font-normal text-ink-300">
                {form.content.length}/20000
              </span>
            </span>
            <textarea
              value={form.content}
              onChange={(event) =>
                updateFormField("content", event.target.value)
              }
              required
              minLength={50}
              maxLength={20000}
              rows={14}
              placeholder="Write or paste the publication content..."
              className="min-h-64 w-full resize-y rounded-xl border border-paper-200 bg-white px-3 py-3 text-sm leading-7 text-ink outline-none transition placeholder:text-ink-300 focus:border-royal-400 focus:ring-2 focus:ring-royal-100"
            />
          </label>
        </form>
      )}
    </AdminDialog>
  );

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-600">
            Publication desk
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink">
            Publications
          </h1>
          <p className="mt-1 text-sm text-ink-500">
            Manage publications, submissions, drafts, and publishing state.
          </p>
        </div>

        <Button type="button" size="sm" onClick={() => openEditor()}>
          <Plus className="size-3.5" />
          New Publication
        </Button>
      </header>

      {filters}
      {listView}
      {editorDialog}
      {confirmDialog}
      {deleteDialog}
    </div>
  );
};

export default AdminPublications;
