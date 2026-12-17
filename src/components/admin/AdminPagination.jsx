"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const AdminPagination = ({ pagination, onPageChange, disabled }) => {
  if (!pagination) {
    return null;
  }

  const { page, totalPages, total } = pagination;

  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t border-paper-100 px-1 pt-4 sm:flex-row">
      <p className="text-xs text-ink-500">
        {total === 0
          ? "No records"
          : `Page ${page} of ${totalPages} · ${total} ${
              total === 1 ? "record" : "records"
            }`}
      </p>

      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onPageChange(page - 1)}
          disabled={disabled || page <= 1}
        >
          <ChevronLeft className="size-4" />
          Previous
        </Button>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onPageChange(page + 1)}
          disabled={disabled || page >= totalPages}
        >
          Next
          <ChevronRight className="size-4" />
        </Button>
      </div>
    </div>
  );
};

export default AdminPagination;
