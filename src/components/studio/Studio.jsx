"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  ClipboardList,
  ExternalLink,
  FileText,
  LayoutDashboard,
  LogOut,
  Pencil,
  PenLine,
  RefreshCw,
} from "lucide-react";
import toast from "react-hot-toast";
import StudioApplications from "@/components/studio/StudioApplications";
import StudioOverview from "@/components/studio/StudioOverview";
import StudioPosts from "@/components/studio/StudioPosts";
import StudioPublished from "@/components/studio/StudioPublished";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import useAuth from "@/hooks/useAuth";
import useStudio from "@/hooks/useStudio";
import { publicAuthorPath, studioInitials } from "@/utils/studio";

const TABS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "applications", label: "Applications", icon: ClipboardList },
  { id: "posts", label: "My Posts", icon: FileText },
  { id: "published", label: "Published", icon: BookOpen },
];

const TAB_META = {
  overview: {
    title: "Studio Overview",
    subtitle: "Track your manuscripts, editorial review notes, and published works.",
  },
  applications: {
    title: "Applications",
    subtitle: "Follow your authorship submissions and editorial decisions.",
  },
  posts: {
    title: "My Posts",
    subtitle: "Review your drafts and submitted manuscripts.",
  },
  published: {
    title: "Published",
    subtitle: "Works published by the editorial team on your public profile.",
  },
};

const primaryButtonClass =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-royal-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-royal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600";

const iconButtonClass =
  "inline-flex size-9 items-center justify-center rounded-lg border border-paper-200 bg-white text-ink-500 transition hover:bg-paper-50 hover:text-ink-700";

const Studio = () => {
  const studio = useStudio();
  const { logOut } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("overview");

  const { author, counts, applications = [], reload } = studio;
  const profilePath = publicAuthorPath(author?.slug);
  const applicationCount = counts?.applications ?? applications.length;
  const meta = TAB_META[activeTab] ?? TAB_META.overview;

  const handleSignOut = async () => {
    try {
      await logOut();
      toast.success("Signed out");
      router.replace("/login");
    } catch (error) {
      toast.error(error.message || "Could not sign out.");
    }
  };

  const renderTabButton = (tab, mobile = false) => {
    const active = activeTab === tab.id;
    const Icon = tab.icon;

    return (
      <button
        key={tab.id}
        type="button"
        onClick={() => setActiveTab(tab.id)}
        aria-current={active ? "page" : undefined}
        className={`${
          mobile
            ? "inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-xs"
            : "flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm"
        } font-semibold transition ${
          active
            ? "bg-brand-100 text-brand-900"
            : "text-ink-700 hover:bg-paper-50"
        }`}
      >
        <span className="flex items-center gap-3">
          <Icon className="size-4 shrink-0" />
          {tab.label}
        </span>

        {tab.id === "applications" && applicationCount > 0 ? (
          <span
            className={`inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-[10px] leading-none font-semibold tabular-nums ${
              active
                ? "bg-white text-brand-800"
                : "bg-brand-100 text-brand-800"
            }`}
          >
            {applicationCount}
          </span>
        ) : null}
      </button>
    );
  };

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-16 pt-6 text-ink sm:px-6 lg:px-8">
      <div className="flex flex-col overflow-hidden rounded-2xl border border-paper-200 bg-white shadow-sm md:flex-row">
        <aside className="hidden w-72 shrink-0 flex-col justify-between border-r border-paper-200 bg-white md:flex">
          <div className="flex flex-col gap-8 p-5">
            <Link href="/m" className="flex items-center gap-3">
              <div className="flex h-11 w-9 shrink-0 items-center justify-center">
                <Image
                  src="/media/kki.webp"
                  width={120}
                  height={120}
                  alt="Kavya Kishor International"
                  className="h-full w-full object-contain"
                />
              </div>

              <div className="flex flex-col">
                <span className="text-sm font-bold text-ink">Author Studio</span>
                <span className="mt-1 text-xs text-ink-500">
                  KKI Smart Connects
                </span>
              </div>
            </Link>

            <nav
              aria-label="Author Studio Navigation"
              className="flex flex-col gap-1"
            >
              {TABS.map((tab) => renderTabButton(tab))}
            </nav>
          </div>

          <div className="flex flex-col gap-3 border-t border-paper-100 p-5">
            <div className="flex items-center gap-3">
              <Avatar className="size-10 shrink-0">
                <AvatarImage
                  src={author?.photoURL || undefined}
                  alt={author?.publicName || "Author"}
                />
                <AvatarFallback className="bg-brand-100 text-sm font-bold text-brand-800">
                  {studioInitials(author?.publicName)}
                </AvatarFallback>
              </Avatar>

              <div className="min-w-0">
                {profilePath ? (
                  <Link
                    href={profilePath}
                    className="block truncate text-xs font-semibold text-ink-700 hover:text-royal-700"
                  >
                    {author?.publicName || "Author"}
                  </Link>
                ) : (
                  <span className="block truncate text-xs font-semibold text-ink-700">
                    {author?.publicName || "Author"}
                  </span>
                )}

                <span className="block truncate text-xs text-ink-500">
                  Verified Author
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
              {profilePath ? (
                <Link
                  href={profilePath}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-royal-700 hover:underline"
                >
                  <ExternalLink className="size-3" />
                  Public profile
                </Link>
              ) : null}

              <Link
                href="/m/profile"
                className="inline-flex items-center gap-1 text-xs font-semibold text-royal-700 hover:underline"
              >
                <Pencil className="size-3" />
                Edit profile
              </Link>
            </div>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <nav
            aria-label="Author Studio Sections"
            className="flex items-center gap-1 overflow-x-auto border-b border-paper-200 bg-white px-3 py-2 md:hidden"
          >
            {TABS.map((tab) => renderTabButton(tab, true))}
          </nav>

          <header className="flex flex-col gap-4 border-b border-paper-200 bg-white px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div className="flex flex-col">
              <h1 className="text-2xl font-bold tracking-tight text-ink">
                {meta.title}
              </h1>

              <p className="mt-1 text-sm leading-6 text-ink-500">
                {meta.subtitle}
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2 self-start sm:self-auto">
              <button
                type="button"
                onClick={reload}
                aria-label="Refresh studio"
                title="Refresh studio"
                className={iconButtonClass}
              >
                <RefreshCw className="size-4" />
              </button>

              <Link href="/m/studio/new" className={primaryButtonClass}>
                <PenLine className="size-4" />
                New Submission
              </Link>
            </div>
          </header>

          <div className="flex-1 bg-paper-50 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
            {activeTab === "overview" ? <StudioOverview /> : null}
            {activeTab === "applications" ? <StudioApplications /> : null}
            {activeTab === "posts" ? <StudioPosts /> : null}
            {activeTab === "published" ? <StudioPublished /> : null}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Studio;
