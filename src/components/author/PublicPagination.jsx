import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

const linkClass =
  "inline-flex items-center gap-1 rounded-lg border border-paper-200 bg-white px-3 py-2 text-xs font-semibold text-ink-700 transition hover:border-brand-200 hover:bg-brand-50";

const disabledClass =
  "inline-flex items-center gap-1 rounded-lg border border-paper-100 px-3 py-2 text-xs font-semibold text-ink-300";

const PublicPagination = ({
  page,
  totalPages,
  total,
  buildHref,
  singularLabel,
  pluralLabel,
}) => {
  if (!total) {
    return null;
  }

  const label = total === 1 ? singularLabel : pluralLabel;
  const hasPrevious = page > 1;
  const hasNext = page < totalPages;

  return (
    <nav
      aria-label="Pagination"
      className="flex flex-col items-center justify-between gap-3 border-t border-paper-100 pt-4 sm:flex-row"
    >
      <p className="text-xs text-ink-500">
        {total} {label} · Page {page} of {Math.max(totalPages, 1)}
      </p>

      <div className="flex items-center gap-2">
        {hasPrevious ? (
          <Link href={buildHref(page - 1)} rel="prev" className={linkClass}>
            <ChevronLeft className="size-4" />
            Previous
          </Link>
        ) : (
          <span className={disabledClass} aria-disabled="true">
            <ChevronLeft className="size-4" />
            Previous
          </span>
        )}

        {hasNext ? (
          <Link href={buildHref(page + 1)} rel="next" className={linkClass}>
            Next
            <ChevronRight className="size-4" />
          </Link>
        ) : (
          <span className={disabledClass} aria-disabled="true">
            Next
            <ChevronRight className="size-4" />
          </span>
        )}
      </div>
    </nav>
  );
};

export default PublicPagination;
