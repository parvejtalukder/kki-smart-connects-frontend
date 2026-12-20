"use client";

import Link from "next/link";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

const AuthorErrorState = ({ reset }) => (
  <div className="mx-auto flex min-h-[60vh] max-w-xl items-center px-4 py-10">
    <div className="w-full rounded-3xl border border-paper-200 bg-white p-6 text-center shadow-sm sm:p-8">
      <RefreshCw className="mx-auto h-10 w-10 text-ink-300" />

      <h1 className="mt-4 text-xl font-bold text-ink">
        This page could not be loaded
      </h1>

      <p className="mt-2 text-sm leading-6 text-ink-500">
        The author directory is temporarily unavailable. Please try again in a
        moment.
      </p>

      <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
        <Button type="button" size="sm" onClick={() => reset()}>
          Try again
        </Button>

        <Button asChild variant="outline" size="sm">
          <Link href="/">Back to home</Link>
        </Button>
      </div>
    </div>
  </div>
);

export default AuthorErrorState;
