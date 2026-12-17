import Link from "next/link";
import { BadgeCheck, RefreshCw, RotateCcw, Search } from "lucide-react";
import PublicPagination from "@/components/author/PublicPagination";
import { Button } from "@/components/ui/button";
import {
  articlePath,
  authorPath,
  formatPublicDate,
  initialsOf,
} from "@/utils/publicAuthor";

export const buildFeedHref = ({ q = "", category = "", page = 1 } = {}) => {
  const params = new URLSearchParams();

  if (q) params.set("q", q);
  if (category) params.set("category", category);
  if (page > 1) params.set("page", String(page));

  const query = params.toString();

  return query ? `/m?${query}` : "/m";
};

const PostMeta = ({ post }) => (
  <p className="mt-2 text-xs text-ink-300">
    {formatPublicDate(post.publishedAt)} · {post.wordCount ?? 0} words
    {post.theme ? ` · Theme: ${post.theme}` : ""}
  </p>
);

const AuthorLine = ({ author, size = "sm" }) => (
  <span className="flex min-w-0 items-center gap-2">
    <span
      className={`flex shrink-0 items-center justify-center rounded-full bg-brand-100 font-bold text-brand-800 ${
        size === "lg" ? "size-10 text-sm" : "size-8 text-[11px]"
      }`}
    >
      {initialsOf(author?.publicName)}
    </span>

    <span className="truncate text-xs font-semibold text-ink-700">
      {author?.publicName || "KKI author"}
    </span>

    <BadgeCheck className="size-3.5 shrink-0 text-emerald-600" />
  </span>
);

const LeadStory = ({ post }) => (
  <article className="overflow-hidden rounded-3xl border border-paper-200 bg-white shadow-sm">
    <div
      aria-hidden="true"
      className="h-1.5 bg-linear-to-r from-royal-700 via-peri-500 to-brand-500"
    />

    <div className="p-5 sm:p-7 lg:p-9">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <span className="rounded-full bg-royal-50 px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-royal-700 ring-1 ring-inset ring-royal-200">
          Latest story
        </span>

        <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-600">
          {post.category}
        </span>
      </div>

      <h2 className="mt-3 text-2xl font-black leading-tight tracking-tight text-ink sm:text-3xl lg:text-4xl">
        <Link
          href={articlePath(post)}
          className="transition hover:text-royal-700"
        >
          {post.title}
        </Link>
      </h2>

      <PostMeta post={post} />

      <p className="mt-4 max-w-3xl whitespace-pre-wrap break-words text-sm leading-7 text-ink-700 sm:text-base sm:leading-8">
        {post.excerpt}
      </p>

      <div className="mt-6 flex flex-col gap-3 border-t border-paper-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
        <AuthorLine author={post.author} size="lg" />

        <div className="flex flex-wrap gap-2">
          <Button asChild size="sm">
            <Link href={articlePath(post)}>Read the full article</Link>
          </Button>

          <Button asChild variant="outline" size="sm">
            <Link href={authorPath(post.author)}>Author profile</Link>
          </Button>
        </div>
      </div>
    </div>
  </article>
);

const FeaturedCard = ({ post }) => (
  <article className="flex h-full flex-col rounded-2xl border border-paper-200 border-l-4 border-l-royal-600 bg-white p-5 shadow-sm transition hover:border-brand-200 hover:shadow-md">
    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-600">
      {post.category}
    </p>

    <h3 className="mt-2 text-base font-bold leading-snug text-ink sm:text-lg">
      <Link href={articlePath(post)} className="transition hover:text-royal-700">
        {post.title}
      </Link>
    </h3>

    <PostMeta post={post} />

    <p className="mt-3 line-clamp-4 flex-1 whitespace-pre-wrap break-words text-sm leading-6 text-ink-700">
      {post.excerpt}
    </p>

    <Link
      href={authorPath(post.author)}
      className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-royal-700 transition hover:underline"
    >
      {post.author?.publicName || "KKI author"}
      <span aria-hidden="true">→</span>
    </Link>
  </article>
);

const LatestCard = ({ post }) => (
  <article className="flex h-full flex-col rounded-2xl border border-paper-200 bg-white p-5 shadow-sm transition hover:border-brand-200 hover:shadow-md">
    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-600">
      {post.category}
    </p>

    <h3 className="mt-2 text-base font-bold leading-snug text-ink">
      <Link href={articlePath(post)} className="transition hover:text-royal-700">
        {post.title}
      </Link>
    </h3>

    <PostMeta post={post} />

    <p className="mt-3 line-clamp-4 flex-1 whitespace-pre-wrap break-words text-sm leading-6 text-ink-700">
      {post.excerpt}
    </p>

    <div className="mt-4 flex items-center justify-between gap-3 border-t border-paper-100 pt-3">
      <AuthorLine author={post.author} />

      <Link
        href={authorPath(post.author)}
        className="shrink-0 text-xs font-semibold text-royal-700 transition hover:underline"
      >
        Profile
      </Link>
    </div>
  </article>
);


const SectionHeading = ({ eyebrow, title, description }) => (
  <div>
    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-600">
      {eyebrow}
    </p>

    <h2 className="mt-1 text-xl font-bold tracking-tight text-ink sm:text-2xl">
      {title}
    </h2>

    {description ? (
      <p className="mt-1 text-sm leading-6 text-ink-500">{description}</p>
    ) : null}
  </div>
);

const SearchBar = ({ q, category }) => (
  <form
    action="/m"
    method="get"
    role="search"
    className="flex w-full flex-col gap-2 sm:flex-row"
  >
    {category ? <input type="hidden" name="category" value={category} /> : null}

    <label className="relative flex-1">
      <span className="sr-only">Search published works</span>
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-300"
      />
      <input
        type="search"
        name="q"
        defaultValue={q}
        placeholder="Search titles, themes, categories, authors"
        className="h-11 w-full rounded-xl border border-paper-200 bg-white pl-9 pr-3 text-sm text-ink outline-none transition placeholder:text-ink-300 focus:border-royal-400 focus:ring-2 focus:ring-royal-100"
      />
    </label>

    <div className="flex gap-2">
      <Button type="submit" className="h-11 flex-1 sm:flex-none">
        Search
      </Button>

      {q ? (
        <Button asChild variant="ghost" className="h-11">
          <Link href={buildFeedHref({ category })}>Clear</Link>
        </Button>
      ) : null}
    </div>
  </form>
);

const CategoryNav = ({ categories, activeCategory, q }) => {
  const total = categories.reduce((sum, item) => sum + (item.count ?? 0), 0);
  const entries = [{ category: "", count: total }, ...categories];

  return (
    <nav aria-label="Browse published works by category" className="flex flex-wrap gap-2">
      {entries.map((entry) => {
        const key = entry.category || "all";
        const active = (entry.category || "") === (activeCategory || "");

        return (
          <Link
            key={key}
            href={buildFeedHref({ q, category: entry.category })}
            aria-current={active ? "page" : undefined}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset transition ${
              active
                ? "bg-brand-100 text-brand-900 ring-brand-200"
                : "bg-white text-ink-700 ring-paper-200 hover:bg-brand-50"
            }`}
          >
            {entry.category || "All"}
            <span className={active ? "text-brand-700" : "text-ink-300"}>
              {entry.count ?? 0}
            </span>
          </Link>
        );
      })}
    </nav>
  );
};

const EmptyState = ({ hasFilters }) => (
  <div className="rounded-2xl border border-dashed border-paper-200 bg-white px-5 py-12 text-center">
    <p className="text-sm font-bold text-ink-700">
      {hasFilters ? "No published works match your filters" : "No published works yet"}
    </p>

    <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-ink-500">
      {hasFilters
        ? "Try a different search term or choose another category."
        : "Accepted works appear here as soon as the editorial team publishes them."}
    </p>

    <div className="mt-5 flex flex-col items-center justify-center gap-2 sm:flex-row">
      {hasFilters ? (
        <Button asChild size="sm">
          <Link href="/m">
            <RotateCcw className="size-3.5" />
            Clear filters
          </Link>
        </Button>
      ) : null}

      <Button asChild variant="outline" size="sm">
        <Link href="/m/authors">Browse authors</Link>
      </Button>
    </div>
  </div>
);

const ErrorState = ({ message, retryHref }) => (
  <div className="rounded-3xl border border-paper-200 bg-white p-6 text-center shadow-sm sm:p-8">
    <RefreshCw className="mx-auto h-10 w-10 text-ink-300" />

    <h2 className="mt-4 text-xl font-bold text-ink">
      The magazine could not be loaded
    </h2>

    <p className="mt-2 text-sm leading-6 text-ink-500">{message}</p>

    <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
      <Button asChild size="sm">
        <Link href={retryHref}>Try again</Link>
      </Button>

      <Button asChild variant="outline" size="sm">
        <Link href="/m/authors">Browse authors</Link>
      </Button>
    </div>
  </div>
);

const MagazineFeedSkeleton = () => (
  <div className="mx-auto w-full max-w-6xl animate-pulse px-4 pb-16 pt-6 sm:px-6 lg:px-8">
    <div className="h-40 rounded-3xl border border-paper-200 bg-white" />
    <div className="mt-6 h-56 rounded-3xl border border-paper-200 bg-white" />

    <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {[0, 1, 2].map((item) => (
        <div
          key={item}
          className="h-48 rounded-2xl border border-paper-200 bg-white"
        />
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
  const activePage = pagination?.page ?? 1;
  const hasFilters = Boolean(q || category);
  const showLead = !hasFilters && activePage === 1 && posts.length > 0;
  const leadPost = showLead ? posts[0] : null;
  const featuredPosts = showLead ? posts.slice(1, 4) : [];
  const latestPosts = showLead ? posts.slice(4) : posts;
  const totalCount = pagination?.total ?? 0;
  const showLatestSection = !leadPost || latestPosts.length > 0;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-16 pt-6 sm:px-6 lg:px-8">
      <header className="rounded-3xl border border-paper-200 bg-white p-5 shadow-sm sm:p-7">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-600">
              KKI Magazine
            </p>

            <h1 className="mt-1 text-3xl font-black tracking-tight text-ink sm:text-4xl">
              The Magazine
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-ink-500">
              Poems, articles, stories, and essays published by verified Kavya
              Kishor International authors.
            </p>
          </div>

          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-300">
            {totalCount} {totalCount === 1 ? "published work" : "published works"}
          </p>
        </div>

        <div className="mt-5">
          <SearchBar q={q} category={category} />
        </div>

        <div className="mt-4">
          <CategoryNav categories={categories} activeCategory={category} q={q} />
        </div>

        {hasFilters ? (
          <p className="mt-3 text-xs text-ink-500">
            Showing results
            {q ? (
              <>
                {" "}
                for <span className="font-semibold text-ink-700">“{q}”</span>
              </>
            ) : null}
            {q && category ? " in " : null}
            {category ? (
              <span className="font-semibold text-ink-700">{category}</span>
            ) : null}
          </p>
        ) : null}
      </header>

      {error ? (
        <div className="mt-6">
          <ErrorState
            message={error}
            retryHref={buildFeedHref({ q, category })}
          />
        </div>
      ) : (
        <>
          {leadPost ? (
            <section className="mt-6" aria-label="Latest story">
              <LeadStory post={leadPost} />
            </section>
          ) : null}

          {featuredPosts.length ? (
            <section className="mt-8" aria-label="Featured publications">
              <SectionHeading
                eyebrow="Featured publications"
                title="More from the magazine"
                description="Recent works from verified KKI authors."
              />

              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {featuredPosts.map((post) => (
                  <FeaturedCard key={post._id} post={post} />
                ))}
              </div>
            </section>
          ) : null}

          {showLatestSection ? (
            <section className="mt-8" aria-label="Latest publications">
              <SectionHeading
                eyebrow={hasFilters ? "Filtered results" : "Latest publications"}
                title={hasFilters ? "Search results" : "Latest publications"}
                description={
                  hasFilters
                    ? `${totalCount} ${
                        totalCount === 1 ? "work matches" : "works match"
                      } your filters.`
                    : "Newest first. Search or choose a category to narrow the list."
                }
              />

              {latestPosts.length ? (
                <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {latestPosts.map((post) => (
                    <LatestCard key={post._id} post={post} />
                  ))}
                </div>
              ) : (
                <div className="mt-4">
                  <EmptyState hasFilters={hasFilters} />
                </div>
              )}
            </section>
          ) : null}

          {posts.length ? (
            <div className="mt-6">
              <PublicPagination
                page={activePage}
                totalPages={pagination?.totalPages ?? 1}
                total={totalCount}
                buildHref={(page) => buildFeedHref({ q, category, page })}
                singularLabel="published work"
                pluralLabel="published works"
              />
            </div>
          ) : null}
        </>
      )}
    </div>
  );
};

export { MagazineFeedSkeleton };
export default MagazineFeed;

