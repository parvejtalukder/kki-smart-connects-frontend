"use client";

import Link from "next/link";
import { ArrowRight, RefreshCw } from "lucide-react";
import AdminListState from "@/components/admin/AdminListState";
import { Button } from "@/components/ui/button";
import useAdminCounts from "@/hooks/useAdminCounts";

const TONES = {
  brand: "bg-brand-50 text-brand-700",
  peri: "bg-peri-50 text-peri-800",
  royal: "bg-royal-50 text-royal-700",
  red: "bg-red-50 text-red-700",
  emerald: "bg-emerald-50 text-emerald-700",
  ink: "bg-paper-100 text-ink-500",
};

const StatCard = ({ label, value, href, tone }) => (
  <Link
    href={href}
    className="group rounded-2xl border border-paper-200 bg-white p-4 shadow-sm transition hover:border-brand-200 hover:bg-brand-50/40 sm:p-5"
  >
    <p className="text-xs font-semibold uppercase tracking-wide text-ink-300">
      {label}
    </p>

    <div className="mt-2 flex items-end justify-between gap-2">
      <span className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
        {value}
      </span>

      <span
        className={`flex size-8 items-center justify-center rounded-full ${
          TONES[tone] ?? TONES.ink
        }`}
      >
        <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
      </span>
    </div>
  </Link>
);

const AdminOverview = () => {
  const { counts, loading, error, reload } = useAdminCounts();

  const waiting = (counts?.submitted ?? 0) + (counts?.underReview ?? 0);

  const loadingView = (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {Array.from({ length: 9 }).map((_, index) => (
        <div
          key={index}
          className="animate-pulse rounded-2xl border border-paper-200 bg-white p-5"
        >
          <div className="h-3 w-2/3 rounded bg-paper-100" />
          <div className="mt-3 h-7 w-1/3 rounded bg-paper-100" />
        </div>
      ))}
    </div>
  );

  const errorView = (
    <AdminListState
      title="Could not load the dashboard summary"
      message={error}
      action={
        <Button type="button" variant="outline" size="sm" onClick={reload}>
          Try again
        </Button>
      }
    />
  );

  const statsView = (
    <div className="space-y-6">
      {waiting > 0 ? (
        <Link
          href="/admin/applications"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-brand-200 bg-brand-50/70 px-4 py-3 text-sm font-semibold text-brand-900 transition hover:bg-brand-100"
        >
          <span>
            {waiting} {waiting === 1 ? "application needs" : "applications need"}{" "}
            review
          </span>

          <span className="inline-flex items-center gap-1 text-xs font-bold">
            Open queue
            <ArrowRight className="size-3.5" />
          </span>
        </Link>
      ) : null}

      <section>
        <h2 className="mb-3 text-sm font-bold text-ink">Applications</h2>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          <StatCard
            label="Total"
            value={counts?.applications ?? 0}
            href="/admin/applications"
            tone="brand"
          />
          <StatCard
            label="Submitted"
            value={counts?.submitted ?? 0}
            href="/admin/applications"
            tone="brand"
          />
          <StatCard
            label="Under review"
            value={counts?.underReview ?? 0}
            href="/admin/applications"
            tone="peri"
          />
          <StatCard
            label="Approved"
            value={counts?.approved ?? 0}
            href="/admin/applications"
            tone="royal"
          />
          <StatCard
            label="Rejected"
            value={counts?.rejected ?? 0}
            href="/admin/applications"
            tone="red"
          />
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-sm font-bold text-ink">Authors</h2>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          <StatCard
            label="Verified"
            value={counts?.verifiedAuthors ?? 0}
            href="/admin/authors"
            tone="emerald"
          />
          <StatCard
            label="Unverified"
            value={counts?.unverifiedAuthors ?? 0}
            href="/admin/authors"
            tone="ink"
          />
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-sm font-bold text-ink">Publications</h2>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          <StatCard
            label="Published"
            value={counts?.publishedPosts ?? 0}
            href="/admin/publications"
            tone="royal"
          />
          <StatCard
            label="Drafts"
            value={counts?.draftPosts ?? 0}
            href="/admin/publications"
            tone="ink"
          />
        </div>
      </section>

      <p className="text-xs leading-5 text-ink-300">
        Counts come from the applications, authors and publications list totals.
      </p>
    </div>
  );

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-600">
            Dashboard
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink">
            Overview
          </h1>
          <p className="mt-1 text-sm text-ink-500">
            Applications, authors and publications at a glance.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={reload}
          disabled={loading}
        >
          <RefreshCw className={`size-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </header>

      {loading ? loadingView : error ? errorView : statsView}
    </div>
  );
};

export default AdminOverview;

