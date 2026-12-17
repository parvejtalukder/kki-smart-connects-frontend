"use client";

import { ArrowRight } from "lucide-react";
import StudioStatusBadge from "@/components/studio/StudioStatusBadge";
import useStudio from "@/hooks/useStudio";
import { formatStudioDate, previewText } from "@/utils/studio";

const InfoItem = ({ label, value }) => (
  <div>
    <dt className="text-xs text-ink-300">{label}</dt>
    <dd className="mt-0.5 break-words text-sm font-semibold text-ink-700">
      {value}
    </dd>
  </div>
);

const StudioOverview = ({ onOpenTab }) => {
  const { author, account, applications, posts, counts } = useStudio();

  const recentApplications = applications.slice(0, 3);
  const recentPosts = posts.slice(0, 3);

  const stats = [
    { label: "Applications", value: counts?.applications ?? 0, tab: "applications" },
    { label: "Total works", value: counts?.posts ?? 0, tab: "posts" },
    { label: "Drafts", value: counts?.drafts ?? 0, tab: "posts" },
    { label: "Published", value: counts?.published ?? 0, tab: "published" },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((stat) => (
          <button
            key={stat.label}
            type="button"
            onClick={() => onOpenTab(stat.tab)}
            className="rounded-2xl border border-paper-200 bg-white p-4 text-left shadow-sm transition hover:border-brand-200 hover:bg-brand-50/40 sm:p-5"
          >
            <span className="text-xs font-semibold uppercase tracking-wide text-ink-300">
              {stat.label}
            </span>
            <span className="mt-2 block text-2xl font-bold text-ink">
              {stat.value}
            </span>
          </button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-2xl border border-paper-200 bg-white p-4 shadow-sm sm:p-5">
          <header className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-ink">Recent applications</h2>

            {applications.length > 0 ? (
              <button
                type="button"
                onClick={() => onOpenTab("applications")}
                className="inline-flex items-center gap-1 text-xs font-semibold text-royal-700 hover:underline"
              >
                View all
                <ArrowRight className="size-3.5" />
              </button>
            ) : null}
          </header>

          {recentApplications.length === 0 ? (
            <p className="mt-3 rounded-xl border border-dashed border-paper-200 bg-paper-50 px-4 py-8 text-center text-sm text-ink-300">
              No applications yet.
            </p>
          ) : (
            <ul className="mt-3 space-y-3">
              {recentApplications.map((application) => (
                <li
                  key={application._id}
                  className="rounded-xl border border-paper-100 p-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-ink-700">
                      {application.type} submission
                    </p>
                    <StudioStatusBadge status={application.status} />
                  </div>

                  <p className="mt-1 text-xs text-ink-300">
                    Submitted {formatStudioDate(application.submittedAt)}
                  </p>

                  {application.reviewNote ? (
                    <p className="mt-2 line-clamp-2 text-xs leading-5 text-ink-500">
                      {application.reviewNote}
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-paper-200 bg-white p-4 shadow-sm sm:p-5">
          <header className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-ink">Recent works</h2>

            {posts.length > 0 ? (
              <button
                type="button"
                onClick={() => onOpenTab("posts")}
                className="inline-flex items-center gap-1 text-xs font-semibold text-royal-700 hover:underline"
              >
                View all
                <ArrowRight className="size-3.5" />
              </button>
            ) : null}
          </header>

          {recentPosts.length === 0 ? (
            <p className="mt-3 rounded-xl border border-dashed border-paper-200 bg-paper-50 px-4 py-8 text-center text-sm text-ink-300">
              No works yet.
            </p>
          ) : (
            <ul className="mt-3 space-y-3">
              {recentPosts.map((post) => (
                <li
                  key={post._id}
                  className="rounded-xl border border-paper-100 p-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-ink-700">{post.title}</p>
                    <StudioStatusBadge status={post.status} />
                  </div>

                  <p className="mt-1 text-xs text-ink-300">
                    {post.category} ·{" "}
                    {formatStudioDate(post.publishedAt || post.createdAt)}
                  </p>

                  <p className="mt-2 line-clamp-2 text-xs leading-5 text-ink-500">
                    {previewText(post.content, 120)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="rounded-2xl border border-paper-200 bg-white p-4 shadow-sm sm:p-5">
        <h2 className="text-sm font-bold text-ink">Author details</h2>

        <dl className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <InfoItem
            label="Verified since"
            value={formatStudioDate(author?.verifiedAt)}
          />
          <InfoItem label="Member since" value={formatStudioDate(author?.createdAt)} />
          <InfoItem label="Language" value={account?.language || "Not set"} />
          <InfoItem label="Account email" value={account?.email || "Not set"} />
        </dl>

        {author?.bio ? (
          <p className="mt-4 rounded-xl bg-paper-50 p-3 text-sm leading-6 text-ink-500">
            {author.bio}
          </p>
        ) : null}
      </section>
    </div>
  );
};

export default StudioOverview;

