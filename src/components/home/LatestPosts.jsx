import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";
import {
  articlePath,
  authorPath,
  featuredImageOf,
} from "@/utils/publicAuthor";

const DateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

const LatestPostCard = ({ post }) => {
  const image = featuredImageOf(post.featuredImage);
  const published = post.publishedAt
    ? new Date(post.publishedAt)
    : null;
  const date =
    published && !Number.isNaN(published.getTime())
      ? DateFormatter.format(published)
      : "";

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-paper-200 bg-white shadow-sm transition hover:border-brand-300">
      {image ? (
        <Link
          href={articlePath(post)}
          aria-label={post.title}
          className="relative block aspect-[16/9] w-full overflow-hidden border-b border-paper-100 bg-paper-50"
        >
          <Image
            src={image.url}
            alt={image.alt || post.title}
            fill
            unoptimized
            sizes="(max-width: 767px) 100vw, (max-width: 1024px) 50vw, 400px"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        </Link>
      ) : (
        <div className="flex aspect-[16/9] w-full items-center justify-center border-b border-paper-100 bg-paper-50">
          <BookOpen className="size-8 text-brand-300" />
        </div>
      )}

      <div className="flex flex-1 flex-col gap-2.5 p-5">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-500">
          <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-semibold text-brand-700">
            {post.category}
          </span>
          <span aria-hidden="true">·</span>
          <span>{date || "Date unavailable"}</span>
        </div>

        <h3 className="font-headline text-lg leading-7 font-semibold text-ink">
          <Link
            href={articlePath(post)}
            className="line-clamp-2 transition group-hover:text-brand-700"
          >
            {post.title}
          </Link>
        </h3>

        {post.excerpt ? (
          <p className="line-clamp-2 text-sm leading-6 text-ink-500">
            {post.excerpt}
          </p>
        ) : null}

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-paper-100 pt-3">
          <Link
            href={authorPath(post.author)}
            className="text-xs font-semibold text-ink-700 transition hover:text-brand-700"
          >
            {post.author?.publicName || "KKI author"}
          </Link>

          <Link
            href={articlePath(post)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 transition hover:underline"
          >
            Read
            <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
};

const LatestPosts = ({ posts, error = "" }) => (
  <section
    id="latest-from-kki-magazine"
    aria-labelledby="latest-posts-heading"
    className="border-t border-paper-100 bg-paper-50/60 py-16 sm:py-20"
  >
    <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-600">
            Published works
          </p>
          <h2
            id="latest-posts-heading"
            className="mt-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl"
          >
            Latest from KKI Magazine
          </h2>
        </div>

        <Link
          href="/m"
          className="inline-flex items-center gap-1.5 self-start text-sm font-semibold text-brand-700 transition hover:underline sm:self-auto"
        >
          Explore Magazine
          <ArrowRight className="size-4" />
        </Link>
      </div>

      {error ? (
        <div className="mt-8 rounded-2xl border border-dashed border-paper-200 bg-white px-5 py-12 text-center text-sm text-ink-500">
          <p className="font-semibold text-ink-700">
            Latest works could not be loaded
          </p>
          <p className="mt-1 text-xs text-ink-300">{error}</p>
        </div>
      ) : posts.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-paper-200 bg-white px-5 py-12 text-center">
          <BookOpen className="mx-auto size-8 text-brand-300" />
          <p className="mt-3 text-sm font-semibold text-ink-700">
            No published works yet
          </p>
          <p className="mt-1 text-xs text-ink-300">
            Accepted works appear here once the editorial team publishes them.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {posts.map((post) => (
            <LatestPostCard key={post._id} post={post} />
          ))}
        </div>
      )}
    </div>
  </section>
);

export default LatestPosts;