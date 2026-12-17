"use client";

import { useEffect, useMemo, useState } from "react";
import { BadgeCheck, RotateCcw, Search, ShieldOff } from "lucide-react";
import toast from "react-hot-toast";
import AdminConfirmDialog from "@/components/admin/AdminConfirmDialog";
import AdminListState from "@/components/admin/AdminListState";
import AdminPagination from "@/components/admin/AdminPagination";
import { Button } from "@/components/ui/button";
import useAdminResource from "@/hooks/useAdminResource";
import apiFetch from "@/utils/apiFetch";
import {
  ADMIN_PAGE_SIZE,
  VERIFICATION_OPTIONS,
  adminFieldClass,
  adminPanelClass,
  buildAdminUrl,
  formatDate,
  initialsOf,
} from "@/utils/admin";

const AdminAuthors = () => {
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [verified, setVerified] = useState("");
  const [page, setPage] = useState(1);
  const [pending, setPending] = useState(null);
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
      buildAdminUrl("/admin/authors", {
        verified,
        q: appliedSearch,
        page,
        limit: ADMIN_PAGE_SIZE,
      }),
    [verified, appliedSearch, page]
  );

  const list = useAdminResource(listUrl);

  const authors = list.data?.authors ?? [];
  const pagination = list.data?.pagination ?? null;

  const resetFilters = () => {
    setSearch("");
    setAppliedSearch("");
    setVerified("");
    setPage(1);
  };

  const changeVerifiedFilter = (value) => {
    setVerified(value);
    setPage(1);
  };

  const runVerification = async () => {
    if (!pending || actioning) return;

    setActioning(true);

    try {
      const result = await apiFetch(`/admin/authors/${pending._id}/verify`, {
        method: "PATCH",
        body: JSON.stringify({ verified: !pending.verified }),
      });

      toast.success(result?.message || "Author updated.");
      setPending(null);
      await list.reload();
    } catch (error) {
      toast.error(error.message || "Could not update this author.");
    } finally {
      setActioning(false);
    }
  };

  const filters = (
    <section className={adminPanelClass}>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <label className="relative sm:col-span-2 lg:col-span-3">
          <span className="sr-only">Search authors</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-300" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by author name, slug or email"
            className={`${adminFieldClass} pl-9`}
          />
        </label>

        <select
          value={verified}
          onChange={(event) => changeVerifiedFilter(event.target.value)}
          aria-label="Filter by verification"
          className={adminFieldClass}
        >
          {VERIFICATION_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-ink-500">
          {pagination
            ? `${pagination.total} ${pagination.total === 1 ? "author" : "authors"}`
            : "Loading authors..."}
        </p>

        <Button type="button" variant="ghost" size="sm" onClick={resetFilters}>
          <RotateCcw className="size-3.5" />
          Reset filters
        </Button>
      </div>
    </section>
  );

  const listState = list.loading ? (
    <AdminListState tone="loading" title="Loading authors" />
  ) : list.error ? (
    <AdminListState
      title="Could not load authors"
      message={list.error}
      action={
        <Button type="button" variant="outline" size="sm" onClick={list.reload}>
          Try again
        </Button>
      }
    />
  ) : authors.length === 0 ? (
    <AdminListState
      title="No authors found"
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
      <table className="w-full min-w-[720px] text-left text-sm">
        <thead>
          <tr className="border-b border-paper-100 text-[11px] uppercase tracking-wide text-ink-300">
            <th className="px-4 py-3 font-semibold">Author</th>
            <th className="px-4 py-3 font-semibold">Account</th>
            <th className="px-4 py-3 font-semibold">Published</th>
            <th className="px-4 py-3 font-semibold">Verification</th>
            <th className="px-4 py-3 text-right font-semibold">Action</th>
          </tr>
        </thead>

        <tbody>
          {authors.map((author) => (
            <tr
              key={author._id}
              className="border-b border-paper-100 last:border-0 hover:bg-paper-50/70"
            >
              <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-800">
                    {initialsOf(author.publicName)}
                  </span>

                  <div className="min-w-0">
                    <p className="truncate font-semibold text-ink-700">
                      {author.publicName || "Unnamed author"}
                    </p>
                    <p className="truncate text-xs text-ink-300">
                      {author.slug || "No slug"}
                    </p>
                  </div>
                </div>
              </td>

              <td className="px-4 py-3">
                <p className="text-xs font-semibold text-ink-700">
                  {author.account?.displayName || "No account name"}
                </p>
                <p className="text-xs text-ink-300">
                  {author.account?.email || "No email"}
                </p>
              </td>

              <td className="px-4 py-3 text-ink-700">
                {author.publishedCount ?? 0}
              </td>

              <td className="px-4 py-3">
                <span
                  className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${
                    author.verified
                      ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
                      : "bg-paper-100 text-ink-500 ring-paper-200"
                  }`}
                >
                  {author.verified ? "Verified" : "Unverified"}
                </span>

                <p className="mt-1 text-xs text-ink-300">
                  {author.verified
                    ? `Since ${formatDate(author.verifiedAt)}`
                    : "Not verified"}
                </p>
              </td>

              <td className="px-4 py-3 text-right">
                <Button
                  type="button"
                  variant={author.verified ? "destructive" : "outline"}
                  size="sm"
                  onClick={() => setPending(author)}
                >
                  {author.verified ? (
                    <>
                      <ShieldOff className="size-3.5" />
                      Revoke
                    </>
                  ) : (
                    <>
                      <BadgeCheck className="size-3.5" />
                      Verify
                    </>
                  )}
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const cardsView = (
    <div className="space-y-3 p-4 md:hidden">
      {authors.map((author) => (
        <article key={author._id} className="rounded-xl border border-paper-200 p-4">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-800">
              {initialsOf(author.publicName)}
            </span>

            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold text-ink-700">
                {author.publicName || "Unnamed author"}
              </p>
              <p className="truncate text-xs text-ink-300">
                {author.account?.email || "No email"}
              </p>
            </div>

            <span
              className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${
                author.verified
                  ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
                  : "bg-paper-100 text-ink-500 ring-paper-200"
              }`}
            >
              {author.verified ? "Verified" : "Unverified"}
            </span>
          </div>

          <dl className="mt-3 grid grid-cols-2 gap-2 text-xs">
            <div>
              <dt className="text-ink-300">Slug</dt>
              <dd className="truncate font-semibold text-ink-700">
                {author.slug || "No slug"}
              </dd>
            </div>

            <div>
              <dt className="text-ink-300">Published works</dt>
              <dd className="font-semibold text-ink-700">
                {author.publishedCount ?? 0}
              </dd>
            </div>
          </dl>

          <Button
            type="button"
            variant={author.verified ? "destructive" : "outline"}
            size="sm"
            className="mt-3 w-full"
            onClick={() => setPending(author)}
          >
            {author.verified ? "Revoke verification" : "Verify author"}
          </Button>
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
      title={pending?.verified ? "Revoke verification?" : "Verify this author?"}
      message={
        pending?.verified
          ? "Revoking removes access to the author studio and hides the public profile. Published works stay in the database but are not publicly visible until the author is verified again."
          : "Verifying unlocks the author studio and the public profile. It does not change the account role and does not publish any work."
      }
      confirmLabel={pending?.verified ? "Revoke verification" : "Verify author"}
      tone={pending?.verified ? "danger" : "primary"}
      loading={actioning}
      onConfirm={runVerification}
      onClose={() => {
        if (actioning) return;

        setPending(null);
      }}
    >
      <p className="mt-4 rounded-xl bg-paper-50 p-3 text-sm font-semibold text-ink-700">
        {pending?.publicName || "This author"}
      </p>
    </AdminConfirmDialog>
  );

  return (
    <div className="space-y-5">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-600">
          Author management
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink">Authors</h1>
        <p className="mt-1 text-sm text-ink-500">
          Control who can access the author studio and hold a public author profile.
        </p>
      </header>

      {filters}
      {listView}
      {confirmDialog}
    </div>
  );
};

export default AdminAuthors;



