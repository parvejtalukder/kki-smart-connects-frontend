import Link from "next/link";
import { FileQuestion } from "lucide-react";
import { Button } from "@/components/ui/button";

const ArticleNotFound = () => (
  <div className="mx-auto flex min-h-[60vh] max-w-xl items-center px-4 py-10">
    <div className="w-full rounded-3xl border border-paper-200 bg-white p-6 text-center shadow-sm sm:p-8">
      <FileQuestion className="mx-auto h-10 w-10 text-ink-300" />

      <h1 className="mt-4 text-xl font-bold text-ink">Article not found</h1>

      <p className="mt-2 text-sm leading-6 text-ink-500">
        This publication may have been unpublished or is not available.
      </p>

      <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
        <Button asChild size="sm">
          <Link href="/m">Back to the magazine</Link>
        </Button>

        <Button asChild variant="outline" size="sm">
          <Link href="/m/authors">Browse authors</Link>
        </Button>
      </div>
    </div>
  </div>
);

export default ArticleNotFound;
