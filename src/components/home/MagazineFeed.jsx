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

const PostCard = ({ post }) => {
  const image = featuredImageOf(post.featuredImage);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-md border border-border-hairline bg-light-surface transition-colors hover:border-light-primary">
      {image ? (
        <Link
          href={articlePath(post)}
          aria-label={post.title}
          className="relative block aspect-[16/9] w-full overflow-hidden border-b border-border-hairline bg-paper-warm"
        >
          <Image
            src={image.url}
            alt={image.alt || post.title}
            fill
            unoptimized
            sizes="(max-width: 767px) 100vw, (max-width: 1024px) 50vw, 448px"
            className="object-cover transition-opacity group-hover:opacity-90"
          />
        </Link>
      ) : (
        <div className="flex aspect-[16/9] w-full items-center justify-center border-b border-border-hairline bg-paper-warm">
          <BookOpen className="size-7 text-light-on-surface-variant" />
        </div>
      )}

      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-body text-xs text-light-on-surface-variant">
          <span className="font-label text-[11px] font-semibold uppercase tracking-[0.08em] text-light-primary">
            {post.category}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono text-[11px] tabular-nums">
            {formatShortDate(post.publishedAt)}
          </span>
        </div>

        <h2 className="font-headline text-xl leading-8 font-semibold text-light-on-surface">
          <Link
            href={articlePath(post)}
            className="line-clamp-2 transition-colors group-hover:text-light-primary"
          >
            {post.title}
          </Link>
        </h2>

        {post.excerpt ? (
          <p className="line-clamp-3 font-prose text-sm leading-6 text-light-on-surface-variant">
            {previewOf(post.excerpt, 180)}
          </p>
        ) : (
          <span aria-hidden="true">&nbsp;</span>
        )}

        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-border-hairline pt-3">
          <Link
            href={authorPath(post.author)}
            className="font-label text-[11px] font-semibold text-light-on-surface transition-colors hover:text-light-primary"
          >
            {post.author?.publicName || "KKI author"}
          </Link>

          <span className="font-mono text-[11px] tabular-nums text-light-on-surface-variant">
            {readTimeOf(post.wordCount)} min read
          </span>
        </div>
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
  <div className="mx-auto w-full max-w-5xl px-4 pb-16 pt-6 sm:px-6 lg:px-8">
    <div className="flex flex-col gap-4 border-b border-border-hairline pb-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="h-8 w-40 animate-pulse rounded bg-paper-warm" />
      <div className="h-10 w-full animate-pulse rounded-md border border-border-hairline bg-paper-warm sm:w-80" />
    </div>

    <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:gap-6">
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="animate-pulse overflow-hidden rounded-md border border-border-hairline bg-light-surface"
        >
          <div className="aspect-[16/9] w-full bg-paper-warm" />
          <div className="space-y-3 p-5">
            <div className="h-3 w-36 rounded bg-paper-warm" />
            <div className="h-6 w-4/5 rounded bg-paper-warm" />
            <div className="h-4 w-full rounded bg-paper-warm" />
            <div className="h-4 w-2/3 rounded bg-paper-warm" />
            <div className="h-3 w-24 rounded bg-paper-warm" />
          </div>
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
    <div className="mx-auto w-full max-w-5xl px-4 pb-16 pt-6 sm:px-6 lg:px-8">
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
          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:gap-6">
            {posts.map((post) => (
              <PostCard key={post._id} post={post} />
            ))}
          </div>

          <div className="mt-8">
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
