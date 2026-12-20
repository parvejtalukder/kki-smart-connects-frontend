"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import KKILoader from "@/components/KKILoader";
import { StudioContext } from "@/context/studio/StudioContext";
import useAuth from "@/hooks/useAuth";
import useStudioResource from "@/hooks/useStudioResource";

const ACCESS_STATUSES = [403, 404];

const CenteredState = ({ children }) => (
  <div className="flex min-h-[60vh] items-center justify-center px-4 py-10">
    {children}
  </div>
);

const LoadingState = () => (
  <CenteredState>
    <KKILoader
      variant="inline"
      size={48}
      label="Checking your author access"
      message="Checking your author access..."
    />
  </CenteredState>
);

const AllowVerifiedAuthor = ({ children }) => {
  const { user, loading, logOut } = useAuth();
  const router = useRouter();
  const hasRedirected = useRef(false);
  const isAdmin =
    user?.role === "admin" || user?.dbUser?.role === "admin";

  const studio = useStudioResource(user && !isAdmin ? "/author/studio" : null);

  useEffect(() => {
    if (loading || user || hasRedirected.current) return;

    hasRedirected.current = true;
    toast.error("Sign in to continue");
    router.replace("/login");
  }, [loading, user, router]);

  useEffect(() => {
    if (loading || !user || !isAdmin || hasRedirected.current) return;

    hasRedirected.current = true;
    router.replace("/admin");
  }, [loading, user, isAdmin, router]);

  useEffect(() => {
    if (studio.status !== 401 || hasRedirected.current) return;

    hasRedirected.current = true;
    toast.error("Your session expired. Please sign in again.");
    router.replace("/login");
  }, [studio.status, router]);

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
    return <LoadingState />;
  }

  if (isAdmin) {
    return (
      <CenteredState>
        <KKILoader
          variant="inline"
          size={48}
          label="Redirecting to the admin dashboard"
          message="Redirecting to the admin dashboard..."
        />
      </CenteredState>
    );
  }

  if (studio.loading || studio.status === 401) {
    return <LoadingState />;
  }

  if (studio.error) {
    const isAccessError = ACCESS_STATUSES.includes(studio.status);

    return (
      <CenteredState>
        <div className="w-full max-w-lg rounded-3xl border border-paper-200 bg-white p-6 text-center shadow-sm sm:p-8">
          {isAccessError ? (
            <>
              <Lock className="mx-auto h-10 w-10 text-brand-500" />

              <h1 className="mt-4 text-xl font-bold text-ink">
                Author studio access required
              </h1>

              <p className="mt-2 text-sm leading-6 text-ink-500">
                The studio is available to verified KKI authors. If you have submitted
                an authorship application, the editorial team is still reviewing it —
                studio access opens once your application is approved.
              </p>

              <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
                <Button asChild variant="outline" size="sm">
                  <Link href="/m/profile">Go to my profile</Link>
                </Button>

                <Button asChild size="sm">
                  <Link href="/">Back to home</Link>
                </Button>
              </div>

              <button
                type="button"
                onClick={handleSignOut}
                className="mt-4 text-xs font-semibold text-ink-300 underline underline-offset-2 transition hover:text-ink-500"
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <RefreshCw className="mx-auto h-10 w-10 text-ink-300" />

              <h1 className="mt-4 text-xl font-bold text-ink">
                Could not load your studio
              </h1>

              <p className="mt-2 text-sm leading-6 text-ink-500">{studio.error}</p>

              <div className="mt-6 flex justify-center">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={studio.reload}
                >
                  Try again
                </Button>
              </div>
            </>
          )}
        </div>
      </CenteredState>
    );
  }

  if (!studio.data) {
    return <LoadingState />;
  }

  if (studio.data.author?.verified !== true) {
    return (
      <CenteredState>
        <div className="w-full max-w-lg rounded-3xl border border-paper-200 bg-white p-6 text-center shadow-sm sm:p-8">
          <Lock className="mx-auto h-10 w-10 text-brand-500" />

          <h1 className="mt-4 text-xl font-bold text-ink">
            Author verification required
          </h1>

          <p className="mt-2 text-sm leading-6 text-ink-500">
            Your author account is not verified yet. The author studio opens after your
            application is approved by the editorial team.
          </p>

          <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
            <Button asChild variant="outline" size="sm">
              <Link href="/m/profile">Go to my profile</Link>
            </Button>

            <Button asChild size="sm">
              <Link href="/">Back to home</Link>
            </Button>
          </div>
        </div>
      </CenteredState>
    );
  }

  return (
    <StudioContext.Provider value={{ ...studio.data, reload: studio.reload }}>
      {children}
    </StudioContext.Provider>
  );
};

export default AllowVerifiedAuthor;
