import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  BadgeCheck,
  RefreshCw,
} from "lucide-react";
import ArticleShare from "@/components/home/ArticleShare";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  articlePath,
  authorPath,
  featuredImageOf,
  initialsOf,
  previewOf,
} from "@/utils/publicAuthor";

const READ_WORDS_PER_MINUTE = 200;
const PROSE_CATEGORIES = ["Essay", "Article", "Story"];

const primaryButtonClass =
  "inline-flex items-center justify-center gap-2 rounded-sm bg-light-primary px-4 py-2 font-label text-sm font-medium text-on-light-primary transition-colors hover:bg-light-primary-container";

const outlineButtonClass =
  "inline-flex items-center justify-center gap-2 rounded-sm border border-border-hairline bg-light-surface px-4 py-2 font-label text-sm font-medium text-light-on-surface transition-colors hover:border-light-primary hover:text-light-primary";

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "long",
  day: "numeric",
  year: "numeric",
});

const formatArticleDate = (value) => {
  if (!value) return "Not available";

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? "Not available" : dateFormatter.format(date);
};

const readTimeOf = (wordCount) =>
  Math.max(1, Math.ceil((Number(wordCount) || 0) / READ_WORDS_PER_MINUTE));

const splitParagraphs = (content) =>
  String(content ?? "")
    .replace(/\r\n/g, "\n")
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

const AuthorAvatar = ({ author, className = "size-11" }) => (
  <Avatar className={`${className} shrink-0 border border-border-hairline`}>
    <AvatarImage
      src={author?.photoURL || undefined}
      alt={author?.publicName || "Author"}
    />
    <AvatarFallback className="bg-paper-warm font-headline text-lg font-semibold text-light-primary">
      {initialsOf(author?.publicName)}
    </AvatarFallback>
  </Avatar>
);

const HairlineDivider = () => (
  <div className="flex items-center gap-3" aria-hidden="true">
    <span className="h-px flex-1 bg-border-hairline" />
    <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-light-on-surface-variant">
      KKI Magazine
    </span>
    <span className="h-px flex-1 bg-border-hairline" />
  </div>
);

const ProseBody = ({ content, category }) => {
  const text = String(content ?? "").replace(/\r\n/g, "\n");

  if (!text.trim()) {
    return (
      <p className="font-prose text-lg leading-8 text-light-on-surface-variant">
        No article content is available.
      </p>
    );
  }

  if (category === "Poem") {
    return (
      <div className="whitespace-pre-wrap break-words font-prose text-xl italic leading-[34px] text-light-on-surface">
        {text}
      </div>
    );
  }

  const paragraphs = splitParagraphs(text);
  const useDropCap = PROSE_CATEGORIES.includes(category);

  return (
    <div className="flex flex-col gap-6 font-prose text-xl leading-8 text-light-on-surface">
      {paragraphs.map((paragraph, index) => {
        const canDropCap =
          useDropCap &&
          index === 0 &&
          /^[A-Za-z\u0980-\u09FF]/.test(paragraph);

        if (canDropCap) {
          return (
            <p key={index} className="whitespace-pre-wrap text-pretty">
              <span className="float-left pr-2.5 pt-1 font-display text-[54px] leading-[0.82] text-light-primary">
                {paragraph.charAt(0)}
              </span>
              {paragraph.slice(1)}
            </p>
          );
        }

        return (
          <p key={index} className="whitespace-pre-wrap text-pretty">
            {paragraph}
          </p>
        );
      })}
    </div>
  );
};

const RelatedCard = ({ post }) => (
  <article className="group flex h-full flex-col overflow-hidden rounded-md border border-border-hairline bg-light-surface transition-colors hover:border-light-primary">
    <Link
      href={articlePath(post)}
      className="block aspect-[16/10] w-full overflow-hidden border-b border-border-hairline bg-paper-warm p-4"
    >
      <div className="flex h-full flex-col justify-between">
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-light-on-surface-variant">
          {post.category}
        </span>

        <p className="line-clamp-2 break-words font-headline text-lg leading-7 font-semibold text-light-primary">
          {post.theme || post.title}
        </p>
      </div>
    </Link>

    <div className="flex flex-1 flex-col gap-2 p-5">
      <span className="font-label text-[11px] font-semibold uppercase tracking-[0.1em] text-light-primary">
        {post.category}
      </span>

      <h3 className="font-headline text-lg leading-7 font-semibold text-light-on-surface">
        <Link
          href={articlePath(post)}
          className="line-clamp-2 transition-colors group-hover:text-light-primary"
        >
          {post.title}
        </Link>
      </h3>

      <span className="mt-auto flex flex-wrap items-center gap-x-2 gap-y-1 pt-2 font-body text-xs text-light-on-surface-variant">
        <Link
          href={authorPath(post.author)}
          className="font-label text-[11px] font-semibold text-light-on-surface hover:text-light-primary"
        >
          {post.author?.publicName || "KKI author"}
        </Link>
        <span aria-hidden="true">·</span>
        <span className="font-mono text-[11px] tabular-nums">
          {readTimeOf(post.wordCount)} min read
        </span>
      </span>
    </div>
  </article>
);

export const ArticleErrorState = ({ message, retryHref }) => (
  <div className="mx-auto flex min-h-[60vh] max-w-xl items-center px-4 py-10">
    <div className="w-full rounded-md border border-border-hairline bg-light-surface p-6 text-center sm:p-8">
      <RefreshCw className="mx-auto size-8 text-light-on-surface-variant" />

      <h1 className="mt-4 font-headline text-xl font-semibold text-light-on-surface">
        This article could not be loaded
      </h1>

      <p className="mt-2 font-body text-sm leading-6 text-light-on-surface-variant">
        {message}
      </p>

      <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
        <Link href={retryHref} className={primaryButtonClass}>
          Try again
        </Link>

        <Link href="/m" className={outlineButtonClass}>
          <ArrowLeft className="size-4" />
          Back to the magazine
        </Link>
      </div>
    </div>
  </div>
);

const MagazineArticle = ({ article, related = [], recent = [] }) => {
  const cover = featuredImageOf(article.featuredImage);
  const subtitle = article.excerpt?.trim() || "";
  const relatedPosts = (related.length ? related : recent).slice(0, 3);
  const author = article.author;
  const authorBio = author?.bio?.trim() || "No biography available yet.";

  return (
    <div className="bg-light-background text-light-on-background">
      <article className="mx-auto flex w-full max-w-[720px] flex-col gap-8 px-4 py-10 sm:px-6 sm:py-12">
        <header className="flex flex-col gap-4 border-b border-border-hairline pb-6 sm:pb-8">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center rounded-full bg-light-primary-tint px-2.5 py-0.5 font-label text-[11px] font-semibold uppercase tracking-[0.08em] text-on-light-primary-tint">
              {article.category}
            </span>

            {article.theme ? (
              <span className="font-body text-xs text-light-on-surface-variant">
                {article.theme}
              </span>
            ) : null}
          </div>

          <h1 className="text-balance font-display text-3xl leading-[38px] font-semibold tracking-[-0.02em] text-light-on-surface sm:text-4xl sm:leading-[44px] md:text-[48px] md:leading-[54px]">
            {article.title}
          </h1>

          {/* {subtitle ? (
            <p className="text-pretty font-prose text-lg leading-[32px] text-light-on-surface-variant sm:text-xl">
              {previewOf(subtitle, 240)}
            </p>
          ) : null} */}

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <div className="flex items-center gap-3">
              <Link href={authorPath(author)} className="shrink-0">
                <AuthorAvatar author={author} className="size-11" />
              </Link>

              <div className="flex flex-col">
                <Link
                  href={authorPath(author)}
                  className="font-label text-sm font-medium text-light-on-surface transition-colors hover:text-light-primary"
                >
                  {author?.publicName || "KKI author"}
                </Link>

                <span className="font-mono text-[11px] tabular-nums text-light-on-surface-variant">
                  {formatArticleDate(article.publishedAt)} ·{" "}
                  {readTimeOf(article.wordCount)} min read
                </span>
              </div>
            </div>

            <ArticleShare title={article.title} />
          </div>
        </header>

        {cover ? (
          <figure className="flex flex-col gap-2">
            <div className="relative aspect-[16/9] w-full overflow-hidden rounded-md border border-border-hairline bg-paper-warm">
              <Image
                src={cover.url}
                alt={cover.alt || article.title}
                fill
                unoptimized
                sizes="(max-width: 768px) 100vw, 720px"
                className="object-cover"
              />
            </div>

            {cover.caption ? (
              <figcaption className="font-body text-xs leading-5 text-light-on-surface-variant">
                {cover.caption}
              </figcaption>
            ) : null}
          </figure>
        ) : (
          <HairlineDivider />
        )}

        <ProseBody content={article.content} category={article.category} />

        <section
          aria-label="About the Author"
          className="mt-4 flex flex-col items-start justify-between gap-4 rounded-md border border-border-hairline bg-light-surface p-6 sm:flex-row sm:items-center"
        >
          <div className="flex items-start gap-4">
            <AuthorAvatar author={author} className="size-16" />

            <div className="flex flex-col gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-headline text-[22px] leading-7 font-semibold text-light-on-surface">
                  {author?.publicName || "KKI author"}
                </h2>

                <span className="inline-flex items-center gap-1 rounded-full bg-light-primary-tint px-2 py-0.5 font-label text-[11px] font-semibold text-on-light-primary-tint">
                  <BadgeCheck className="size-3.5" />
                  Verified Author
                </span>
              </div>

              <p className="text-pretty font-body text-sm leading-6 text-light-on-surface-variant">
                {authorBio}
              </p>
            </div>
          </div>

          <Link href={authorPath(author)} className={`${outlineButtonClass} shrink-0`}>
            View Profile
          </Link>
        </section>
      </article>

      {relatedPosts.length ? (
        <section
          aria-label="Related Articles"
          className="border-t border-border-hairline bg-light-surface-container-low py-12"
        >
          <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-6 px-4 sm:px-6 lg:px-8">
            <h2 className="font-headline text-2xl leading-8 font-semibold tracking-[-0.01em] text-light-on-surface">
              Related Reads
            </h2>

            <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-3">
              {relatedPosts.map((post) => (
                <RelatedCard key={post._id} post={post} />
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </div>
  );
};

export default MagazineArticle;
