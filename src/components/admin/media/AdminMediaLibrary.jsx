"use client";

import { useEffect, useState } from "react";
import { ImagePlus, RotateCcw, Search } from "lucide-react";
import AdminListState from "@/components/admin/AdminListState";
import AdminPagination from "@/components/admin/AdminPagination";
import MediaDeleteDialog from "@/components/admin/media/MediaDeleteDialog";
import MediaDetailsDialog from "@/components/admin/media/MediaDetailsDialog";
import MediaGrid from "@/components/admin/media/MediaGrid";
import MediaUploadDialog from "@/components/admin/media/MediaUploadDialog";
import { Button } from "@/components/ui/button";
import useAdminMedia from "@/hooks/useAdminMedia";
import { adminFieldClass, adminPanelClass } from "@/utils/admin";
import { MEDIA_FORMAT_OPTIONS } from "@/utils/media";

const AdminMediaLibrary = () => {
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [format, setFormat] = useState("");
  const [page, setPage] = useState(1);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [selectedId, setSelectedId] = useState("");
  const [pendingDelete, setPendingDelete] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setAppliedSearch(search.trim());
      setPage(1);
    }, 350);

    return () => clearTimeout(timer);
  }, [search]);

  const list = useAdminMedia({ q: appliedSearch, format, page });
  const total = list.pagination?.total ?? 0;
  const hasFilters = Boolean(appliedSearch || format);

  const resetFilters = () => {
    setSearch("");
    setAppliedSearch("");
    setFormat("");
    setPage(1);
  };

  const changeFormat = (value) => {
    setFormat(value);
    setPage(1);
  };

  const handleUploaded = () => {
    setPage(1);
    list.reload();
  };

  const handleDeleted = () => {
    if (list.media.length === 1 && page > 1) {
      setPage(page - 1);
    }

    list.reload();
  };

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-600">
            Editorial assets
          </p>

          <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink">
            Media Library
          </h1>

          <p className="mt-1 max-w-2xl text-sm text-ink-500">
            Images uploaded here are shared across KKI publications. Only
            administrators can delete media.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {list.pagination ? (
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-300">
              {total} {total === 1 ? "image" : "images"}
            </span>
          ) : null}

          <Button type="button" onClick={() => setUploadOpen(true)}>
            <ImagePlus className="size-4" />
            Upload media
          </Button>
        </div>
      </header>

      <section className={adminPanelClass}>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="relative sm:col-span-2">
            <span className="sr-only">Search media</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-300" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search title, caption or alt text"
              className={`${adminFieldClass} pl-9`}
            />
          </label>

          <select
            value={format}
            onChange={(event) => changeFormat(event.target.value)}
            aria-label="Filter by format"
            className={adminFieldClass}
          >
            {MEDIA_FORMAT_OPTIONS.map((option) => (
              <option key={option.value || "all"} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          <Button
            type="button"
            variant="ghost"
            onClick={resetFilters}
            disabled={!hasFilters && !search}
          >
            <RotateCcw className="size-3.5" />
            Reset filters
          </Button>
        </div>

        <p className="mt-3 text-xs text-ink-500">
          {list.pagination
            ? `${total} shared ${total === 1 ? "image" : "images"}`
            : "Loading media..."}
        </p>
      </section>

      {list.loading ? (
        <AdminListState tone="loading" title="Loading media" />
      ) : list.error ? (
        <AdminListState
          title="Could not load media"
          message={list.error}
          action={
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={list.reload}
            >
              Try again
            </Button>
          }
        />
      ) : list.media.length === 0 ? (
        <AdminListState
          title={hasFilters ? "No images match your filters" : "No media yet"}
          message={
            hasFilters
              ? "Try a different search term or format."
              : "Upload the first shared image for KKI publications."
          }
          action={
            hasFilters ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={resetFilters}
              >
                Clear filters
              </Button>
            ) : (
              <Button
                type="button"
                size="sm"
                onClick={() => setUploadOpen(true)}
              >
                Upload media
              </Button>
            )
          }
        />
      ) : (
        <section className="space-y-4">
          <MediaGrid
            media={list.media}
            onOpen={setSelectedId}
            onDelete={setPendingDelete}
          />

          <AdminPagination
            pagination={list.pagination}
            onPageChange={setPage}
            disabled={list.loading}
          />
        </section>
      )}

      {uploadOpen ? (
        <MediaUploadDialog
          onClose={() => setUploadOpen(false)}
          onUploaded={handleUploaded}
        />
      ) : null}

      {selectedId ? (
        <MediaDetailsDialog
          mediaId={selectedId}
          onClose={() => setSelectedId("")}
          onChanged={list.reload}
        />
      ) : null}

      {pendingDelete ? (
        <MediaDeleteDialog
          media={pendingDelete}
          onClose={() => setPendingDelete(null)}
          onDeleted={handleDeleted}
        />
      ) : null}
    </div>
  );
};

export default AdminMediaLibrary;

