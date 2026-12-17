"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ImagePlus, LoaderCircle, Upload } from "lucide-react";
import toast from "react-hot-toast";
import AdminDialog from "@/components/admin/AdminDialog";
import { Button } from "@/components/ui/button";
import apiFetch from "@/utils/apiFetch";
import { adminFieldClass } from "@/utils/admin";
import {
  MEDIA_ACCEPT,
  MEDIA_LIMITS,
  validateMediaFile,
  validateMediaMetadata,
} from "@/utils/media";

const EMPTY_FORM = { title: "", alt: "", caption: "" };

const MediaUploadDialog = ({ onClose, onUploaded }) => {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [uploading, setUploading] = useState(false);

  const previewRef = useRef("");

  const releasePreview = useCallback(() => {
    if (previewRef.current) {
      URL.revokeObjectURL(previewRef.current);
      previewRef.current = "";
    }
  }, []);

  useEffect(
    () => () => {
      if (previewRef.current) {
        URL.revokeObjectURL(previewRef.current);
        previewRef.current = "";
      }
    },
    []
  );

  const handleFile = (event) => {
    const selected = event.target.files?.[0] ?? null;
    const validation = validateMediaFile(selected);

    releasePreview();

    if (validation.error) {
      setFile(null);
      setPreview("");
      setErrors((current) => ({ ...current, file: validation.error }));

      return;
    }

    const objectUrl = URL.createObjectURL(selected);
    previewRef.current = objectUrl;

    setFile(selected);
    setPreview(objectUrl);
    setErrors((current) => ({ ...current, file: "" }));
  };

  const updateField = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: "" }));
  };

  const handleSubmit = async () => {
    if (uploading) return;

    const fileCheck = validateMediaFile(file);

    if (fileCheck.error) {
      setErrors((current) => ({ ...current, file: fileCheck.error }));
      return;
    }

    const metadata = validateMediaMetadata(form);

    if (!metadata.valid) {
      setErrors((current) => ({ ...current, ...metadata.errors }));
      return;
    }

    setUploading(true);

    try {
      const body = new FormData();
      body.append("image", file);

      if (metadata.metadata.title) body.append("title", metadata.metadata.title);
      if (metadata.metadata.alt) body.append("alt", metadata.metadata.alt);
      if (metadata.metadata.caption) {
        body.append("caption", metadata.metadata.caption);
      }

      const result = await apiFetch("/media", { method: "POST", body });

      toast.success(result?.message || "Media uploaded successfully.");
      onUploaded?.();
      onClose?.();
    } catch (error) {
      toast.error(error.message || "Could not upload this image.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <AdminDialog
      open
      onClose={uploading ? () => {} : onClose}
      title="Upload media"
      description="Images are shared across KKI publications. JPEG, PNG or WebP, up to 5 MB."
      size="lg"
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={uploading}
          >
            Cancel
          </Button>

          <Button
            type="button"
            onClick={handleSubmit}
            disabled={uploading || !file}
          >
            {uploading ? (
              <>
                <LoaderCircle className="size-3.5 animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <Upload className="size-3.5" />
                Upload image
              </>
            )}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div>
          <label
            htmlFor="media-upload-file"
            className="block text-xs font-semibold uppercase tracking-wide text-ink-300"
          >
            Image file
          </label>

          <input
            id="media-upload-file"
            type="file"
            accept={MEDIA_ACCEPT}
            onChange={handleFile}
            className="mt-2 block w-full cursor-pointer rounded-xl border border-paper-200 bg-white px-3 py-2 text-sm text-ink file:mr-3 file:rounded-lg file:border-0 file:bg-brand-100 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-brand-900"
          />

          {errors.file ? (
            <p role="alert" className="mt-1 text-xs text-red-600">
              {errors.file}
            </p>
          ) : (
            <p className="mt-1 text-[11px] text-ink-300">
              One image at a time. Choose a different file to replace the
              selection.
            </p>
          )}

          {file ? (
            <p className="mt-1 truncate text-[11px] font-semibold text-ink-500">
              {file.name}
            </p>
          ) : null}
        </div>

        <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-paper-200 bg-paper-50">
          {preview ? (
            <Image
              src={preview}
              alt="Selected image preview"
              fill
              unoptimized
              sizes="100vw"
              className="object-contain"
            />
          ) : (
            <span className="flex h-full w-full flex-col items-center justify-center gap-2 text-ink-300">
              <ImagePlus className="size-7" />
              <span className="text-xs font-semibold">No image selected</span>
            </span>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="text-xs font-semibold uppercase tracking-wide text-ink-300">
              Title
            </span>
            <input
              type="text"
              value={form.title}
              maxLength={MEDIA_LIMITS.title}
              onChange={(event) => updateField("title", event.target.value)}
              placeholder="Optional title"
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
              placeholder="Describe the image for accessibility"
              className={`${adminFieldClass} mt-1`}
              aria-invalid={Boolean(errors.alt)}
            />
            {errors.alt ? (
              <span role="alert" className="mt-1 block text-xs text-red-600">
                {errors.alt}
              </span>
            ) : null}
          </label>

          <label className="block sm:col-span-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-ink-300">
              Caption
            </span>
            <textarea
              value={form.caption}
              maxLength={MEDIA_LIMITS.caption}
              rows={3}
              onChange={(event) => updateField("caption", event.target.value)}
              placeholder="Optional caption"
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

        <p className="text-[11px] leading-5 text-ink-300">
          Upload progress is reported by the browser only after completion, so
          no percentage is shown.
        </p>
      </div>
    </AdminDialog>
  );
};

export default MediaUploadDialog;

