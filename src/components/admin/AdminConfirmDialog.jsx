"use client";

import AdminDialog from "@/components/admin/AdminDialog";
import { Button } from "@/components/ui/button";

const AdminConfirmDialog = ({
  open,
  title,
  message,
  confirmLabel,
  tone = "primary",
  loading = false,
  onConfirm,
  onClose,
  children,
}) => (
  <AdminDialog
    open={open}
    onClose={loading ? () => {} : onClose}
    title={title}
    size="md"
    footer={
      <>
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          disabled={loading}
        >
          Cancel
        </Button>

        <Button
          type="button"
          variant={tone === "danger" ? "destructive" : "default"}
          onClick={onConfirm}
          disabled={loading}
        >
          {loading ? "Working..." : confirmLabel}
        </Button>
      </>
    }
  >
    <p className="text-sm leading-6 text-ink-700">{message}</p>
    {children}
  </AdminDialog>
);

export default AdminConfirmDialog;
