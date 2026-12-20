"use client";

import { useEffect, useState } from "react";
import useAuth from "@/hooks/useAuth";
import { LogInIcon, LogOutIcon, Menu, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import toast from "react-hot-toast";

const navlinks = [
  { label: "Home", href: "/" },
  { label: "Magazine", href: "/m" },
  { label: "Smart Connects", href: "/chat" },
  { label: "My KKI", href: "/m/profile" },
];

const Header = () => {
  const { user, logOut, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  useEffect(() => {
    if (!menuOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") setMenuOpen(false);
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [menuOpen]);

  const handleLogOut = async () => {
    closeMenu();

    try {
      await logOut();
      toast.success("Logged Out!");
      router.push("/login");
    } catch (error) {
      toast.error("Failed to log out!");
      console.error("Logout error:", error);
    }
  };

  const isActive = (href) => pathname === href;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-paper-200/80 bg-paper-50/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2.5 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-14 w-12 items-center justify-center">
            <Image
              src="/media/kki.webp"
              width={300}
              height={300}
              alt="Kavya Kishor International"
              className="h-full w-full object-contain"
            />
          </div>

          <div className="hidden leading-tight sm:block">
            <p className="text-base font-bold tracking-tight text-ink">
              Kavya Kishor International
            </p>
            <p className="text-xs text-ink-500">
              Connect. Communicate. Collaborate.
            </p>
          </div>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {navlinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isActive(link.href) ? "page" : undefined}
              className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                isActive(link.href)
                  ? "bg-brand-100 text-brand-900"
                  : "text-ink-700 hover:bg-brand-100/70 hover:text-brand-900"
              }`}
            >
              {link.label}
            </Link>
          ))}

          {loading ? (
            <span
              aria-hidden="true"
              className="inline-flex h-9 w-24 animate-pulse rounded-lg bg-paper-200/70"
            />
          ) : user ? (
            <button
              type="button"
              onClick={handleLogOut}
              className="inline-flex items-center gap-2 rounded-lg bg-royal-600 px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-royal-700"
            >
              <LogOutIcon size={16} />
              Log Out
            </button>
          ) : (
            <button
              type="button"
              onClick={() => router.push("/login")}
              className="inline-flex items-center gap-2 rounded-lg bg-royal-600 px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-royal-700"
            >
              <LogInIcon size={16} />
              Log In
            </button>
          )}
        </nav>

        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-expanded={menuOpen}
          aria-controls="mobile-nav"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          className="inline-flex size-10 items-center justify-center rounded-lg border border-paper-200 bg-white text-ink-700 transition hover:bg-brand-50 md:hidden"
        >
          {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {menuOpen ? (
        <nav
          id="mobile-nav"
          aria-label="Mobile"
          className="border-t border-paper-100 bg-white px-4 py-3 md:hidden"
        >
          <ul className="flex flex-col gap-1">
            {navlinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={closeMenu}
                  aria-current={isActive(link.href) ? "page" : undefined}
                  className={`block rounded-lg px-3 py-2.5 text-sm font-semibold transition ${
                    isActive(link.href)
                      ? "bg-brand-100 text-brand-900"
                      : "text-ink-700 hover:bg-paper-50"
                  }`}
                >
                  {link.label}
                </Link>
              </li>
            ))}

            <li className="pt-2">
              {loading ? (
                <span
                  aria-hidden="true"
                  className="block h-10 w-full animate-pulse rounded-lg bg-paper-100"
                />
              ) : user ? (
                <button
                  type="button"
                  onClick={handleLogOut}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-royal-600 px-3.5 py-2.5 text-sm font-semibold text-white transition hover:bg-royal-700"
                >
                  <LogOutIcon size={16} />
                  Log Out
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    closeMenu();
                    router.push("/login");
                  }}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-royal-600 px-3.5 py-2.5 text-sm font-semibold text-white transition hover:bg-royal-700"
                >
                  <LogInIcon size={16} />
                  Log In
                </button>
              )}
            </li>
          </ul>
        </nav>
      ) : null}
    </header>
  );
};

export default Header;