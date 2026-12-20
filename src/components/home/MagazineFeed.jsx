import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  PenLine,
  RefreshCw,
  RotateCcw,
  Search,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  articlePath,
  authorPath,
  initialsOf,
  previewOf,
} from "@/utils/publicAuthor";

const CATEGORY_TABS = ["Poem", "Story", "Essay", "Article"];
const READ_WORDS_PER_MINUTE = 200;

const primaryButtonClass =
  "inline-flex items-center justify-center gap-2 rounded-sm bg-light-primary px-4 py-2 font-label text-sm font-medium text-on-light-primary transition-colors hover:bg-light-primary-container";

const outlineButtonClass =
  "inline-flex items-center justify-center gap-2 rounded-sm border border-border-hairline bg-light-surface px-4 py-2 font-label text-sm font-medium text-light-on-surface transition-colors hover:border-light-primary hover:text-light-primary";

const shortDateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

const formatShortDate = (value) => {
  if (!value) return "Not available";

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? "Not available" : shortDateFormatter.format(date);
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

const AuthorAvatar = ({ author, className = "size-6" }) => (
  <Avatar className={`${className} shrink-0 border border-border-hairline`}>
    <AvatarImage
      src={author?.photoURL || undefined}
      alt={author?.publicName || "Author"}
    />
    <AvatarFallback className="bg-paper-warm font-label text-[10px] font-semibold text-light-primary">
      {initialsOf(author?.publicName)}
    </AvatarFallback>
  </Avatar>
);

const SectionHeading = ({ title, href, linkLabel }) => (
  <div className="flex items-baseline justify-between gap-3 border-b border-border-hairline pb-3">
    <h2 className="font-headline text-2xl leading-8 font-semibold tracking-[-0.01em] text-light-on-surface">
      {title}
    </h2>

    {href && linkLabel ? (
      <Link
        href={href}
        className="inline-flex items-center gap-1 font-label text-[11px] font-semibold uppercase tracking-[0.08em] text-light-primary hover:underline"
      >
        {linkLabel}
        <ArrowRight className="size-3.5" />
      </Link>
    ) : null}
  </div>
);

const SearchBar = ({ q, category }) => (
  <form
    action="/m"
    method="get"
    role="search"
    className="flex flex-col gap-2 sm:flex-row sm:items-center"
  >
    {category ? <input type="hidden" name="category" value={category} /> : null}

    <label className="relative flex-1">
      <span className="sr-only">Search published works</span>
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-light-on-surface-variant"
      />
      <input
        type="search"
        name="q"
        defaultValue={q}
        placeholder="Search titles, themes, categories, authors"
        className="h-10 w-full rounded-sm border border-border-hairline bg-light-surface-container-low pl-9 pr-3 font-body text-sm text-light-on-surface outline-none transition-colors placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary"
      />
    </label>

    <div className="flex gap-2">
      <button type="submit" className={primaryButtonClass}>
        Search
      </button>

      {q ? (
        <Link href={buildFeedHref({ category })} className={outlineButtonClass}>
          <RotateCcw className="size-3.5" />
          Clear
        </Link>
      ) : null}
    </div>
  </form>
);

const CategoryNav = ({ tabs, activeCategory, q }) => (
  <nav
    aria-label="Browse published works by category"
    className="flex flex-wrap gap-2"
  >
    {tabs.map((tab) => {
      const active = (tab.category || "") === (activeCategory || "");

      return (
        <Link
          key={tab.category || "all"}
          href={buildFeedHref({ q, category: tab.category })}
          aria-current={active ? "page" : undefined}
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-label text-[11px] font-semibold uppercase tracking-[0.08em] transition-colors ${
            active
              ? "border-light-primary bg-light-primary-tint text-light-primary"
              : "border-border-hairline bg-light-surface text-light-on-surface-variant hover:border-light-primary hover:text-light-primary"
          }`}
        >
          {tab.label}
          <span
            className={`font-mono text-[10px] tabular-nums ${
              active ? "text-light-primary" : "text-light-on-surface-variant"
            }`}
          >
            {tab.count ?? 0}
          </span>
        </Link>
      );
    })}
  </nav>
);

const LeadStory = ({ post, author }) => (
  <article className="flex flex-col gap-4 lg:col-span-8">
    <div className="overflow-hidden rounded-md border border-border-hairline bg-light-surface">
      <Link
        href={articlePath(post)}
        className="group block aspect-[16/9] w-full overflow-hidden border-b border-border-hairline bg-paper-warm px-5 py-5 sm:px-8 sm:py-7"
      >
        <div className="flex h-full flex-col justify-between">
          <div className="flex items-center justify-between gap-3">
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-light-on-surface-variant">
              {post.category}
            </span>
            <span className="font-mono text-[11px] text-light-on-surface-variant">
              KKI Magazine
            </span>
          </div>

          <p className="line-clamp-3 break-words font-headline text-2xl leading-8 font-semibold text-light-primary transition-colors group-hover:text-light-primary-container sm:text-3xl sm:leading-10 lg:text-4xl lg:leading-[44px]">
            {post.theme || post.title}
          </p>

          <span className="font-label text-[11px] font-semibold uppercase tracking-[0.14em] text-light-on-surface-variant">
            Lead {post.category}
          </span>
        </div>
      </Link>

      <div className="flex flex-col gap-3 p-5 sm:p-6 lg:p-8">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center rounded-full bg-light-primary-tint px-2.5 py-0.5 font-label text-[11px] font-semibold uppercase tracking-[0.08em] text-on-light-primary-tint">
            Lead Story
          </span>

          <span className="font-body text-xs text-light-on-surface-variant">
            {post.theme ? `Theme: ${post.theme}` : post.category}
          </span>
        </div>

        <h1 className="text-balance font-display text-3xl leading-[38px] font-semibold tracking-[-0.02em] text-light-on-surface sm:text-4xl sm:leading-[44px] lg:text-[48px] lg:leading-[54px]">
          <Link
            href={articlePath(post)}
            className="transition-colors hover:text-light-primary"
          >
            {post.title}
          </Link>
        </h1>

        {post.excerpt ? (
          <p className="line-clamp-3 max-w-prose text-pretty font-prose text-base leading-[26px] text-light-on-surface-variant sm:text-[17px]">
            {previewOf(post.excerpt, 280)}
          </p>
        ) : null}

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-2 font-body text-xs text-light-on-surface-variant">
          <Link
            href={authorPath(post.author)}
            className="flex items-center gap-2"
          >
            <AuthorAvatar author={author} className="size-6" />
            <span className="font-label text-xs font-semibold text-light-on-surface hover:text-light-primary">
              {post.author?.publicName || "KKI author"}
            </span>
          </Link>

          <span aria-hidden="true">·</span>

          <span className="font-mono text-[11px] tabular-nums">
            {formatShortDate(post.publishedAt)}
          </span>

          <span aria-hidden="true">·</span>

          <span className="font-mono text-[11px] tabular-nums">
            {readTimeOf(post.wordCount)} min read
          </span>
        </div>
      </div>
    </div>
  </article>
);

const IssueCard = ({ issueDate }) => (
  <div className="flex flex-col gap-3 rounded-md border border-border-hairline bg-light-surface p-5 sm:p-6">
    <div className="flex items-center justify-between gap-3 border-b border-border-hairline pb-2.5">
      <h2 className="font-label text-[11px] font-semibold uppercase tracking-[0.12em] text-light-primary">
        Latest Issue
      </h2>

      <span className="font-mono text-[11px] tabular-nums text-light-on-surface-variant">
        {issueDate}
      </span>
    </div>

    <p className="text-balance font-headline text-[22px] leading-7 font-semibold text-light-on-surface">
      Fresh voices in poetry, fiction, and essays
    </p>

    <p className="text-pretty font-body text-sm leading-6 text-light-on-surface-variant">
      Read the newest work from verified Kavya Kishor International authors, or
      submit your own manuscript for review.
    </p>

    <Link href="/m/submit" className={`${primaryButtonClass} mt-1 self-start`}>
      <PenLine className="size-4" />
      Submit a Manuscript
    </Link>
  </div>
);

const LatestList = ({ posts }) => (
  <div className="flex flex-col gap-4 rounded-md border border-border-hairline bg-light-surface p-5 sm:p-6">
    <h2 className="border-b border-border-hairline pb-2.5 font-label text-[11px] font-semibold uppercase tracking-[0.12em] text-light-on-surface">
      Latest
    </h2>

    {posts.length ? (
      <ol className="flex flex-col divide-y divide-border-hairline">
        {posts.slice(0, 4).map((post, index) => (
          <li
            key={post._id}
            className="flex items-start gap-3 py-3 first:pt-0 last:pb-0"
          >
            <span className="pt-0.5 font-headline text-[22px] leading-none font-semibold tabular-nums text-light-primary">
              {index + 1}
            </span>

            <div className="flex min-w-0 flex-col gap-1">
              <Link
                href={articlePath(post)}
                className="line-clamp-2 font-headline text-[15px] leading-6 font-semibold text-light-on-surface transition-colors hover:text-light-primary"
              >
                {post.title}
              </Link>

              <p className="font-body text-xs text-light-on-surface-variant">
                <Link
                  href={authorPath(post.author)}
                  className="font-label text-[11px] font-semibold uppercase tracking-[0.05em] text-light-primary hover:underline"
                >
                  {post.author?.publicName || "KKI author"}
                </Link>
                <span aria-hidden="true"> · </span>
                <span className="font-mono text-[11px] tabular-nums">
                  {readTimeOf(post.wordCount)} min read
                </span>
              </p>
            </div>
          </li>
        ))}
      </ol>
    ) : (
      <p className="font-body text-xs leading-5 text-light-on-surface-variant">
        No other publications yet.
      </p>
    )}
  </div>
);

const FeaturedCard = ({ post }) => (
  <article className="group flex h-full flex-col overflow-hidden rounded-md border border-border-hairline bg-light-surface transition-colors hover:border-light-primary">
    <Link
      href={articlePath(post)}
      className="block aspect-[16/10] w-full overflow-hidden border-b border-border-hairline bg-paper-warm p-4"
    >
      <div className="flex h-full flex-col justify-between">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-light-on-surface-variant">
            {post.category}
          </span>

          <span className="font-mono text-[10px] tabular-nums text-light-on-surface-variant">
            {readTimeOf(post.wordCount)} min
          </span>
        </div>

        <p className="line-clamp-2 break-words font-headline text-lg leading-7 font-semibold text-light-primary">
          {post.theme || post.title}
        </p>
      </div>
    </Link>

    <div className="flex flex-1 flex-col gap-2.5 p-5">
      <span className="font-label text-[11px] font-semibold uppercase tracking-[0.1em] text-light-primary">
        {post.category}
      </span>

      <h3 className="font-headline text-xl leading-7 font-semibold text-light-on-surface">
        <Link
          href={articlePath(post)}
          className="line-clamp-2 transition-colors group-hover:text-light-primary"
        >
          {post.title}
        </Link>
      </h3>

      <p className="line-clamp-2 font-body text-sm leading-6 text-light-on-surface-variant">
        {previewOf(post.excerpt, 160)}
      </p>

      <div className="mt-auto flex items-center justify-between gap-3 border-t border-border-hairline pt-3 font-body text-xs text-light-on-surface-variant">
        <Link
          href={authorPath(post.author)}
          className="truncate font-label text-xs font-semibold text-light-on-surface hover:text-light-primary"
        >
          {post.author?.publicName || "KKI author"}
        </Link>

        <span className="shrink-0 font-mono text-[11px] tabular-nums">
          {readTimeOf(post.wordCount)} min read
        </span>
      </div>
    </div>
  </article>
);

const CategoryColumn = ({
  title,
  href,
  linkLabel,
  posts,
  variant,
  emptyLabel,
}) => (
  <div className="flex flex-col gap-4">
    <SectionHeading title={title} href={href} linkLabel={linkLabel} />

    {posts.length ? (
      <div className="divide-y divide-border-hairline rounded-md border border-border-hairline bg-light-surface px-5">
        {posts.map((post) => (
          <article key={post._id} className="flex flex-col gap-1.5 py-4">
            <h3 className="font-headline text-lg leading-7 font-semibold text-light-on-surface">
              <Link
                href={articlePath(post)}
                className="transition-colors hover:text-light-primary"
              >
                {post.title}
              </Link>
            </h3>

            {post.excerpt ? (
              variant === "poem" ? (
                <p className="line-clamp-2 font-prose text-base italic leading-[26px] text-light-on-surface-variant">
                  <span aria-hidden="true">“</span>
                  {previewOf(post.excerpt, 170)}
                  <span aria-hidden="true">”</span>
                </p>
              ) : (
                <p className="line-clamp-2 font-body text-sm leading-6 text-light-on-surface-variant">
                  {previewOf(post.excerpt, 180)}
                </p>
              )
            ) : null}

            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-body text-xs text-light-on-surface-variant">
              <Link
                href={authorPath(post.author)}
                className="font-label text-[11px] font-semibold uppercase tracking-[0.05em] text-light-primary hover:underline"
              >
                {post.author?.publicName || "KKI author"}
              </Link>

              <span aria-hidden="true">·</span>

              <span className="font-mono text-[11px] tabular-nums">
                {formatShortDate(post.publishedAt)}
              </span>
            </div>
          </article>
        ))}
      </div>
    ) : (
      <p className="rounded-md border border-dashed border-border-hairline bg-light-surface px-5 py-8 text-center font-body text-sm text-light-on-surface-variant">
        {emptyLabel}
      </p>
    )}
  </div>
);

const FeaturedAuthors = ({ authors }) => (
  <section
    id="authors"
    aria-label="Featured Authors"
    className="flex flex-col gap-4 border-t border-border-hairline pt-4"
  >
    <SectionHeading
      title="Featured Authors"
      href="/m/authors"
      linkLabel="Browse Authors Directory"
    />

    <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
      {authors.map((author) => (
        <Link
          key={author._id}
          href={authorPath(author)}
          className="flex items-center gap-4 rounded-md border border-border-hairline bg-light-surface p-5 transition-colors hover:border-light-primary"
        >
          <AuthorAvatar author={author} className="size-14" />

          <div className="flex min-w-0 flex-col gap-0.5">
            <span className="truncate font-headline text-lg leading-7 font-semibold text-light-on-surface">
              {author.publicName || "Unnamed author"}
            </span>

            <span className="line-clamp-2 font-body text-xs leading-5 text-light-on-surface-variant">
              {previewOf(author.bio, 90) || "Verified KKI author"}
            </span>

            <span className="mt-1 inline-flex items-center gap-1 font-label text-[11px] font-semibold uppercase tracking-[0.06em] text-light-primary">
              <BadgeCheck className="size-3.5" />
              {author.slug ? `@${author.slug}` : "Verified Author"}
            </span>
          </div>
        </Link>
      ))}
    </div>
  </section>
);

const FeedPagination = ({ page, totalPages, total, buildHref }) => {
  if (!total) return null;

  const safeTotalPages = Math.max(totalPages || 1, 1);
  const hasPrevious = page > 1;
  const hasNext = page < safeTotalPages;

  return (
    <nav
      aria-label="Magazine pagination"
      className="flex flex-col items-center justify-between gap-3 border-t border-border-hairline pt-5 sm:flex-row"
    >
      <p className="font-body text-xs text-light-on-surface-variant">
        <span className="font-mono tabular-nums">{total}</span>{" "}
        {total === 1 ? "published work" : "published works"} · Page{" "}
        <span className="font-mono tabular-nums">{page}</span> of{" "}
        <span className="font-mono tabular-nums">{safeTotalPages}</span>
      </p>

      <div className="flex items-center gap-2">
        {hasPrevious ? (
          <Link href={buildHref(page - 1)} rel="prev" className={outlineButtonClass}>
            <ChevronLeft className="size-4" />
            Previous
          </Link>
        ) : (
          <span
            aria-disabled="true"
            className={`${outlineButtonClass} pointer-events-none opacity-40`}
          >
            <ChevronLeft className="size-4" />
            Previous
          </span>
        )}

        {hasNext ? (
          <Link href={buildHref(page + 1)} rel="next" className={outlineButtonClass}>
            Next
            <ChevronRight className="size-4" />
          </Link>
        ) : (
          <span
            aria-disabled="true"
            className={`${outlineButtonClass} pointer-events-none opacity-40`}
          >
            Next
            <ChevronRight className="size-4" />
          </span>
        )}
      </div>
    </nav>
  );
};

const EmptyState = ({ hasFilters }) => (
  <div className="rounded-md border border-dashed border-border-hairline bg-light-surface px-5 py-14 text-center">
    <BookOpen className="mx-auto size-9 text-light-on-surface-variant" />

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

    <div className="mt-5 flex flex-col items-center justify-center gap-2 sm:flex-row">
      {hasFilters ? (
        <Link href="/m" className={primaryButtonClass}>
          <RotateCcw className="size-3.5" />
          Clear filters
        </Link>
      ) : null}

      <Link href="/m/authors" className={outlineButtonClass}>
        Browse authors
      </Link>
    </div>
  </div>
);

const ErrorState = ({ message, retryHref }) => (
  <div className="rounded-md border border-border-hairline bg-light-surface p-6 text-center sm:p-10">
    <RefreshCw className="mx-auto size-8 text-light-on-surface-variant" />

    <h2 className="mt-4 font-headline text-xl font-semibold text-light-on-surface">
      The magazine could not be loaded
    </h2>

    <p className="mt-2 font-body text-sm leading-6 text-light-on-surface-variant">
      {message}
    </p>

    <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
      <Link href={retryHref} className={primaryButtonClass}>
        Try again
      </Link>

      <Link href="/m/authors" className={outlineButtonClass}>
        Browse authors
      </Link>
    </div>
  </div>
);

const MagazineFeedSkeleton = () => (
  <div className="mx-auto w-full max-w-[1280px] px-4 pb-16 pt-6 sm:px-6 lg:px-8">
    <div className="flex flex-col gap-4 border-b border-border-hairline pb-5">
      <div className="h-3 w-28 animate-pulse rounded bg-paper-warm" />
      <div className="h-9 w-56 animate-pulse rounded bg-paper-warm" />
      <div className="h-10 w-full animate-pulse rounded-sm border border-border-hairline bg-light-surface" />
    </div>

    <div className="mt-8 grid gap-8 lg:grid-cols-12">
      <div className="h-96 animate-pulse rounded-md border border-border-hairline bg-light-surface lg:col-span-8" />

      <div className="flex flex-col gap-6 lg:col-span-4">
        <div className="h-52 animate-pulse rounded-md border border-border-hairline bg-light-surface" />
        <div className="h-72 animate-pulse rounded-md border border-border-hairline bg-light-surface" />
      </div>
    </div>
  </div>
);

const MagazineFeed = ({
  posts = [],
  categories = [],
  authors = [],
  pagination = null,
  q = "",
  category = "",
  error = "",
}) => {
  const hasFilters = Boolean(q || category);
  const totalCount = pagination?.total ?? 0;
  const totalWorks = categories.reduce((sum, item) => sum + (item?.count ?? 0), 0);
  const categoryCounts = new Map(
    categories
      .filter((item) => item?.category)
      .map((item) => [item.category, item.count ?? 0])
  );
  const tabs = [
    { category: "", label: "All", count: totalWorks },
    ...CATEGORY_TABS.map((name) => ({
      category: name,
      label: name,
      count: categoryCounts.get(name) ?? 0,
    })),
  ];

  const authorsBySlug = new Map();
  const authorsById = new Map();

  authors.forEach((author) => {
    if (author?.slug) authorsBySlug.set(author.slug, author);
    if (author?._id) authorsById.set(String(author._id), author);
  });

  const resolveAuthor = (postAuthor) => {
    if (!postAuthor) return null;

    return (
      (postAuthor.slug ? authorsBySlug.get(postAuthor.slug) : null) ||
      (postAuthor._id ? authorsById.get(String(postAuthor._id)) : null) ||
      postAuthor
    );
  };

  const leadPost = posts[0] ?? null;
  const latestPosts = posts.length > 1 ? posts.slice(1, 5) : posts;
  const featuredPosts = (
    posts.length >= 8 ? posts.slice(5, 8) : posts.slice(1, 4)
  ).slice(0, 3);
  const poemPosts = posts.filter((post) => post.category === "Poem").slice(0, 2);
  const essayPosts = posts
    .filter((post) => post.category === "Essay" || post.category === "Article")
    .slice(0, 2);
  const featuredAuthors = authors.slice(0, 3);
  const issueDate = leadPost?.publishedAt
    ? formatShortDate(leadPost.publishedAt)
    : "Current edition";

  return (
    <div className="mx-auto w-full max-w-[1280px] px-4 pb-16 pt-6 text-light-on-background sm:px-6 lg:px-8">
      <header className="flex flex-col gap-5 border-b border-border-hairline pb-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-light-primary">
              KKI Magazine
            </p>

            <h1 className="mt-1 font-display text-3xl leading-[38px] font-semibold tracking-[-0.02em] text-light-on-surface sm:text-4xl sm:leading-[44px]">
              The Magazine
            </h1>

            <p className="mt-2 max-w-2xl font-body text-sm leading-6 text-light-on-surface-variant">
              Poems, articles, stories, and essays published by verified Kavya
              Kishor International authors.
            </p>
          </div>

          <p className="font-mono text-[11px] uppercase tracking-[0.1em] tabular-nums text-light-on-surface-variant">
            {totalCount} {totalCount === 1 ? "published work" : "published works"}
          </p>
        </div>

        <SearchBar q={q} category={category} />
        <CategoryNav tabs={tabs} activeCategory={category} q={q} />

        {hasFilters ? (
          <p className="font-body text-xs text-light-on-surface-variant">
            Showing results
            {q ? (
              <>
                {" "}
                for <span className="font-semibold text-light-on-surface">“{q}”</span>
              </>
            ) : null}
            {q && category ? " in " : null}
            {category ? (
              <span className="font-semibold text-light-on-surface">{category}</span>
            ) : null}
          </p>
        ) : null}
      </header>

      {error ? (
        <div className="mt-8">
          <ErrorState
            message={error}
            retryHref={buildFeedHref({ q, category })}
          />
        </div>
      ) : posts.length === 0 ? (
        <div className="mt-8">
          <EmptyState hasFilters={hasFilters} />
        </div>
      ) : (
        <div className="mt-8 flex flex-col gap-10 sm:gap-12">
          <section
            aria-label="Lead Story and Latest"
            className="grid grid-cols-1 gap-8 border-b border-border-hairline pb-8 lg:grid-cols-12 lg:gap-8"
          >
            <LeadStory post={leadPost} author={resolveAuthor(leadPost.author)} />

            <aside className="flex flex-col gap-6 lg:col-span-4">
              <IssueCard issueDate={issueDate} />
              <LatestList posts={latestPosts} />
            </aside>
          </section>

          {featuredPosts.length ? (
            <section aria-label="Editor's Choice" className="flex flex-col gap-4">
              <SectionHeading
                title="Editor's Choice"
                href="/m"
                linkLabel="View All"
              />

              <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-3">
                {featuredPosts.map((post) => (
                  <FeaturedCard key={post._id} post={post} />
                ))}
              </div>
            </section>
          ) : null}

          <section
            aria-label="Literary Sections"
            className="grid grid-cols-1 gap-8 border-t border-border-hairline pt-4 lg:grid-cols-2"
          >
            <CategoryColumn
              title="Poems"
              href={buildFeedHref({ category: "Poem" })}
              linkLabel="All Poems"
              posts={poemPosts}
              variant="poem"
              emptyLabel="No poems published in this view."
            />

            <CategoryColumn
              title="Essays & Articles"
              href={buildFeedHref({ category: "Essay" })}
              linkLabel="All Essays"
              posts={essayPosts}
              variant="prose"
              emptyLabel="No essays or articles published in this view."
            />
          </section>

          {featuredAuthors.length ? (
            <FeaturedAuthors authors={featuredAuthors} />
          ) : null}

          <FeedPagination
            page={pagination?.page ?? 1}
            totalPages={pagination?.totalPages ?? 1}
            total={totalCount}
            buildHref={(page) => buildFeedHref({ q, category, page })}
          />
        </div>
      )}
    </div>
  );
};

export { MagazineFeedSkeleton };
export default MagazineFeed;
