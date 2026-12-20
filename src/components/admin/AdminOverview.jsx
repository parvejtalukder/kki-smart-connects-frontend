"use client";

import Link from "next/link";
import { ArrowRight, Check, Eye, RefreshCw } from "lucide-react";
import AdminListState from "@/components/admin/AdminListState";
import AdminStatusBadge from "@/components/admin/AdminStatusBadge";
import { Button } from "@/components/ui/button";
import useAdminCounts from "@/hooks/useAdminCounts";
import useAdminResource from "@/hooks/useAdminResource";

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

const timeFormatter = new Intl.DateTimeFormat("en-US", {
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

const formatShortDate = (value) => {
  if (!value) return "Not available";

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? "Not available" : dateFormatter.format(date);
};

const formatActivityTime = (value) => {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not available";

  return `${dateFormatter.format(date)} · ${timeFormatter.format(date)}`;
};

const formatCount = (value) => Number(value || 0).toLocaleString("en-US");

const buildActivity = ({ applications, posts, authors, media }) => {
  const items = [];

  applications.forEach((application) => {
    const applicant =
      application.applicant?.displayName ||
      application.applicant?.email ||
      "An applicant";

    const title =
      application.status === "under_review"
        ? `Application from ${applicant} moved under review`
        : `New ${application.type?.toLowerCase() || "authorship"} application from ${applicant}`;

    items.push({
      id: `application-${application._id}`,
      title,
      timestamp:
        application.reviewedAt ||
        application.updatedAt ||
        application.submittedAt ||
        application.createdAt,
    });
  });

  posts.forEach((post) => {
    items.push({
      id: `post-${post._id}`,
      title:
        post.status === "published"
          ? `Published “${post.title}”`
          : `Updated draft “${post.title}”`,
      timestamp: post.publishedAt || post.updatedAt || post.createdAt,
    });
  });

  authors.forEach((author) => {
    const name =
      author.publicName || author.account?.displayName || "An author";

    items.push({
      id: `author-${author._id}`,
      title: author.verified
        ? `Verified author ${name}`
        : `Updated author record for ${name}`,
      timestamp: author.verifiedAt || author.updatedAt || author.createdAt,
    });
  });

  media.forEach((item) => {
    items.push({
      id: `media-${item._id}`,
      title: item.title
        ? `Uploaded media asset “${item.title}”`
        : "Uploaded a new media asset",
      timestamp: item.createdAt,
    });
  });

  return items
    .filter((item) => item.timestamp)
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
    .slice(0, 5);
};

const KpiSkeleton = () => (
  <span className="mt-2 block h-8 w-20 animate-pulse rounded bg-paper-100" />
);

const AdminOverview = () => {
  const counts = useAdminCounts();
  const media = useAdminResource("/media?page=1&limit=3");
  const submittedQueue = useAdminResource(
    "/admin/applications?status=submitted&page=1&limit=4"
  );
  const reviewQueue = useAdminResource(
    "/admin/applications?status=under_review&page=1&limit=4"
  );
  const recentPosts = useAdminResource("/admin/posts?page=1&limit=4");
  const recentAuthors = useAdminResource("/admin/authors?page=1&limit=3");

  const reloadAll = () => {
    counts.reload();
    media.reload();
    submittedQueue.reload();
    reviewQueue.reload();
    recentPosts.reload();
    recentAuthors.reload();
  };

  if (counts.error) {
    return (
      <div className="rounded-2xl border border-paper-200 bg-white p-6 text-center shadow-sm sm:p-8">
        <RefreshCw className="mx-auto h-10 w-10 text-ink-300" />

        <h2 className="mt-4 text-xl font-bold text-ink">
          Could not load the dashboard summary
        </h2>

        <p className="mt-2 text-sm leading-6 text-ink-500">{counts.error}</p>

        <div className="mt-6 flex justify-center">
          <Button type="button" variant="outline" size="sm" onClick={reloadAll}>
            Try again
          </Button>
        </div>
      </div>
    );
  }

  const data = counts.counts;
  const publishedPosts = data?.publishedPosts ?? 0;
  const draftPosts = data?.draftPosts ?? 0;
  const submittedApplications = data?.submitted ?? 0;
  const underReviewApplications = data?.underReview ?? 0;
  const verifiedAuthors = data?.verifiedAuthors ?? 0;
  const unverifiedAuthors = data?.unverifiedAuthors ?? 0;
  const mediaTotal = media.data?.pagination?.total ?? 0;

  const kpis = [
    {
      label: "Total Publications",
      value: publishedPosts + draftPosts,
      valueClass: "text-ink",
      detail: `${formatCount(publishedPosts)} published · ${formatCount(draftPosts)} drafts`,
      detailClass: "text-emerald-700",
      loading: counts.loading,
    },
    {
      label: "Pending Applications",
      value: submittedApplications + underReviewApplications,
      valueClass: "text-brand-700",
      detail: `${formatCount(submittedApplications)} awaiting screening`,
      detailClass: "text-ink-500",
      loading: counts.loading,
    },
    {
      label: "Verified Authors",
      value: verifiedAuthors,
      valueClass: "text-ink",
      detail: `${formatCount(unverifiedAuthors)} unverified`,
      detailClass: "text-ink-500",
      loading: counts.loading,
    },
    {
      label: "Media Assets",
      value: mediaTotal,
      valueClass: "text-ink",
      detail: media.error ? "Count unavailable" : "Shared editorial library",
      detailClass: "text-ink-500",
      loading: media.loading,
    },
  ];

  const pendingApplications = [
    ...(submittedQueue.data?.applications ?? []),
    ...(reviewQueue.data?.applications ?? []),
  ]
    .sort(
      (a, b) =>
        new Date(b.submittedAt || b.createdAt) -
        new Date(a.submittedAt || a.createdAt)
    )
    .slice(0, 5);

  const queueLoading = submittedQueue.loading || reviewQueue.loading;
  const queueError = submittedQueue.error || reviewQueue.error;
  const reloadQueue = () => {
    submittedQueue.reload();
    reviewQueue.reload();
  };

  const activityItems = buildActivity({
    applications: pendingApplications,
    posts: recentPosts.data?.posts ?? [],
    authors: recentAuthors.data?.authors ?? [],
    media: media.data?.media ?? [],
  });

  const activityLoading =
    submittedQueue.loading ||
    reviewQueue.loading ||
    recentPosts.loading ||
    recentAuthors.loading ||
    media.loading;
  const activityError =
    recentPosts.error &&
    recentAuthors.error &&
    media.error &&
    submittedQueue.error &&
    reviewQueue.error;

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-600">
            Dashboard
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink">
            Editorial Desk Overview
          </h1>
          <p className="mt-1 text-sm text-ink-500">
            Applications, authors and publications at a glance.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={reloadAll}
          disabled={counts.loading}
        >
          <RefreshCw className={`size-3.5 ${counts.loading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </header>

      <section
        aria-label="Editorial KPIs"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        {kpis.map((kpi) => (
          <article
            key={kpi.label}
            className="rounded-2xl border border-paper-200 bg-white p-5 shadow-sm"
          >
            <span className="text-xs font-semibold uppercase tracking-wide text-ink-300">
              {kpi.label}
            </span>

            {kpi.loading ? (
              <KpiSkeleton />
            ) : (
              <p
                className={`mt-2 text-2xl font-bold tracking-tight tabular-nums sm:text-3xl ${kpi.valueClass}`}
              >
                {formatCount(kpi.value)}
              </p>
            )}

            <span className={`mt-1 block text-xs leading-5 ${kpi.detailClass}`}>
              {kpi.detail}
            </span>
          </article>
        ))}
      </section>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <section
          aria-label="Pending Applications Queue"
          className="space-y-4 lg:col-span-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-ink">
              Pending Applications Queue
            </h2>

            <Link
              href="/admin/applications"
              className="inline-flex items-center gap-1 text-xs font-semibold text-royal-700 hover:underline"
            >
              Open Full Queue
              <ArrowRight className="size-3.5" />
            </Link>
          </div>

          {queueLoading ? (
            <AdminListState tone="loading" title="Loading pending applications" />
          ) : queueError ? (
            <AdminListState
              title="Could not load the pending queue"
              message={queueError}
              action={
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={reloadQueue}
                >
                  Try again
                </Button>
              }
            />
          ) : pendingApplications.length ? (
            <div className="overflow-x-auto rounded-2xl border border-paper-200 bg-white shadow-sm">
              <table className="w-full min-w-[720px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-paper-100 bg-paper-50">
                    <th
                      scope="col"
                      className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-ink-500"
                    >
                      Submission
                    </th>
                    <th
                      scope="col"
                      className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-ink-500"
                    >
                      Author
                    </th>
                    <th
                      scope="col"
                      className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-ink-500"
                    >
                      Stage
                    </th>
                    <th
                      scope="col"
                      className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-ink-500"
                    >
                      Quick Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-paper-100">
                  {pendingApplications.map((application) => {
                    const applicant =
                      application.applicant?.displayName ||
                      application.author?.publicName ||
                      "Unknown author";

                    return (
                      <tr
                        key={application._id}
                        className="hover:bg-paper-50/70"
                      >
                        <td className="px-4 py-3.5">
                          <p className="font-semibold text-ink-700">
                            {application.type || "Authorship"} submission
                          </p>
                          <p className="mt-1 text-xs text-ink-300 tabular-nums">
                            {application.postCount ?? 0}{" "}
                            {application.postCount === 1 ? "work" : "works"} ·{" "}
                            {formatShortDate(
                              application.submittedAt || application.createdAt
                            )}
                          </p>
                        </td>

                        <td className="px-4 py-3.5">
                          <p className="text-xs font-semibold text-ink-700">
                            {applicant}
                          </p>
                          <p className="mt-1 truncate text-xs text-ink-300">
                            {application.applicant?.email || "No email"}
                          </p>
                        </td>

                        <td className="px-4 py-3.5">
                          <AdminStatusBadge status={application.status} />
                        </td>

                        <td className="px-4 py-3.5 text-right">
                          <div className="inline-flex items-center gap-2">
                            <Button asChild size="sm">
                              <Link href="/admin/applications">
                                <Check className="size-3.5" />
                                Approve
                              </Link>
                            </Button>

                            <Button asChild variant="outline" size="sm">
                              <Link href="/admin/applications">
                                <Eye className="size-3.5" />
                                Read
                              </Link>
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <AdminListState
              title="No pending applications right now"
              message="New authorship submissions will appear here."
            />
          )}
        </section>

        <section
          aria-label="Recent Activity"
          className="space-y-4 lg:col-span-4"
        >
          <h2 className="text-lg font-bold text-ink">Recent Activity</h2>

          {activityLoading ? (
            <AdminListState tone="loading" title="Loading recent activity" />
          ) : activityError ? (
            <AdminListState
              title="Could not load recent activity"
              message="Editorial updates could not be loaded."
              action={
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={reloadAll}
                >
                  Try again
                </Button>
              }
            />
          ) : activityItems.length ? (
            <div className="flex flex-col divide-y divide-paper-100 rounded-2xl border border-paper-200 bg-white p-5 shadow-sm">
              {activityItems.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col gap-1 py-3 first:pt-0 last:pb-0"
                >
                  <span className="text-xs font-semibold text-ink-700">
                    {item.title}
                  </span>
                  <span className="text-xs text-ink-300 tabular-nums">
                    {formatActivityTime(item.timestamp)}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <AdminListState
              title="No recent activity yet"
              message="Editorial updates will appear here."
            />
          )}
        </section>
      </div>
    </div>
  );
};

export default AdminOverview;
