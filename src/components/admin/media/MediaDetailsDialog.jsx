"use client";

import { useState } from "react";
import Image from "next/image";
import { Pencil } from "lucide-react";
import toast from "react-hot-toast";
import AdminDialog from "@/components/admin/AdminDialog";
import AdminListState from "@/components/admin/AdminListState";
import { Button } from "@/components/ui/button";
import useAdminResource from "@/hooks/useAdminResource";
import apiFetch from "@/utils/apiFetch";
import { adminFieldClass, formatDateTime } from "@/utils/admin";
import {
  MEDIA_LIMITS,
  formatMediaBytes,
  formatMediaDimensions,
  formatMediaFormat,
  mediaTitle,
  validateMediaMetadata,
} from "@/utils/media";

const EMPTY_FORM = { title: "", alt: "", caption: "" };

const MediaDetailsDialog = ({ mediaId, onClose, onChanged }) => {
  const detail = useAdminResource(mediaId ? `/media/${mediaId}` : null);
  const media = detail.data?.media ?? null;

  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const close = () => {
    if (saving) return;

    setEditing(false);
    setErrors({});
    onClose?.();
  };

  const startEditing = () => {
    if (!media) return;

    setForm({
      title: media.title ?? "",
      alt: media.alt ?? "",
      caption: media.caption ?? "",
    });
    setErrors({});
    setEditing(true);
  };

  const updateField = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: "" }));
  };

  const handleSave = async () => {
    if (saving || !media) return;

    const metadata = validateMediaMetadata(form);

    if (!metadata.valid) {
      setErrors(metadata.errors);
      return;
    }

    setSaving(true);

    try {
      const result = await apiFetch(`/media/${media._id}`, {
        method: "PATCH",
        body: JSON.stringify(metadata.metadata),
      });

      toast.success(result?.message || "Media metadata updated.");
      setEditing(false);
      onChanged?.();
      detail.reload();
    } catch (error) {
      toast.error(error.message || "Could not update this media item.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminDialog
      open
      onClose={close}
      title={media ? mediaTitle(media) : "Media details"}
      description="Shared across KKI publications."
      size="lg"
      footer={
        editing ? (
          <>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setEditing(false);
                setErrors({});
              }}
              disabled={saving}
            >
              Cancel
            </Button>

            <Button type="button" onClick={handleSave} disabled={saving}>
              {saving ? "Saving..." : "Save changes"}
            </Button>
          </>
        ) : (
          <>
            <Button type="button" variant="outline" onClick={close}>
              Close
            </Button>

            <Button
              type="button"
              onClick={startEditing}
              disabled={!media}
            >
              <Pencil className="size-3.5" />
              Edit metadata
            </Button>
          </>
        )
      }
    >
      {detail.loading ? (
        <AdminListState tone="loading" title="Loading media" />
      ) : detail.error ? (
        <AdminListState
          title="Could not load this media item"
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
      ) : media ? (
        <div className="space-y-4">
          <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-paper-200 bg-paper-50">
            <Image
              src={media.url}
              alt={media.alt || mediaTitle(media)}
              fill
              unoptimized
              sizes="(max-width: 768px) 100vw, 640px"
              className="object-contain"
            />
          </div>

          <dl className="grid gap-3 text-xs sm:grid-cols-2">
            <div>
              <dt className="text-ink-300">Format</dt>
              <dd className="font-semibold text-ink-700">
                {formatMediaFormat(media.format)}
              </dd>
            </div>

            <div>
              <dt className="text-ink-300">Dimensions</dt>
              <dd className="font-semibold text-ink-700">
                {formatMediaDimensions(media.width, media.height)}
              </dd>
            </div>

            <div>
              <dt className="text-ink-300">File size</dt>
              <dd className="font-semibold text-ink-700">
                {formatMediaBytes(media.bytes)}
              </dd>
            </div>

            <div>
              <dt className="text-ink-300">Uploader</dt>
              <dd className="font-semibold text-ink-700">
                {media.uploaderType === "admin" ? "Admin" : "Author"}
              </dd>
            </div>

            <div className="sm:col-span-2">
              <dt className="text-ink-300">Uploaded</dt>
              <dd className="font-semibold text-ink-700">
                {formatDateTime(media.createdAt)}
              </dd>
            </div>
          </dl>


          {editing ? (
            <div className="space-y-3 border-t border-paper-100 pt-4">
              <label className="block">
                <span className="text-xs font-semibold uppercase tracking-wide text-ink-300">
                  Title
                </span>
                <input
                  type="text"
                  value={form.title}
                  maxLength={MEDIA_LIMITS.title}
                  onChange={(event) => updateField("title", event.target.value)}
                  className={`${adminFieldClass} mt-1`}
                  aria-invalid={Boolean(errors.title)}
                />
                {errors.title ? (
                  <span role="alert" className="mt-1 block text-xs text-red-600">
                    {errors.title}
                  </span>
                ) : null}
              </label>

              <label className="block">
                <span className="text-xs font-semibold uppercase tracking-wide text-ink-300">
                  Alt text
                </span>
                <input
                  type="text"
                  value={form.alt}
                  maxLength={MEDIA_LIMITS.alt}
                  onChange={(event) => updateField("alt", event.target.value)}
                  className={`${adminFieldClass} mt-1`}
                  aria-invalid={Boolean(errors.alt)}
                />
                {errors.alt ? (
                  <span role="alert" className="mt-1 block text-xs text-red-600">
                    {errors.alt}
                  </span>
                ) : null}
              </label>

              <label className="block">
                <span className="text-xs font-semibold uppercase tracking-wide text-ink-300">
                  Caption
                </span>
                <textarea
                  value={form.caption}
                  maxLength={MEDIA_LIMITS.caption}
                  rows={3}
                  onChange={(event) =>
                    updateField("caption", event.target.value)
                  }
                  className={`${adminFieldClass} mt-1 h-auto py-2`}
                  aria-invalid={Boolean(errors.caption)}
                />
                {errors.caption ? (
                  <span role="alert" className="mt-1 block text-xs text-red-600">
                    {errors.caption}
                  </span>
                ) : null}
              </label>
            </div>
          ) : (
            <div className="space-y-3 border-t border-paper-100 pt-4 text-sm">
              <div>
                <p className="text-xs text-ink-300">Title</p>
                <p className="mt-0.5 text-ink-700">{media.title || "No title"}</p>
              </div>

              <div>
                <p className="text-xs text-ink-300">Alt text</p>
                <p className="mt-0.5 text-ink-700">
                  {media.alt || "No alt text"}
                </p>
              </div>

              <div>
                <p className="text-xs text-ink-300">Caption</p>
                <p className="mt-0.5 whitespace-pre-wrap text-ink-700">
                  {media.caption || "No caption"}
                </p>
              </div>
            </div>
          )}
        </div>
      ) : null}
    </AdminDialog>
  );
};

export default MediaDetailsDialog;

