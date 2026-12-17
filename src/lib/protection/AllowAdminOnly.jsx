"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LoaderCircle, ShieldAlert } from "lucide-react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import useAuth from "@/hooks/useAuth";

const AllowAdminOnly = ({ children }) => {
  const { user, loading, logOut } = useAuth();
  const router = useRouter();
  const hasRedirected = useRef(false);

  useEffect(() => {
    if (loading || user || hasRedirected.current) return;

    hasRedirected.current = true;
    toast.error("Sign in to continue");
    router.replace("/login");
  }, [loading, user, router]);

  const handleSignOut = async () => {
    try {
      await logOut();
      toast.success("Signed out");
      router.replace("/login");
    } catch (error) {
      toast.error(error.message || "Could not sign out.");
    }
  };

  if (loading || !user) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-paper px-4">
        <div className="flex items-center gap-2 text-sm text-ink-500">
          <LoaderCircle className="h-4 w-4 animate-spin text-brand-500" />
          Checking your access...
        </div>
      </div>
    );
  }

  if (user?.dbUser?.role !== "admin") {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-paper px-4">
        <div className="w-full max-w-md rounded-2xl border border-paper-200 bg-white p-6 text-center shadow-sm sm:p-8">
          <ShieldAlert className="mx-auto h-10 w-10 text-red-500" />

          <h1 className="mt-4 text-xl font-bold text-ink">
            Administrator access required
          </h1>

          <p className="mt-2 text-sm leading-6 text-ink-500">
            This dashboard is limited to KKI administrators. If you believe this is
            a mistake, contact the editorial team.
          </p>

          <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
            <Button asChild variant="outline" size="sm">
              <Link href="/">Back to home</Link>
            </Button>

            <Button type="button" size="sm" onClick={handleSignOut}>
              Sign out
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return children;
};

export default AllowAdminOnly;
