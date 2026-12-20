import Image from "next/image";
import Link from "next/link";
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  RotateCcw,
  Search,
} from "lucide-react";
import {
  articlePath,
  authorPath,
  featuredImageOf,
  previewOf,
} from "@/utils/publicAuthor";

const CATEGORY_TABS = ["Poem", "Story", "Essay", "Article"];
const READ_WORDS_PER_MINUTE = 200;

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

const formatShortDate = (value) => {
  if (!value) return "Not available";

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? "Not available" : dateFormatter.format(date);
};

const readTimeOf = (wordCount) =>
  Math.max(1, Math.ceil((Number(wordCount) || 0) / READ_WORDS_PER_MINUTE));

export const buildFeedHref = ({ q = "", category = "", page = 1 } = {}) => {
  const params = new URLSearchParams();

  if (q) params.set("q", q);
  if (category) params.set("category", category);
  if (page > 1) params.set("page", String(page));

  const query = params.toString();

  return query ? `/m?${query}` : "/m";
};

const SearchBar = ({ q, category }) => (
  <form
    action="/m"
    method="get"
    role="search"
    className="flex w-full items-center gap-2 sm:w-80"
  >
    {category ? <input type="hidden" name="category" value={category} /> : null}

    <label className="relative flex-1">
      <span className="sr-only">Search published works</span>
      <input
        type="search"
        name="q"
        defaultValue={q}
        placeholder="Search the magazine"
        className="h-10 w-full rounded-md border border-border-hairline bg-light-surface pl-3 pr-10 font-body text-sm text-light-on-surface outline-none transition-colors placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary"
      />
      <button
        type="submit"
        aria-label="Search"
        className="absolute right-1.5 top-1/2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-sm text-light-on-surface-variant transition-colors hover:bg-paper-warm hover:text-light-primary"
      >
        <Search className="size-4" />
      </button>
    </label>

    {q ? (
      <Link
        href={buildFeedHref({ category })}
        aria-label="Clear search"
        className="inline-flex size-8 shrink-0 items-center justify-center rounded-sm text-light-on-surface-variant transition-colors hover:bg-paper-warm hover:text-light-primary"
      >
        <RotateCcw className="size-4" />
      </Link>
    ) : null}
  </form>
);

const CategoryNav = ({ activeCategory, q, categories = [] }) => {
  const counts = new Map(
    categories
      .filter((item) => item?.category)
      .map((item) => [item.category, item.count ?? 0])
  );
  const total = categories.reduce((sum, item) => sum + (item?.count ?? 0), 0);
  const tabs = [
    { value: "", label: "All", count: total },
    ...CATEGORY_TABS.map((category) => ({
      value: category,
      label: category,
      count: counts.get(category) ?? 0,
    })),
  ];

  return (
    <nav
      aria-label="Browse published works by category"
      className="flex flex-wrap gap-2"
    >
      {tabs.map((tab) => {
        const active = tab.value === (activeCategory || "");

        return (
          <Link
            key={tab.label}
            href={buildFeedHref({ q, category: tab.value })}
            aria-current={active ? "page" : undefined}
            className={`inline-flex items-center gap-1.5 rounded-full border border-border-hairline px-3 py-1 font-label text-xs font-medium transition-colors ${
              active
                ? "bg-light-primary-tint text-on-light-primary-tint"
                : "bg-light-surface text-light-on-surface-variant hover:bg-paper-warm hover:text-light-on-surface"
            }`}
          >
            {tab.label}
            <span className="font-mono text-[10px] tabular-nums">
              {tab.count}
            </span>
          </Link>
        );
      })}
    </nav>
  );
};

const ArticleRow = ({ post }) => {
  const image = featuredImageOf(post.featuredImage);

  return (
    <article className="flex flex-col gap-4 py-6 first:pt-0 last:pb-0 sm:flex-row-reverse sm:items-start">
      {image ? (
        <Link
          href={articlePath(post)}
          className="relative block aspect-[16/9] w-full shrink-0 overflow-hidden rounded-md border border-border-hairline bg-paper-warm sm:aspect-[4/3] sm:w-48 lg:w-56"
        >
          <Image
            src={image.url}
            alt={image.alt || post.title}
            fill
            unoptimized
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 192px, 224px"
            className="object-cover"
          />
        </Link>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-body text-xs text-light-on-surface-variant">
          <span className="font-label text-[11px] font-semibold uppercase tracking-[0.08em] text-light-primary">
            {post.category}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono text-[11px] tabular-nums">
            {formatShortDate(post.publishedAt)}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono text-[11px] tabular-nums">
            {readTimeOf(post.wordCount)} min read
          </span>
        </div>

        <h2 className="font-headline text-xl leading-8 font-semibold text-light-on-surface sm:text-2xl">
          <Link
            href={articlePath(post)}
            className="transition-colors hover:text-light-primary"
          >
            {post.title}
          </Link>
        </h2>

        {post.excerpt ? (
          <p className="line-clamp-2 font-prose text-base leading-7 text-light-on-surface-variant">
            {previewOf(post.excerpt, 220)}
          </p>
        ) : null}

        <p className="font-body text-xs text-light-on-surface-variant">
          <Link
            href={authorPath(post.author)}
            className="font-label text-xs font-medium text-light-on-surface transition-colors hover:text-light-primary"
          >
            {post.author?.publicName || "KKI author"}
          </Link>
        </p>
      </div>
    </article>
  );
};

const FeedPagination = ({ page, totalPages, total, buildHref }) => {
  if (!total) return null;

  const safeTotalPages = Math.max(totalPages || 1, 1);
  const hasPrevious = page > 1;
  const hasNext = page < safeTotalPages;

  return (
    <nav
      aria-label="Magazine pagination"
      className="flex items-center justify-between gap-4 border-t border-border-hairline pt-5 font-body text-xs text-light-on-surface-variant"
    >
      {hasPrevious ? (
        <Link
          href={buildHref(page - 1)}
          rel="prev"
          className="inline-flex items-center gap-1 font-label text-xs font-medium text-light-on-surface transition-colors hover:text-light-primary"
        >
          <ChevronLeft className="size-4" />
          Previous
        </Link>
      ) : (
        <span
          aria-disabled="true"
          className="inline-flex items-center gap-1 opacity-40"
        >
          <ChevronLeft className="size-4" />
          Previous
        </span>
      )}

      <span className="font-mono text-[11px] tabular-nums">
        Page {page} of {safeTotalPages}
      </span>

      {hasNext ? (
        <Link
          href={buildHref(page + 1)}
          rel="next"
          className="inline-flex items-center gap-1 font-label text-xs font-medium text-light-on-surface transition-colors hover:text-light-primary"
        >
          Next
          <ChevronRight className="size-4" />
        </Link>
      ) : (
        <span
          aria-disabled="true"
          className="inline-flex items-center gap-1 opacity-40"
        >
          Next
          <ChevronRight className="size-4" />
        </span>
      )}
    </nav>
  );
};

const EmptyState = ({ hasFilters }) => (
  <div className="border-t border-border-hairline py-16 text-center">
    <BookOpen className="mx-auto size-7 text-light-on-surface-variant" />

    <p className="mt-3 font-headline text-xl font-semibold text-light-on-surface">
      {hasFilters
        ? "No published works match your filters"
        : "No published works yet"}
    </p>

    <p className="mx-auto mt-2 max-w-md font-body text-sm leading-6 text-light-on-surface-variant">
      {hasFilters
        ? "Try a different search term or choose another category."
        : "Accepted works appear here as soon as the editorial team publishes them."}
    </p>

    <div className="mt-5 flex flex-wrap items-center justify-center gap-4">
      {hasFilters ? (
        <Link
          href="/m"
          className="font-label text-sm font-medium text-light-primary hover:underline"
        >
          Clear filters
        </Link>
      ) : null}

      <Link
        href="/m/authors"
        className="font-label text-sm font-medium text-light-on-surface hover:text-light-primary"
      >
        Browse authors
      </Link>
    </div>
  </div>
);

const ErrorState = ({ message, retryHref }) => (
  <div className="border-t border-border-hairline py-16 text-center">
    <RefreshCw className="mx-auto size-7 text-light-on-surface-variant" />

    <h2 className="mt-3 font-headline text-xl font-semibold text-light-on-surface">
      The magazine could not be loaded
    </h2>

    <p className="mx-auto mt-2 max-w-md font-body text-sm leading-6 text-light-on-surface-variant">
      {message}
    </p>

    <div className="mt-5 flex flex-wrap items-center justify-center gap-4">
      <Link
        href={retryHref}
        className="font-label text-sm font-medium text-light-primary hover:underline"
      >
        Try again
      </Link>

      <Link
        href="/m/authors"
        className="font-label text-sm font-medium text-light-on-surface hover:text-light-primary"
      >
        Browse authors
      </Link>
    </div>
  </div>
);

const MagazineFeedSkeleton = () => (
  <div className="mx-auto w-full max-w-4xl px-4 pb-16 pt-6 sm:px-6 lg:px-8">
    <div className="flex flex-col gap-4 border-b border-border-hairline pb-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="h-8 w-40 animate-pulse rounded bg-paper-warm" />
      <div className="h-10 w-full animate-pulse rounded-md border border-border-hairline bg-paper-warm sm:w-80" />
    </div>

    <div className="divide-y divide-border-hairline">
      {Array.from({ length: 4 }).map((_, index) => (
        <div key={index} className="py-6 first:pt-6">
          <div className="h-3 w-36 animate-pulse rounded bg-paper-warm" />
          <div className="mt-3 h-6 w-3/4 animate-pulse rounded bg-paper-warm" />
          <div className="mt-3 h-4 w-full animate-pulse rounded bg-paper-warm" />
          <div className="mt-2 h-4 w-2/3 animate-pulse rounded bg-paper-warm" />
          <div className="mt-3 h-3 w-24 animate-pulse rounded bg-paper-warm" />
        </div>
      ))}
    </div>
  </div>
);

const MagazineFeed = ({
  posts = [],
  categories = [],
  pagination = null,
  q = "",
  category = "",
  error = "",
}) => {
  const hasFilters = Boolean(q || category);

  return (
    <div className="mx-auto w-full max-w-4xl px-4 pb-16 pt-6 sm:px-6 lg:px-8">
      <header className="flex flex-col gap-4 border-b border-border-hairline pb-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h1 className="font-headline text-2xl leading-8 font-semibold tracking-[-0.01em] text-light-on-surface">
            KKI Magazine
          </h1>

          <SearchBar q={q} category={category} />
        </div>

        <CategoryNav activeCategory={category} q={q} categories={categories} />
      </header>

      {error ? (
        <ErrorState
          message={error}
          retryHref={buildFeedHref({ q, category })}
        />
      ) : posts.length === 0 ? (
        <EmptyState hasFilters={hasFilters} />
      ) : (
        <>
          <div className="divide-y divide-border-hairline">
            {posts.map((post) => (
              <ArticleRow key={post._id} post={post} />
            ))}
          </div>

          <div className="mt-6">
            <FeedPagination
              page={pagination?.page ?? 1}
              totalPages={pagination?.totalPages ?? 1}
              total={pagination?.total ?? posts.length}
              buildHref={(page) => buildFeedHref({ q, category, page })}
            />
          </div>
        </>
      )}
    </div>
  );
};

export { MagazineFeedSkeleton };
export default MagazineFeed;
