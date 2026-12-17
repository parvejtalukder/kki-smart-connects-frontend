import Link from "next/link";
import { ArrowLeft, BadgeCheck, RefreshCw, Tag } from "lucide-react";
import ArticleShare from "@/components/home/ArticleShare";
import { Button } from "@/components/ui/button";
import {
  articlePath,
  authorPath,
  formatPublicDate,
  initialsOf,
} from "@/utils/publicAuthor";

const categoryHref = (category) =>
  category ? `/m?category=${encodeURIComponent(category)}` : "/m";

const SidebarBlock = ({ title, children }) => (
  <section className="rounded-2xl border border-paper-200 bg-white p-4 shadow-sm">
    <h2 className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-600">
      {title}
    </h2>

    <div className="mt-3">{children}</div>
  </section>
);

const ArticleSearch = () => (
  <form action="/m" method="get" role="search" className="flex gap-2">
    <label className="relative flex-1">
      <span className="sr-only">Search published works</span>
      <input
        type="search"
        name="q"
        placeholder="Search the magazine"
        className="h-10 w-full rounded-xl border border-paper-200 bg-white px-3 text-sm text-ink outline-none transition placeholder:text-ink-300 focus:border-royal-400 focus:ring-2 focus:ring-royal-100"
      />
    </label>

    <Button type="submit" size="sm" className="h-10">
      Go
    </Button>
  </form>
);

const MiniPostList = ({ posts, emptyLabel }) => {
  if (!posts.length) {
    return <p className="text-xs leading-5 text-ink-300">{emptyLabel}</p>;
  }

  return (
    <ul className="space-y-1">
      {posts.map((post) => (
        <li key={post._id}>
          <Link
            href={articlePath(post)}
            className="group block rounded-xl px-2 py-2 transition hover:bg-paper-50"
          >
            <p className="text-xs font-semibold leading-5 text-ink-700 transition group-hover:text-royal-700">
              {post.title}
            </p>

            <p className="mt-0.5 text-[11px] text-ink-300">
              {post.category} · {formatPublicDate(post.publishedAt)}
            </p>
          </Link>
        </li>
      ))}
    </ul>
  );
};

const CategorySidebar = ({ categories, activeCategory }) => {
  if (!categories.length) {
    return <p className="text-xs leading-5 text-ink-300">No categories yet.</p>;
  }

  return (
    <ul className="space-y-1">
      {categories.map((item) => {
        const active = item.category === activeCategory;

        return (
          <li key={item.category}>
            <Link
              href={categoryHref(item.category)}
              aria-current={active ? "page" : undefined}
              className={`flex items-center justify-between rounded-xl px-2 py-1.5 text-xs font-semibold transition ${
                active
                  ? "bg-brand-100 text-brand-900"
                  : "text-ink-700 hover:bg-paper-50"
              }`}
            >
              {item.category}
              <span className={active ? "text-brand-700" : "text-ink-300"}>
                {item.count ?? 0}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
};

const RelatedCard = ({ post }) => (
  <article className="flex h-full flex-col rounded-2xl border border-paper-200 bg-white p-5 shadow-sm transition hover:border-brand-200 hover:shadow-md">
    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-600">
      {post.category}
    </p>

    <h3 className="mt-2 text-base font-bold leading-snug text-ink">
      <Link href={articlePath(post)} className="transition hover:text-royal-700">
        {post.title}
      </Link>
    </h3>

    <p className="mt-1 text-xs text-ink-300">
      {formatPublicDate(post.publishedAt)} · {post.wordCount ?? 0} words
    </p>

    <p className="mt-3 line-clamp-4 flex-1 whitespace-pre-wrap break-words text-sm leading-6 text-ink-700">
      {post.excerpt}
    </p>

    <Link
      href={authorPath(post.author)}
      className="mt-4 text-xs font-semibold text-royal-700 transition hover:underline"
    >
      {post.author?.publicName || "KKI author"}
    </Link>
  </article>
);

const ArticleHero = ({ article }) => (
  <div className="mt-6 overflow-hidden rounded-3xl border border-paper-200 bg-linear-to-br from-royal-700 via-peri-600 to-brand-600 shadow-sm">
    <div className="flex min-h-[150px] flex-col justify-end gap-1 p-6 text-white sm:min-h-[220px] sm:p-9">
      <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-white/75">
        KKI Magazine
      </p>

      <p className="text-xl font-black tracking-tight sm:text-2xl">
        {article.category}
      </p>

      {article.theme ? (
        <p className="text-xs text-white/80">{article.theme}</p>
      ) : null}
    </div>
  </div>
);

export const ArticleErrorState = ({ message, retryHref }) => (
  <div className="mx-auto flex min-h-[60vh] max-w-xl items-center px-4 py-10">
    <div className="w-full rounded-3xl border border-paper-200 bg-white p-6 text-center shadow-sm sm:p-8">
      <RefreshCw className="mx-auto h-10 w-10 text-ink-300" />

      <h1 className="mt-4 text-xl font-bold text-ink">
        This article could not be loaded
      </h1>

      <p className="mt-2 text-sm leading-6 text-ink-500">{message}</p>

      <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
        <Button asChild size="sm">
          <Link href={retryHref}>Try again</Link>
        </Button>

        <Button asChild variant="outline" size="sm">
          <Link href="/m">Back to the magazine</Link>
        </Button>
      </div>
    </div>
  </div>
);


const MagazineArticle = ({
  article,
  related = [],
  recent = [],
  categories = [],
}) => (
  <div className="mx-auto w-full max-w-6xl px-4 pb-16 pt-6 sm:px-6 lg:px-8">
    <Link
      href="/m"
      className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-500 transition hover:text-royal-700"
    >
      <ArrowLeft className="size-3.5" />
      Back to the magazine
    </Link>

    <div className="mt-4 grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
      <article className="min-w-0">
        <header>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand-600">
            {article.category}
          </p>

          <h1 className="mt-2 text-3xl font-black leading-tight tracking-tight text-ink sm:text-4xl lg:text-5xl">
            {article.title}
          </h1>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-y border-paper-100 py-3">
            <Link
              href={authorPath(article.author)}
              className="flex items-center gap-2 transition hover:text-royal-700"
            >
              <span className="flex size-9 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-800">
                {initialsOf(article.author?.publicName)}
              </span>

              <span className="text-xs font-semibold text-ink-700">
                {article.author?.publicName || "KKI author"}
              </span>

              <BadgeCheck className="size-3.5 text-emerald-600" />
            </Link>

            <span className="text-xs text-ink-300">
              {formatPublicDate(article.publishedAt)}
            </span>

            <span className="text-xs text-ink-300">
              {article.wordCount ?? 0} words
            </span>

            <span className="ml-auto">
              <ArticleShare title={article.title} />
            </span>
          </div>
        </header>

        <ArticleHero article={article} />

        <div className="mt-8 whitespace-pre-wrap break-words text-base leading-8 text-ink-700 sm:text-[17px] sm:leading-9">
          {article.content}
        </div>

        {article.theme ? (
          <p className="mt-8 flex flex-wrap items-center gap-2 border-t border-paper-100 pt-4 text-xs text-ink-500">
            <Tag className="size-3.5 text-ink-300" />
            Theme:
            <span className="font-semibold text-ink-700">{article.theme}</span>
          </p>
        ) : null}

        <footer className="mt-8 rounded-2xl border border-paper-200 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex size-11 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-800">
                {initialsOf(article.author?.publicName)}
              </span>

              <div>
                <p className="text-sm font-bold text-ink">
                  {article.author?.publicName || "KKI author"}
                </p>
                <p className="text-xs text-ink-300">Verified KKI author</p>
              </div>
            </div>

            <Button asChild variant="outline" size="sm">
              <Link href={authorPath(article.author)}>More from this author</Link>
            </Button>
          </div>
        </footer>
      </article>

      <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
        <SidebarBlock title="Search">
          <ArticleSearch />
        </SidebarBlock>

        <SidebarBlock title="Categories">
          <CategorySidebar
            categories={categories}
            activeCategory={article.category}
          />
        </SidebarBlock>

        <SidebarBlock title="Recent publications">
          <MiniPostList
            posts={recent}
            emptyLabel="No other publications yet."
          />
        </SidebarBlock>
      </aside>
    </div>

    {related.length ? (
      <section className="mt-12">
        <h2 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
          Related publications
        </h2>

        <p className="mt-1 text-sm text-ink-500">
          More {article.category} publications from verified authors.
        </p>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {related.map((post) => (
            <RelatedCard key={post._id} post={post} />
          ))}
        </div>
      </section>
    ) : null}
  </div>
);

export default MagazineArticle;

