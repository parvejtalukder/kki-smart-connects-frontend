"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BadgeCheck,
  BookOpen,
  FileText,
  LayoutDashboard,
  LogOut,
  RefreshCw,
} from "lucide-react";
import toast from "react-hot-toast";
import StudioApplications from "@/components/studio/StudioApplications";
import StudioOverview from "@/components/studio/StudioOverview";
import StudioPosts from "@/components/studio/StudioPosts";
import StudioPublished from "@/components/studio/StudioPublished";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import useAuth from "@/hooks/useAuth";
import useStudio from "@/hooks/useStudio";
import {
  formatStudioDate,
  publicAuthorPath,
  studioInitials,
} from "@/utils/studio";

const TABS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "applications", label: "Applications", icon: FileText },
  { id: "posts", label: "My posts", icon: BookOpen },
  { id: "published", label: "Published", icon: BadgeCheck },
];

const Studio = () => {
  const studio = useStudio();
  const { logOut } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("overview");

  const { author, account, counts, reload } = studio;
  const profilePath = publicAuthorPath(author?.slug);

  const tabCounts = {
    applications: counts?.applications ?? 0,
    posts: counts?.posts ?? 0,
    published: counts?.published ?? 0,
  };

  const handleSignOut = async () => {
    try {
      await logOut();
      toast.success("Signed out");
      router.replace("/login");
    } catch (error) {
      toast.error(error.message || "Could not sign out.");
    }
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-16 pt-6 sm:px-6 lg:px-8">
      <header className="rounded-3xl border border-paper-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex min-w-0 items-start gap-4">
            <Avatar className="size-20 shrink-0 border-4 border-white shadow-sm sm:size-24">
              <AvatarImage
                src={author?.photoURL || undefined}
                alt={author?.publicName || "Author"}
              />
              <AvatarFallback className="bg-royal-600 text-xl font-bold text-white">
                {studioInitials(author?.publicName)}
              </AvatarFallback>
            </Avatar>

            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-600">
                Author studio
              </p>

              <h1 className="mt-1 truncate text-2xl font-bold tracking-tight text-ink">
                {author?.publicName || "Author"}
              </h1>

              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200">
                  <BadgeCheck className="size-3.5" />
                  Verified author
                </span>

                {author?.slug ? (
                  <span className="text-xs text-ink-300">@{author.slug}</span>
                ) : null}

                <span className="text-xs text-ink-300">
                  Member since {formatStudioDate(author?.createdAt)}
                </span>
              </div>

              {author?.bio ? (
                <p className="mt-3 line-clamp-2 max-w-2xl text-sm leading-6 text-ink-500">
                  {author.bio}
                </p>
              ) : null}
            </div>
          </div>

          <div className="flex flex-wrap gap-2 lg:justify-end">
            {profilePath ? (
              <Button asChild variant="outline" size="sm">
                <Link href={profilePath}>Public profile</Link>
              </Button>
            ) : null}

            <Button asChild variant="outline" size="sm">
              <Link href="/m/profile">Edit profile</Link>
            </Button>

            <Button type="button" variant="ghost" size="sm" onClick={reload}>
              <RefreshCw className="size-3.5" />
              Refresh
            </Button>

            <Button type="button" variant="ghost" size="sm" onClick={handleSignOut}>
              <LogOut className="size-3.5" />
              Log out
            </Button>
          </div>
        </div>

        <p className="mt-3 text-xs text-ink-300">
          Signed in as {account?.displayName || author?.publicName || "author"}
          {account?.email ? ` · ${account.email}` : ""}
        </p>
      </header>

      <nav
        className="mt-5 flex gap-1 overflow-x-auto rounded-2xl border border-paper-200 bg-white p-1 shadow-sm"
        aria-label="Studio sections"
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          const count = tabCounts[tab.id];

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              aria-current={active ? "page" : undefined}
              className={`flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                active
                  ? "bg-brand-100 text-brand-900"
                  : "text-ink-500 hover:bg-paper-50 hover:text-ink-700"
              }`}
            >
              <Icon className="size-4" />
              {tab.label}

              {count > 0 ? (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                    active
                      ? "bg-white text-brand-800"
                      : "bg-paper-100 text-ink-500"
                  }`}
                >
                  {count}
                </span>
              ) : null}
            </button>
          );
        })}
      </nav>

      <section className="mt-5">
        {activeTab === "overview" ? <StudioOverview onOpenTab={setActiveTab} /> : null}
        {activeTab === "applications" ? <StudioApplications /> : null}
        {activeTab === "posts" ? <StudioPosts /> : null}
        {activeTab === "published" ? <StudioPublished /> : null}
      </section>
    </div>
  );
};

export default Studio;

