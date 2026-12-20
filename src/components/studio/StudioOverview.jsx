"use client";

import { BookOpen, ClipboardList, Clock } from "lucide-react";
import StudioPostTable from "@/components/studio/StudioPostTable";
import useStudio from "@/hooks/useStudio";

const StudioOverview = () => {
  const { applications = [], posts = [], counts } = useStudio();

  const publishedCount =
    counts?.published ?? posts.filter((post) => post.status === "published").length;
  const reviewApplications = applications.filter((application) =>
    ["submitted", "under_review"].includes(application.status)
  );
  const inEditorialReview = applications.filter(
    (application) => application.status === "under_review"
  ).length;
  const approvedApplications = applications.filter(
    (application) => application.status === "approved"
  ).length;

  const stats = [
    {
      label: "Published Works",
      value: publishedCount,
      detail: `${posts.length} total ${posts.length === 1 ? "work" : "works"}`,
      detailClass: "text-emerald-700",
      icon: BookOpen,
      iconClass: "text-brand-500",
    },
    {
      label: "Under Review",
      value: reviewApplications.length,
      detail: `${inEditorialReview} in editorial review`,
      detailClass: "text-ink-500",
      icon: Clock,
      iconClass: "text-brand-500",
    },
    {
      label: "Applications",
      value: counts?.applications ?? applications.length,
      detail: `${approvedApplications} approved`,
      detailClass: "text-ink-500",
      icon: ClipboardList,
      iconClass: "text-ink-300",
    },
  ];

  return (
    <div className="space-y-5">
      <section
        aria-label="Author Metrics"
        className="grid grid-cols-1 gap-4 sm:grid-cols-3"
      >
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <article
              key={stat.label}
              className="flex flex-col gap-3 rounded-2xl border border-paper-200 bg-white p-5 shadow-sm"
            >
              <header className="flex items-center justify-between gap-3">
                <h2 className="text-xs font-semibold uppercase tracking-wide text-ink-300">
                  {stat.label}
                </h2>

                <Icon className={`size-5 ${stat.iconClass}`} />
              </header>

              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <p className="text-2xl font-bold tracking-tight tabular-nums text-ink sm:text-3xl">
                  {stat.value}
                </p>

                <span className={`text-xs leading-5 ${stat.detailClass}`}>
                  {stat.detail}
                </span>
              </div>
            </article>
          );
        })}
      </section>

      <StudioPostTable
        posts={posts}
        heading="Recent Submissions & Status"
        limit={5}
        emptyTitle="No submissions yet"
        emptyMessage="Your submitted writing will appear here."
      />
    </div>
  );
};

export default StudioOverview;
