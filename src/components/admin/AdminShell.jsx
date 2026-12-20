"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BookOpen,
  ClipboardList,
  ExternalLink,
  Images,
  LayoutDashboard,
  LogOut,
  Menu,
  UserRound,
  Users,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import useAdminResource from "@/hooks/useAdminResource";
import useAuth from "@/hooks/useAuth";
import { initialsOf } from "@/utils/admin";

const NAV_ITEMS = [
  { id: "overview", href: "/admin", label: "Overview", icon: LayoutDashboard },
  {
    id: "applications",
    href: "/admin/applications",
    label: "Applications",
    icon: ClipboardList,
  },
  { id: "authors", href: "/admin/authors", label: "Authors", icon: Users },
  {
    id: "publications",
    href: "/admin/publications",
    label: "Publications",
    icon: BookOpen,
  },
  { id: "media", href: "/admin/media", label: "Media Library", icon: Images },
  { id: "users", href: "/admin/users", label: "Users", icon: UserRound },
];

const isActive = (pathname, href) =>
  href === "/admin"
    ? pathname === href
    : pathname === href || pathname.startsWith(`${href}/`);

const AdminShell = ({ children }) => {
  const { user, logOut } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [navOpen, setNavOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const submittedCount = useAdminResource(
    "/admin/applications?status=submitted&page=1&limit=1"
  );
  const reviewCount = useAdminResource(
    "/admin/applications?status=under_review&page=1&limit=1"
  );

  const pendingCount =
    (submittedCount.data?.pagination?.total ?? 0) +
    (reviewCount.data?.pagination?.total ?? 0);

  const adminName =
    user?.dbUser?.displayName || user?.displayName || "Administrator";
  const adminEmail = user?.dbUser?.email || user?.email || "";

  const handleSignOut = async () => {
    if (signingOut) return;

    setSigningOut(true);

    try {
      await logOut();
      toast.success("Signed out");
      router.replace("/login");
    } catch (error) {
      toast.error(error.message || "Could not sign out.");
      setSigningOut(false);
    }
  };

  const renderNavLink = (item, onNavigate) => {
    const Icon = item.icon;
    const active = isActive(pathname, item.href);

    return (
      <Link
        key={item.href}
        href={item.href}
        onClick={onNavigate}
        aria-current={active ? "page" : undefined}
        className={`flex items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition ${
          active
            ? "bg-brand-100 text-brand-900"
            : "text-ink-700 hover:bg-paper-50"
        }`}
      >
        <span className="flex items-center gap-3">
          <Icon className="size-4 shrink-0" />
          {item.label}
        </span>

        {item.id === "applications" && pendingCount > 0 ? (
          <span
            className={`inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-[10px] leading-none font-semibold tabular-nums ${
              active
                ? "bg-white text-brand-800"
                : "bg-brand-100 text-brand-800"
            }`}
          >
            {pendingCount}
          </span>
        ) : null}
      </Link>
    );
  };

  const brandMark = (
    <div className="flex items-center gap-3">
      <div className="flex h-11 w-9 shrink-0 items-center justify-center">
        <Image
          src="/media/kki.webp"
          width={120}
          height={120}
          alt="Kavya Kishor International"
          className="h-full w-full object-contain"
        />
      </div>

      <div>
        <p className="text-sm font-bold text-ink">Editorial Admin</p>
        <p className="text-xs text-ink-500">KKI Smart Connects</p>
      </div>
    </div>
  );

  const accountSummary = (
    <div className="flex items-center gap-3">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-800">
        {initialsOf(adminName)}
      </span>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-ink-700">
          {adminName}
        </p>
        <p className="truncate text-xs text-ink-300">
          {adminEmail || "Administrator"}
        </p>
      </div>

      <button
        type="button"
        onClick={handleSignOut}
        disabled={signingOut}
        aria-label="Log out"
        title="Log out"
        className="rounded-lg border border-paper-200 p-2 text-ink-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
      >
        <LogOut className="size-4" />
      </button>
    </div>
  );

  return (
    <div className="min-h-dvh bg-paper text-ink lg:flex">
      <aside className="sticky top-0 hidden h-dvh w-72 shrink-0 flex-col border-r border-paper-200 bg-white lg:flex">
        <div className="border-b border-paper-100 px-5 py-5">{brandMark}</div>

        <div className="flex-1 overflow-y-auto px-3 py-5">
          <nav aria-label="Admin Navigation" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => renderNavLink(item))}
          </nav>
        </div>

        <div className="border-t border-paper-100 px-4 py-4">{accountSummary}</div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-paper-200 bg-paper-50/90 px-4 py-3 backdrop-blur md:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setNavOpen(true)}
              aria-label="Open admin navigation"
              className="rounded-lg border border-paper-200 bg-white p-2 text-ink-700 transition hover:bg-brand-50 lg:hidden"
            >
              <Menu className="size-5" />
            </button>

            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-600">
                Admin
              </p>
            </div>
          </div>

          <Link
            href="/m"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-paper-200 bg-white px-3 py-2 text-xs font-semibold text-ink-700 transition hover:bg-paper-50 sm:text-sm"
          >
            <ExternalLink className="size-3.5" />
            <span className="hidden sm:inline">View Public Magazine</span>
            <span className="sm:hidden">Magazine</span>
          </Link>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 md:px-6 lg:px-8">
          {children}
        </main>
      </div>

      {navOpen ? (
        <div className="fixed inset-0 z-[130] lg:hidden">
          <div
            className="absolute inset-0 bg-slate-950/50 backdrop-blur-sm"
            onMouseDown={() => setNavOpen(false)}
          />

          <aside className="absolute left-0 top-0 flex h-full w-72 max-w-[85vw] flex-col border-r border-paper-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-paper-100 px-4 py-4">
              {brandMark}

              <button
                type="button"
                onClick={() => setNavOpen(false)}
                aria-label="Close admin navigation"
                className="rounded-lg p-2 text-ink-500 transition hover:bg-paper-100"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-3 py-4">
              <nav aria-label="Admin Navigation" className="flex flex-col gap-1">
                {NAV_ITEMS.map((item) =>
                  renderNavLink(item, () => setNavOpen(false))
                )}
              </nav>
            </div>

            <div className="border-t border-paper-100 px-4 py-4">
              {accountSummary}
            </div>
          </aside>
        </div>
      ) : null}
    </div>
  );
};

export default AdminShell;
