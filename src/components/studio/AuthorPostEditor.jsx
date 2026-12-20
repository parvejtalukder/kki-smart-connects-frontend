"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import toast from "react-hot-toast";
import StudioPanelState from "@/components/studio/StudioPanelState";
import { Button } from "@/components/ui/button";
import useStudioResource from "@/hooks/useStudioResource";
import apiFetch from "@/utils/apiFetch";

const CATEGORIES = ["Poem", "Article", "Story", "Essay"];
const MIN_CONTENT_LENGTH = 50;
const MAX_CONTENT_LENGTH = 20000;

const fieldClass =
  "h-11 w-full rounded-xl border border-paper-200 bg-white px-3 text-sm text-ink outline-none transition placeholder:text-ink-300 focus:border-royal-400 focus:ring-2 focus:ring-royal-100";

const textareaClass =
  "min-h-64 w-full resize-y rounded-xl border border-paper-200 bg-white px-3 py-3 text-sm leading-7 text-ink outline-none transition placeholder:text-ink-300 focus:border-royal-400 focus:ring-2 focus:ring-royal-100";

const PageShell = ({ children }) => (
  <div className="mx-auto w-full max-w-3xl px-4 pb-16 pt-6 text-ink sm:px-6 lg:px-8">
    <Link
      href="/m/studio"
      className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-500 transition hover:text-royal-700"
    >
      <ArrowLeft className="size-4" />
      Back to Author Studio
    </Link>

    <div className="mt-4">{children}</div>
  </div>
);

const PostEditorForm = ({
  initialPost = null,
  mediaItems = [],
  mediaLoading = false,
  mediaError = "",
}) => {
  const router = useRouter();
  const isEdit = Boolean(initialPost);
  const [form, setForm] = useState({
    title: initialPost?.title || "",
    category: initialPost?.category || "Poem",
    theme: initialPost?.theme || "",
    content: initialPost?.content || "",
    featuredMediaId: initialPost?.featuredMediaId
      ? String(initialPost.featuredMediaId)
      : "",
  });
  const [saving, setSaving] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState("");

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
    setError("");
  };

  const validate = () => {
    if (!form.title.trim()) return "Title is required.";

    if (!CATEGORIES.includes(form.category)) {
      return "Choose a valid category.";
    }

    if (form.content.trim().length < MIN_CONTENT_LENGTH) {
      return `Content must be at least ${MIN_CONTENT_LENGTH} characters.`;
    }

    return "";
  };

  const savePost = async (status) => {
    if (saving) return;

    const validationError = validate();

    if (validationError) {
      setError(validationError);
      toast.error(validationError);
      return;
    }

    setSaving(status);
    setError("");

    try {
      const result = await apiFetch(
        isEdit ? `/author/posts/${initialPost._id}` : "/author/posts",
        {
          method: isEdit ? "PATCH" : "POST",
          body: JSON.stringify({
            title: form.title,
            category: form.category,
            theme: form.theme,
            content: form.content,
            featuredMediaId: form.featuredMediaId || null,
            status,
          }),
        }
      );

      toast.success(
        result?.message ||
          (status === "pending"
            ? "Publication submitted for review."
            : "Draft saved successfully.")
      );
      router.push("/m/studio");
    } catch (saveError) {
      const message =
        saveError.message || "Could not save this publication.";
      setError(message);
      toast.error(message);
    } finally {
      setSaving("");
    }
  };

  const handleDelete = async () => {
    if (deleting || !isEdit) return;

    setDeleting(true);
    setError("");

    try {
      const result = await apiFetch(`/author/posts/${initialPost._id}`, {
        method: "DELETE",
      });

      toast.success(result?.message || "Publication deleted.");
      router.push("/m/studio");
    } catch (deleteError) {
      const message =
        deleteError.message || "Could not delete this publication.";
      setError(message);
      toast.error(message);
      setDeleting(false);
      setConfirmDelete(false);
    }
  };

  const selectedMedia = mediaItems.find(
    (item) => String(item._id) === String(form.featuredMediaId)
  );
  const busy = Boolean(saving) || deleting;

  return (
    <div className="rounded-2xl border border-paper-200 bg-white shadow-sm">
      <header className="border-b border-paper-200 px-5 py-5 sm:px-6">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-600">
          Author Studio
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink">
          {isEdit ? "Edit Submission" : "New Submission"}
        </h1>
        <p className="mt-1 text-sm leading-6 text-ink-500">
          Save a private draft or submit the work for editorial review. Only
          the editorial team can publish it.
        </p>
      </header>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          savePost("draft");
        }}
        className="space-y-5 px-5 py-6 sm:px-6"
      >
        <label className="block">
          <span className="mb-2 block text-sm font-semibold text-ink-700">
            Title
          </span>
          <input
            value={form.title}
            onChange={(event) => updateField("title", event.target.value)}
            maxLength={150}
            required
            placeholder="Publication title"
            className={fieldClass}
            disabled={busy}
          />
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-ink-700">
              Category
            </span>
            <select
              value={form.category}
              onChange={(event) => updateField("category", event.target.value)}
              className={fieldClass}
              disabled={busy}
            >
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-ink-700">
              Theme
            </span>
            <input
              value={form.theme}
              onChange={(event) => updateField("theme", event.target.value)}
              maxLength={150}
              placeholder="Optional theme"
              className={fieldClass}
              disabled={busy}
            />
          </label>
        </div>

        <label className="block">
          <span className="mb-2 flex items-center justify-between gap-3 text-sm font-semibold text-ink-700">
            <span>Content</span>
            <span className="text-xs font-normal text-ink-300">
              {form.content.length}/{MAX_CONTENT_LENGTH}
            </span>
          </span>
          <textarea
            value={form.content}
            onChange={(event) => updateField("content", event.target.value)}
            required
            minLength={MIN_CONTENT_LENGTH}
            maxLength={MAX_CONTENT_LENGTH}
            rows={14}
            placeholder="Write or paste your publication content..."
            className={textareaClass}
            disabled={busy}
          />
        </label>

        <label className="block">
          <span className="mb-2 block text-sm font-semibold text-ink-700">
            Featured image
          </span>
          <select
            value={form.featuredMediaId}
            onChange={(event) =>
              updateField("featuredMediaId", event.target.value)
            }
            className={fieldClass}
            disabled={busy}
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

          {mediaLoading ? (
            <span className="mt-1 block text-xs text-ink-300">
              Loading media library...
            </span>
          ) : null}

          {mediaError ? (
            <span className="mt-1 block text-xs text-red-600">
              Media library could not be loaded.
            </span>
          ) : null}

          {selectedMedia?.url ? (
            <span className="relative mt-3 block aspect-[16/9] w-full max-w-sm overflow-hidden rounded-xl border border-paper-200 bg-paper-50">
              <Image
                src={selectedMedia.url}
                alt={selectedMedia.alt || selectedMedia.title || "Featured image"}
                fill
                unoptimized
                sizes="(max-width: 640px) 100vw, 384px"
                className="object-cover"
              />
            </span>
          ) : null}
        </label>

        {error ? (
          <p
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-700"
          >
            {error}
          </p>
        ) : null}

        <div className="flex flex-col gap-3 border-t border-paper-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            {isEdit && !confirmDelete ? (
              <Button
                type="button"
                variant="destructive"
                size="sm"
                disabled={busy}
                onClick={() => setConfirmDelete(true)}
              >
                Delete Draft
              </Button>
            ) : null}

            {isEdit && confirmDelete ? (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs text-ink-500">Delete this draft?</span>
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  disabled={deleting}
                  onClick={handleDelete}
                >
                  {deleting ? "Deleting..." : "Confirm Delete"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={deleting}
                  onClick={() => setConfirmDelete(false)}
                >
                  Cancel
                </Button>
              </div>
            ) : null}
          </div>

          <div className="flex flex-wrap justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={busy}
              onClick={() => savePost("draft")}
            >
              {saving === "draft" ? "Saving..." : "Save Draft"}
            </Button>

            <Button
              type="button"
              disabled={busy}
              onClick={() => savePost("pending")}
            >
              {saving === "pending" ? "Submitting..." : "Submit for Review"}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
};

const AuthorPostEditor = ({ postId = "" }) => {
  const detail = useStudioResource(postId ? `/author/posts/${postId}` : null);
  const media = useStudioResource("/media?page=1&limit=50");

  if (postId) {
    if (detail.loading) {
      return (
        <PageShell>
          <StudioPanelState tone="loading" title="Loading submission" />
        </PageShell>
      );
    }

    if (detail.error) {
      return (
        <PageShell>
          <StudioPanelState
            title="Could not load this submission"
            message={detail.error}
            action={
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={detail.reload}
              >
                Try again
              </Button>
            }
          />
        </PageShell>
      );
    }

    if (!detail.data?.post) {
      return (
        <PageShell>
          <StudioPanelState
            title="Submission not found"
            message="This submission is not available in your studio."
          />
        </PageShell>
      );
    }

    if (detail.data.post.status === "published") {
      return (
        <PageShell>
          <StudioPanelState
            title="Published publications are read-only"
            message="Published works can only be edited by an administrator."
            action={
              <Button asChild variant="outline" size="sm">
                <Link href="/m/studio">Back to Author Studio</Link>
              </Button>
            }
          />
        </PageShell>
      );
    }

    return (
      <PageShell>
        <PostEditorForm
          key={postId}
          initialPost={detail.data.post}
          mediaItems={media.data?.media ?? []}
          mediaLoading={media.loading}
          mediaError={media.error}
        />
      </PageShell>
    );
  }

  return (
    <PageShell>
      <PostEditorForm
        mediaItems={media.data?.media ?? []}
        mediaLoading={media.loading}
        mediaError={media.error}
      />
    </PageShell>
  );
};

export default AuthorPostEditor;
