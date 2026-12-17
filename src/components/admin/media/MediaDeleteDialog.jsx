"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import AdminConfirmDialog from "@/components/admin/AdminConfirmDialog";
import apiFetch from "@/utils/apiFetch";
import {
  formatMediaDimensions,
  formatMediaFormat,
  mediaTitle,
} from "@/utils/media";

const MediaDeleteDialog = ({ media, onClose, onDeleted }) => {
  const [deleting, setDeleting] = useState(false);
  const [conflict, setConflict] = useState("");

  const close = () => {
    if (deleting) return;

    setConflict("");
    onClose?.();
  };

  const handleConfirm = async () => {
    if (deleting || !media) return;

    setDeleting(true);
    setConflict("");

    try {
      const result = await apiFetch(`/media/${media._id}`, {
        method: "DELETE",
      });

      toast.success(result?.message || "Media deleted successfully.");
      onDeleted?.();
      onClose?.();
    } catch (error) {
      if (error.status === 409) {
        setConflict(
          error.message ||
            "This image is used by a publication and cannot be deleted."
        );
        return;
      }

      toast.error(error.message || "Could not delete this image.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AdminConfirmDialog
      open
      title="Delete this image?"
      message="Deleting removes the Cloudinary asset and cannot be undone through this interface. Images that are used by any publication are protected."
      confirmLabel="Delete image"
      tone="danger"
      loading={deleting}
      onConfirm={handleConfirm}
      onClose={close}
    >
      {media ? (
        <div className="mt-4 rounded-xl bg-paper-50 p-3">
          <p className="text-sm font-semibold text-ink-700">
            {mediaTitle(media)}
          </p>
          <p className="mt-0.5 text-xs text-ink-300">
            {formatMediaFormat(media.format)} ·{" "}
            {formatMediaDimensions(media.width, media.height)}
          </p>
        </div>
      ) : null}

      {conflict ? (
        <p
          role="alert"
          className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-800"
        >
          {conflict}
        </p>
      ) : null}
    </AdminConfirmDialog>
  );
};

export default MediaDeleteDialog;
