import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import {
  articlePath,
  formatPublicDate,
  previewOf,
} from "@/utils/publicAuthor";

const PublishedWork = ({ post }) => {
  const excerpt = post.excerpt?.trim() || previewOf(post.content, 260);

  return (
    <article className="rounded-2xl border border-paper-200 bg-white p-5 shadow-sm sm:p-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-ink sm:text-xl">
            <Link
              href={articlePath(post)}
              className="transition hover:text-royal-700"
            >
              {post.title}
            </Link>
          </h3>

          <p className="mt-1 text-xs text-ink-300">
            {post.category} · Published {formatPublicDate(post.publishedAt)} ·{" "}
            {post.wordCount ?? 0} words
          </p>

          {post.theme ? (
            <p className="mt-1 text-xs text-ink-300">Theme: {post.theme}</p>
          ) : null}
        </div>

        <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200">
          Published
        </span>
      </header>

      {excerpt ? (
        <p className="mt-3 line-clamp-3 text-sm leading-7 text-ink-700">
          {excerpt}
        </p>
      ) : null}

      <div className="mt-4 border-t border-paper-100 pt-3">
        <Link
          href={articlePath(post)}
          className="inline-flex items-center gap-1 text-xs font-semibold text-royal-700 transition hover:underline"
        >
          Read article
          <ArrowUpRight className="size-3.5" />
        </Link>
      </div>
    </article>
  );
};

export default PublishedWork;
