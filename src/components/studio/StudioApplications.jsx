"use client";

import { useState } from "react";
import StudioDialog from "@/components/studio/StudioDialog";
import StudioPanelState from "@/components/studio/StudioPanelState";
import StudioStatusBadge from "@/components/studio/StudioStatusBadge";
import { Button } from "@/components/ui/button";
import useStudio from "@/hooks/useStudio";
import useStudioResource from "@/hooks/useStudioResource";
import {
  formatStudioDate,
  formatStudioDateTime,
  studioStatusLabel,
} from "@/utils/studio";

const ApplicationDetail = ({ detail, onRetry }) => {
  if (detail.loading) {
    return <StudioPanelState tone="loading" title="Loading application" />;
  }

  if (detail.error) {
    return (
      <StudioPanelState
        title="Could not load this application"
        message={detail.error}
        action={
          <Button type="button" variant="outline" size="sm" onClick={onRetry}>
            Try again
          </Button>
        }
      />
    );
  }

  if (!detail.data) {
    return null;
  }

  const { application, posts = [] } = detail.data;

  return (
    <div className="flex flex-col gap-5">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-600">
        Application #{String(application._id)}
      </p>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">
            {application.type} submission
          </p>

          <h3 className="mt-1 text-lg font-bold text-ink">
            {studioStatusLabel(application.status)}
          </h3>
        </div>

        <StudioStatusBadge status={application.status} />
      </div>

      <section className="rounded-xl border border-paper-200 bg-paper-50 p-4">
        <h4 className="text-xs font-semibold uppercase tracking-wide text-ink-300">
          Review
        </h4>

        <dl className="mt-3 grid gap-3 sm:grid-cols-2">
          <div>
            <dt className="text-xs text-ink-300">Submitted</dt>
            <dd className="mt-1 text-xs font-semibold tabular-nums text-ink-700">
              {formatStudioDateTime(application.submittedAt)}
            </dd>
          </div>

          <div>
            <dt className="text-xs text-ink-300">Reviewed</dt>
            <dd className="mt-1 text-xs font-semibold tabular-nums text-ink-700">
              {application.reviewedAt
                ? formatStudioDateTime(application.reviewedAt)
                : "Not reviewed yet"}
            </dd>
          </div>

          <div>
            <dt className="text-xs text-ink-300">Works in this application</dt>
            <dd className="mt-1 text-xs font-semibold tabular-nums text-ink-700">
              {application.postCount ?? posts.length}
            </dd>
          </div>

          <div>
            <dt className="text-xs text-ink-300">Last update</dt>
            <dd className="mt-1 text-xs font-semibold tabular-nums text-ink-700">
              {formatStudioDate(application.updatedAt)}
            </dd>
          </div>
        </dl>
      </section>

      {application.reviewNote ? (
        <div className="rounded-xl border border-paper-200 bg-paper-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-300">
            Editorial Note
            {application.reviewedAt
              ? ` · ${formatStudioDate(application.reviewedAt)}`
              : ""}
          </p>

          <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-ink-700">
            {application.reviewNote}
          </p>
        </div>
      ) : (
        <p className="rounded-xl border border-paper-200 bg-paper-50 p-4 text-sm text-ink-500">
          No editorial note recorded yet.
        </p>
      )}

      <section className="flex flex-col gap-3">
        <h4 className="text-xs font-semibold uppercase tracking-wide text-ink-300">
          Submitted writing
        </h4>

        {posts.length === 0 ? (
          <p className="text-sm text-ink-500">
            No writing is attached to this application.
          </p>
        ) : (
          posts.map((post) => (
            <article
              key={post._id}
              className="flex flex-col gap-3 rounded-xl border border-paper-200 bg-white p-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h5 className="text-sm font-bold text-ink-700">{post.title}</h5>

                  <p className="mt-1 text-xs text-ink-300">
                    Theme: {post.theme || "Not set"} · {post.category} ·{" "}
                    {post.wordCount ?? 0} words
                  </p>
                </div>

                <StudioStatusBadge status={post.status} />
              </div>

              <div
                className={`max-h-72 overflow-y-auto whitespace-pre-wrap break-words rounded-lg border border-paper-100 bg-paper-50 p-4 text-sm leading-6 text-ink-700 ${
                  post.category === "Poem" ? "italic" : ""
                }`}
              >
                {post.content}
              </div>
            </article>
          ))
        )}
      </section>
    </div>
  );
};

const StudioApplications = () => {
  const { applications = [] } = useStudio();
  const [selectedId, setSelectedId] = useState("");

  const selectedApplication = selectedId
    ? applications.find(
        (application) => String(application._id) === String(selectedId)
      )
    : null;

  const detail = useStudioResource(
    selectedId ? `/author/applications/${selectedId}` : null
  );

  const closeDetail = () => setSelectedId("");

  if (!applications.length) {
    return (
      <StudioPanelState
        title="No applications yet"
        message="Your authorship applications will appear here once submitted."
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto rounded-2xl border border-paper-200 bg-white shadow-sm">
        <table className="w-full min-w-[680px] border-collapse text-left">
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
                Submitted
              </th>
              <th
                scope="col"
                className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-ink-500"
              >
                Works
              </th>
              <th
                scope="col"
                className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-ink-500"
              >
                Status
              </th>
              <th
                scope="col"
                className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-ink-500"
              >
                Action
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-paper-100">
            {applications.map((application) => (
              <tr key={application._id} className="hover:bg-paper-50/70">
                <td className="px-4 py-3.5">
                  <p className="font-semibold text-ink-700">
                    {application.type} submission
                  </p>

                  <p className="mt-0.5 text-xs text-ink-300 tabular-nums">
                    #{String(application._id)}
                  </p>
                </td>

                <td className="whitespace-nowrap px-4 py-3.5 text-xs text-ink-500 tabular-nums">
                  {formatStudioDate(application.submittedAt)}
                </td>

                <td className="px-4 py-3.5 text-xs text-ink-500 tabular-nums">
                  {application.postCount ?? 0}
                </td>

                <td className="px-4 py-3.5">
                  <StudioStatusBadge status={application.status} />
                </td>

                <td className="px-4 py-3.5 text-right">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedId(application._id)}
                  >
                    Inspect
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <StudioDialog
        open={Boolean(selectedId)}
        onClose={closeDetail}
        title={
          detail.data?.application?.type
            ? `${detail.data.application.type} Submission`
            : "Application"
        }
        description={
          selectedApplication
            ? `${studioStatusLabel(selectedApplication.status)} · submitted ${formatStudioDate(
                selectedApplication.submittedAt
              )}`
            : "Read-only application details"
        }
        size="lg"
        footer={
          <Button type="button" variant="outline" onClick={closeDetail}>
            Close
          </Button>
        }
      >
        <ApplicationDetail detail={detail} onRetry={detail.reload} />
      </StudioDialog>
    </div>
  );
};

export default StudioApplications;
