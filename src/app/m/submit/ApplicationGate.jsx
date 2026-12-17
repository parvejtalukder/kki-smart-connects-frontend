"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LoaderCircle, RefreshCw } from "lucide-react";
import Submit from "./Submit";
import { Button } from "@/components/ui/button";
import useApplicationStatus from "@/hooks/useApplicationStatus";
import useAuth from "@/hooks/useAuth";
import {
  APPLICATION_STATUS_COPY,
  getApplicationViewState,
} from "@/utils/applicationStatus";
import {
  STUDIO_STATUS_TONES,
  formatStudioDate,
  studioStatusLabel,
} from "@/utils/studio";

const PageShell = ({ children }) => (
  <main className="min-h-screen bg-paper p-3 sm:p-6 lg:p-10">
    <div className="mx-auto max-w-3xl">{children}</div>
  </main>
);

const LoadingCard = ({ label }) => (
  <div className="flex items-center justify-center gap-2 rounded-3xl border border-paper-200 bg-white p-10 text-sm text-ink-500 shadow-sm">
    <LoaderCircle className="h-4 w-4 animate-spin text-brand-500" />
    {label}
  </div>
);

const InfoRow = ({ label, value }) => (
  <div>
    <dt className="text-xs font-semibold uppercase tracking-wide text-ink-300">
      {label}
    </dt>
    <dd className="mt-1 text-sm font-semibold text-ink-700">{value}</dd>
  </div>
);

const ApplicationStatusPanel = ({ application, canReapply, onReapply }) => {
  const copy =
    APPLICATION_STATUS_COPY[application.status] ??
    "Application status is not available.";

  return (
    <section className="overflow-hidden rounded-3xl border border-paper-200 bg-white shadow-xl">
      <header className="border-b border-paper-200 bg-paper-50 px-5 py-6 sm:px-8">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-brand-700">
          Authorship application
        </p>

        <h1 className="mt-2 text-2xl font-black text-ink sm:text-3xl">
          Your application
        </h1>

        <p className="mt-2 text-sm leading-6 text-ink-500">{copy}</p>
      </header>

      <div className="space-y-5 px-5 py-6 sm:px-8">
        <div className="flex flex-wrap items-center gap-3">
          <span
            className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${
              STUDIO_STATUS_TONES[application.status] ??
              "bg-paper-100 text-ink-500 ring-paper-200"
            }`}
          >
            {studioStatusLabel(application.status)}
          </span>

          <span className="text-xs text-ink-300">
            Application ID: {String(application._id)}
          </span>
        </div>

        <dl className="grid gap-4 sm:grid-cols-2">
          <InfoRow label="Category" value={application.type || "Not set"} />
          <InfoRow
            label="Submitted"
            value={formatStudioDate(application.submittedAt)}
          />
          <InfoRow
            label="Last update"
            value={formatStudioDate(application.updatedAt)}
          />

          {application.reviewedAt ? (
            <InfoRow
              label="Reviewed"
              value={formatStudioDate(application.reviewedAt)}
            />
          ) : null}

          {application.postTitle ? (
            <InfoRow label="Submitted work" value={application.postTitle} />
          ) : null}
        </dl>

        {application.reviewNote ? (
          <div className="rounded-2xl border border-paper-200 bg-paper-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-ink-300">
              Editorial note
            </p>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-ink-700">
              {application.reviewNote}
            </p>
          </div>
        ) : null}

        {application.status === "approved" ? (
          <p className="rounded-2xl border border-royal-200 bg-royal-50 p-4 text-sm leading-6 text-royal-800">
            Your application has been approved. Studio access is controlled by author
            verification; contact the editorial team if the studio is not available to
            you.
          </p>
        ) : null}

        <div className="flex flex-col gap-2 sm:flex-row">
          {canReapply ? (
            <Button type="button" onClick={onReapply}>
              Submit a new application
            </Button>
          ) : null}

          <Button asChild variant="outline">
            <Link href="/m/profile">Go to my profile</Link>
          </Button>
        </div>

        {canReapply ? (
          <p className="text-xs leading-5 text-ink-300">
            Your previous application stays on record. A new submission starts a
            separate review.
          </p>
        ) : null}
      </div>
    </section>
  );
};

const ApplicationGate = () => {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const application = useApplicationStatus(Boolean(user) && !authLoading);
  const [showForm, setShowForm] = useState(false);

  const view = getApplicationViewState({
    loading: authLoading || application.loading,
    error: application.error,
    data: application.data,
  });

  useEffect(() => {
    if (view !== "redirect") return;

    router.replace("/m/studio");
  }, [view, router]);

  if (view === "redirect") {
    return (
      <PageShell>
        <LoadingCard label="Taking you to your author studio..." />
      </PageShell>
    );
  }

  if (view === "loading") {
    return (
      <PageShell>
        <LoadingCard label="Checking your application status..." />
      </PageShell>
    );
  }

  if (view === "error") {
    return (
      <PageShell>
        <section className="rounded-3xl border border-paper-200 bg-white p-6 text-center shadow-sm sm:p-8">
          <RefreshCw className="mx-auto h-10 w-10 text-ink-300" />

          <h1 className="mt-4 text-xl font-bold text-ink">
            Could not load your application
          </h1>

          <p className="mt-2 text-sm leading-6 text-ink-500">{application.error}</p>

          <div className="mt-6 flex justify-center">
            <Button type="button" variant="outline" onClick={application.reload}>
              Try again
            </Button>
          </div>
        </section>
      </PageShell>
    );
  }

  if (view === "form") {
    return <Submit />;
  }

  if (view === "reapply" && showForm) {
    return <Submit />;
  }

  return (
    <PageShell>
      <ApplicationStatusPanel
        application={application.data.application}
        canReapply={application.data.canReapply === true}
        onReapply={() => setShowForm(true)}
      />
    </PageShell>
  );
};

export default ApplicationGate;

