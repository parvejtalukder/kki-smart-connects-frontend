"use client";

import { useEffect, useMemo, useState } from "react";
import { Eye, RotateCcw, Search } from "lucide-react";
import toast from "react-hot-toast";
import AdminConfirmDialog from "@/components/admin/AdminConfirmDialog";
import AdminDialog from "@/components/admin/AdminDialog";
import AdminListState from "@/components/admin/AdminListState";
import AdminPagination from "@/components/admin/AdminPagination";
import AdminStatusBadge from "@/components/admin/AdminStatusBadge";
import { Button } from "@/components/ui/button";
import useAdminResource from "@/hooks/useAdminResource";
import apiFetch from "@/utils/apiFetch";
import {
  ADMIN_PAGE_SIZE,
  APPLICATION_STATUS_OPTIONS,
  CATEGORY_OPTIONS,
  MAX_REVIEW_NOTE,
  adminFieldClass,
  adminPanelClass,
  buildAdminUrl,
  canReview,
  formatDate,
  formatDateTime,
  statusLabel,
} from "@/utils/admin";

const InfoRow = ({ label, value }) => (
  <div>
    <dt className="text-xs text-ink-300">{label}</dt>
    <dd className="mt-0.5 break-words font-semibold text-ink-700">{value}</dd>
  </div>
);

const ApplicationDetail = ({ data, loading, error, onRetry }) => {
  if (loading) {
    return <AdminListState tone="loading" title="Loading application" />;
  }

  if (error) {
    return (
      <AdminListState
        title="Could not load this application"
        message={error}
        action={
          <Button type="button" variant="outline" size="sm" onClick={onRetry}>
            Try again
          </Button>
        }
      />
    );
  }

  if (!data) {
    return null;
  }

  const { application, applicant, author, posts } = data;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-600">
            {application.type} submission
          </p>
          <h3 className="mt-1 text-lg font-bold text-ink">
            {applicant.displayName || "Applicant"}
          </h3>
        </div>

        <AdminStatusBadge status={application.status} />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <section className="rounded-xl border border-paper-200 p-4">
          <h4 className="text-xs font-bold uppercase tracking-wide text-ink-300">
            Applicant
          </h4>

          <dl className="mt-3 space-y-2 text-sm">
            <InfoRow label="Name" value={applicant.displayName || "Not set"} />
            <InfoRow label="Email" value={applicant.email || "Not set"} />
            <InfoRow label="Language" value={applicant.language || "Not set"} />
            <InfoRow label="Member since" value={formatDate(applicant.createdAt)} />
          </dl>
        </section>

        <section className="rounded-xl border border-paper-200 p-4">
          <h4 className="text-xs font-bold uppercase tracking-wide text-ink-300">
            Author profile
          </h4>

          <dl className="mt-3 space-y-2 text-sm">
            <InfoRow label="Public name" value={author.publicName || "Not set"} />
            <InfoRow label="Slug" value={author.slug || "Not set"} />
            <InfoRow
              label="Verification"
              value={author.verified ? "Verified" : "Unverified"}
            />
            <InfoRow label="Verified at" value={formatDateTime(author.verifiedAt)} />
          </dl>
        </section>

        <section className="rounded-xl border border-paper-200 p-4 sm:col-span-2">
          <h4 className="text-xs font-bold uppercase tracking-wide text-ink-300">
            Review
          </h4>

          <dl className="mt-3 grid gap-3 sm:grid-cols-2">
            <InfoRow
              label="Submitted"
              value={formatDateTime(application.submittedAt)}
            />
            <InfoRow label="Reviewed" value={formatDateTime(application.reviewedAt)} />

            <div className="sm:col-span-2">
              <InfoRow
                label="Review note"
                value={application.reviewNote || "No note recorded"}
              />
            </div>
          </dl>
        </section>
      </div>

      <section>
        <h4 className="text-xs font-bold uppercase tracking-wide text-ink-300">
          Submitted writing
        </h4>

        <div className="mt-3 space-y-3">
          {posts.length === 0 ? (
            <p className="text-sm text-ink-300">
              No writing is attached to this application.
            </p>
          ) : (
            posts.map((post) => (
              <article
                key={post._id}
                className="rounded-xl border border-paper-200 p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h5 className="text-sm font-bold text-ink">{post.title}</h5>
                    <p className="mt-0.5 text-xs text-ink-300">
                      Theme: {post.theme || "Not set"} · {post.category} ·{" "}
                      {post.wordCount ?? 0} words
                    </p>
                  </div>

                  <AdminStatusBadge status={post.status} />
                </div>

                <p className="mt-3 max-h-72 overflow-y-auto whitespace-pre-wrap break-words rounded-lg bg-paper-50 p-3 text-sm leading-6 text-ink-700">
                  {post.content}
                </p>
              </article>
            ))
          )}
        </div>
      </section>
    </div>
  );
};

const AdminApplications = () => {
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [status, setStatus] = useState("");
  const [type, setType] = useState("");
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState("");
  const [reviewStatus, setReviewStatus] = useState("");
  const [note, setNote] = useState("");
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
      buildAdminUrl("/admin/applications", {
        status,
        type,
        q: appliedSearch,
        page,
        limit: ADMIN_PAGE_SIZE,
      }),
    [status, type, appliedSearch, page]
  );

  const detailUrl = selectedId ? `/admin/applications/${selectedId}` : null;

  const list = useAdminResource(listUrl);
  const detail = useAdminResource(detailUrl);

  const applications = list.data?.applications ?? [];
  const pagination = list.data?.pagination ?? null;
  const application = detail.data?.application ?? null;

  const resetFilters = () => {
    setSearch("");
    setAppliedSearch("");
    setStatus("");
    setType("");
    setPage(1);
  };

  const changeStatusFilter = (value) => {
    setStatus(value);
    setPage(1);
  };

  const changeTypeFilter = (value) => {
    setType(value);
    setPage(1);
  };

  const openDetail = (id) => {
    setSelectedId(id);
    setReviewStatus("");
    setNote("");
  };

  const closeDetail = () => {
    if (actioning) return;

    setSelectedId("");
    setReviewStatus("");
    setNote("");
  };

  const runStatusUpdate = async (nextStatus, reviewNote = "") => {
    if (!selectedId || actioning) return;

    setActioning(true);

    try {
      const payload = { status: nextStatus };

      if (reviewNote.trim()) {
        payload.note = reviewNote.trim();
      }

      const result = await apiFetch(`/admin/applications/${selectedId}/status`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      });

      toast.success(result?.message || "Application updated.");
      setReviewStatus("");
      setNote("");
      await Promise.all([detail.reload(), list.reload()]);
    } catch (error) {
      toast.error(error.message || "Could not update this application.");
    } finally {
      setActioning(false);
    }
  };

  const filters = (
    <section className={adminPanelClass}>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <label className="relative sm:col-span-2">
          <span className="sr-only">Search applicants</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-300" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by applicant name or email"
            className={`${adminFieldClass} pl-9`}
          />
        </label>

        <select
          value={status}
          onChange={(event) => changeStatusFilter(event.target.value)}
          aria-label="Filter by status"
          className={adminFieldClass}
        >
          {APPLICATION_STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        <select
          value={type}
          onChange={(event) => changeTypeFilter(event.target.value)}
          aria-label="Filter by category"
          className={adminFieldClass}
        >
          {CATEGORY_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-ink-500">
          {pagination
            ? `${pagination.total} ${
                pagination.total === 1 ? "application" : "applications"
              }`
            : "Loading applications..."}
        </p>

        <Button type="button" variant="ghost" size="sm" onClick={resetFilters}>
          <RotateCcw className="size-3.5" />
          Reset filters
        </Button>
      </div>
    </section>
  );

  const listState = list.loading ? (
    <AdminListState tone="loading" title="Loading applications" />
  ) : list.error ? (
    <AdminListState
      title="Could not load applications"
      message={list.error}
      action={
        <Button type="button" variant="outline" size="sm" onClick={list.reload}>
          Try again
        </Button>
      }
    />
  ) : applications.length === 0 ? (
    <AdminListState
      title="No applications found"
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
      <table className="w-full min-w-[760px] text-left text-sm">
        <thead>
          <tr className="border-b border-paper-100 text-[11px] uppercase tracking-wide text-ink-300">
            <th className="px-4 py-3 font-semibold">Applicant</th>
            <th className="px-4 py-3 font-semibold">Category</th>
            <th className="px-4 py-3 font-semibold">Status</th>
            <th className="px-4 py-3 font-semibold">Submitted</th>
            <th className="px-4 py-3 font-semibold">Posts</th>
            <th className="px-4 py-3 font-semibold">Author</th>
            <th className="px-4 py-3 text-right font-semibold">Action</th>
          </tr>
        </thead>

        <tbody>
          {applications.map((item) => (
            <tr
              key={item._id}
              className="border-b border-paper-100 last:border-0 hover:bg-paper-50/70"
            >
              <td className="px-4 py-3">
                <p className="font-semibold text-ink-700">
                  {item.applicant?.displayName || "Unknown applicant"}
                </p>
                <p className="mt-0.5 text-xs text-ink-300">
                  {item.applicant?.email || "No email"}
                </p>
              </td>

              <td className="px-4 py-3 text-ink-700">{item.type}</td>

              <td className="px-4 py-3">
                <AdminStatusBadge status={item.status} />
              </td>

              <td className="px-4 py-3 text-xs text-ink-500">
                {formatDate(item.submittedAt)}
              </td>

              <td className="px-4 py-3 text-ink-700">{item.postCount ?? 0}</td>

              <td className="px-4 py-3">
                <p className="text-xs font-semibold text-ink-700">
                  {item.author?.publicName || "Not linked"}
                </p>
                <p className="text-xs text-ink-300">
                  {item.author?.verified ? "Verified" : "Unverified"}
                </p>
              </td>

              <td className="px-4 py-3 text-right">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => openDetail(item._id)}
                >
                  <Eye className="size-3.5" />
                  Review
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
      {applications.map((item) => (
        <article key={item._id} className="rounded-xl border border-paper-200 p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate font-semibold text-ink-700">
                {item.applicant?.displayName || "Unknown applicant"}
              </p>
              <p className="mt-0.5 truncate text-xs text-ink-300">
                {item.applicant?.email || "No email"}
              </p>
            </div>

            <AdminStatusBadge status={item.status} />
          </div>

          <dl className="mt-3 grid grid-cols-2 gap-2 text-xs">
            <div>
              <dt className="text-ink-300">Category</dt>
              <dd className="font-semibold text-ink-700">{item.type}</dd>
            </div>

            <div>
              <dt className="text-ink-300">Submitted</dt>
              <dd className="font-semibold text-ink-700">
                {formatDate(item.submittedAt)}
              </dd>
            </div>

            <div>
              <dt className="text-ink-300">Posts</dt>
              <dd className="font-semibold text-ink-700">{item.postCount ?? 0}</dd>
            </div>

            <div>
              <dt className="text-ink-300">Author</dt>
              <dd className="font-semibold text-ink-700">
                {item.author?.publicName || "Not linked"}
              </dd>
            </div>
          </dl>

          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-3 w-full"
            onClick={() => openDetail(item._id)}
          >
            <Eye className="size-3.5" />
            Review application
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

  const detailFooter = application ? (
    <>
      <Button
        type="button"
        variant="outline"
        onClick={closeDetail}
        disabled={actioning}
      >
        Close
      </Button>

      {canReview(application.status, "under_review") ? (
        <Button
          type="button"
          variant="secondary"
          onClick={() => runStatusUpdate("under_review")}
          disabled={actioning}
        >
          Mark under review
        </Button>
      ) : null}

      {canReview(application.status, "approved") ? (
        <Button
          type="button"
          onClick={() => {
            setReviewStatus("approved");
            setNote("");
          }}
          disabled={actioning}
        >
          Approve
        </Button>
      ) : null}

      {canReview(application.status, "rejected") ? (
        <Button
          type="button"
          variant="destructive"
          onClick={() => {
            setReviewStatus("rejected");
            setNote("");
          }}
          disabled={actioning}
        >
          Reject
        </Button>
      ) : null}
    </>
  ) : null;

  const detailDialog = (
    <AdminDialog
      open={Boolean(selectedId)}
      onClose={closeDetail}
      title="Application review"
      description={
        application
          ? `${application.type} · submitted ${formatDate(application.submittedAt)}`
          : "Loading application details"
      }
      size="xl"
      footer={detailFooter}
    >
      <ApplicationDetail
        data={detail.data}
        loading={detail.loading}
        error={detail.error}
        onRetry={detail.reload}
      />

      {application && !canReview(application.status, "under_review") ? (
        <p className="mt-4 rounded-xl bg-paper-50 p-3 text-xs leading-5 text-ink-500">
          This application is {statusLabel(application.status).toLowerCase()} and is
          final. Review actions are no longer available.
        </p>
      ) : null}
    </AdminDialog>
  );

  const confirmDialog = (
    <AdminConfirmDialog
      open={Boolean(reviewStatus)}
      title={
        reviewStatus === "approved"
          ? "Approve this application?"
          : "Reject this application?"
      }
      message={
        reviewStatus === "approved"
          ? "Approving verifies the author and unlocks the author studio and public profile. Submitted works are not published automatically."
          : "Rejecting closes this application and keeps the author unverified. The applicant can submit a new application later."
      }
      confirmLabel={
        reviewStatus === "approved" ? "Approve application" : "Reject application"
      }
      tone={reviewStatus === "approved" ? "primary" : "danger"}
      loading={actioning}
      onConfirm={() => runStatusUpdate(reviewStatus, note)}
      onClose={() => {
        if (actioning) return;

        setReviewStatus("");
        setNote("");
      }}
    >
      <label className="mt-4 block">
        <span className="mb-1 flex items-center justify-between gap-2 text-xs font-semibold text-ink-700">
          Review note (optional)
          <span className="font-normal text-ink-300">
            {note.length}/{MAX_REVIEW_NOTE}
          </span>
        </span>

        <textarea
          value={note}
          onChange={(event) => setNote(event.target.value)}
          maxLength={MAX_REVIEW_NOTE}
          rows={3}
          placeholder="Add context for the applicant (optional)."
          className="w-full resize-none rounded-xl border border-paper-200 px-3 py-2 text-sm outline-none transition focus:border-royal-400 focus:ring-2 focus:ring-royal-100"
        />
      </label>
    </AdminConfirmDialog>
  );

  return (
    <div className="space-y-5">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-600">
          Review queue
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink">
          Applications
        </h1>
        <p className="mt-1 text-sm text-ink-500">
          Review authorship applications, read the submitted writing, and record a
          decision.
        </p>
      </header>

      {filters}
      {listView}
      {detailDialog}
      {confirmDialog}
    </div>
  );
};

export default AdminApplications;




