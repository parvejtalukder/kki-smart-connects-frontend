"use client";

import { useState } from "react";
import { Eye } from "lucide-react";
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

const InfoRow = ({ label, value }) => (
  <div>
    <dt className="text-xs text-ink-300">{label}</dt>
    <dd className="mt-0.5 break-words font-semibold text-ink-700">{value}</dd>
  </div>
);

const ApplicationDetail = ({ data, loading, error, onRetry }) => {
  if (loading) {
    return <StudioPanelState tone="loading" title="Loading application" />;
  }

  if (error) {
    return (
      <StudioPanelState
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

  const { application, posts } = data;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-600">
            {application.type} submission
          </p>
          <h3 className="mt-1 text-lg font-bold text-ink">
            {studioStatusLabel(application.status)}
          </h3>
        </div>

        <StudioStatusBadge status={application.status} />
      </div>

      <section className="rounded-xl border border-paper-200 p-4">
        <h4 className="text-xs font-bold uppercase tracking-wide text-ink-300">
          Review
        </h4>

        <dl className="mt-3 grid gap-3 sm:grid-cols-2">
          <InfoRow
            label="Submitted"
            value={formatStudioDateTime(application.submittedAt)}
          />
          <InfoRow
            label="Reviewed"
            value={
              application.reviewedAt
                ? formatStudioDateTime(application.reviewedAt)
                : "Not reviewed yet"
            }
          />
          <InfoRow
            label="Works in this application"
            value={application.postCount ?? 0}
          />
          <InfoRow
            label="Last update"
            value={formatStudioDate(application.updatedAt)}
          />
        </dl>

        <div className="mt-3">
          <InfoRow
            label="Editorial note"
            value={application.reviewNote || "No note recorded"}
          />
        </div>
      </section>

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

                  <StudioStatusBadge status={post.status} />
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

const StudioApplications = () => {
  const { applications } = useStudio();
  const [selectedId, setSelectedId] = useState("");

  const detail = useStudioResource(
    selectedId ? `/author/applications/${selectedId}` : null
  );

  const closeDetail = () => setSelectedId("");

  return (
    <div className="space-y-4">
      <header>
        <h2 className="text-lg font-bold text-ink">Applications</h2>
        <p className="mt-1 text-sm text-ink-500">
          Track your authorship applications and read the editorial notes.
        </p>
      </header>

      {applications.length === 0 ? (
        <StudioPanelState
          title="No applications yet"
          message="Your authorship applications will appear here once submitted."
        />
      ) : (
        <div className="space-y-3">
          {applications.map((application) => (
            <article
              key={application._id}
              className="rounded-2xl border border-paper-200 bg-white p-4 shadow-sm sm:p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-ink">
                    {application.type} submission
                  </p>
                  <p className="mt-1 text-xs text-ink-300">
                    Submitted {formatStudioDate(application.submittedAt)} ·{" "}
                    {application.postCount ?? 0}{" "}
                    {application.postCount === 1 ? "work" : "works"}
                  </p>
                </div>

                <StudioStatusBadge status={application.status} />
              </div>

              <dl className="mt-3 grid gap-2 text-xs sm:grid-cols-2">
                <div>
                  <dt className="text-ink-300">Reviewed</dt>
                  <dd className="font-semibold text-ink-700">
                    {application.reviewedAt
                      ? formatStudioDate(application.reviewedAt)
                      : "Not reviewed yet"}
                  </dd>
                </div>

                <div>
                  <dt className="text-ink-300">Last update</dt>
                  <dd className="font-semibold text-ink-700">
                    {formatStudioDate(application.updatedAt)}
                  </dd>
                </div>
              </dl>

              {application.reviewNote ? (
                <p className="mt-3 rounded-xl bg-paper-50 p-3 text-sm leading-6 text-ink-500">
                  {application.reviewNote}
                </p>
              ) : null}

              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-3"
                onClick={() => setSelectedId(application._id)}
              >
                <Eye className="size-3.5" />
                View application
              </Button>
            </article>
          ))}
        </div>
      )}

      <StudioDialog
        open={Boolean(selectedId)}
        onClose={closeDetail}
        title="Application details"
        description={
          detail.data?.application
            ? `${detail.data.application.type} · submitted ${formatStudioDate(
                detail.data.application.submittedAt
              )}`
            : "Loading application details"
        }
        size="xl"
        footer={
          <Button type="button" variant="outline" onClick={closeDetail}>
            Close
          </Button>
        }
      >
        <ApplicationDetail
          data={detail.data}
          loading={detail.loading}
          error={detail.error}
          onRetry={detail.reload}
        />
      </StudioDialog>
    </div>
  );
};

export default StudioApplications;

