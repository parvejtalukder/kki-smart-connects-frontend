import Link from "next/link";
import { ArrowLeft, BadgeCheck } from "lucide-react";
import PublicPagination from "@/components/author/PublicPagination";
import PublishedWork from "@/components/author/PublishedWork";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  authorPagePath,
  formatPublicDate,
  initialsOf,
} from "@/utils/publicAuthor";

const AuthorProfile = ({ author, posts, pagination, counts, identifier }) => {
  const publishedCount = counts?.publishedPosts ?? pagination?.total ?? posts.length;

  return (
    <div className="mx-auto w-full max-w-4xl px-4 pb-16 pt-6 sm:px-6 lg:px-8">
      <Link
        href="/m/authors"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-500 transition hover:text-royal-700"
      >
        <ArrowLeft className="size-3.5" />
        All authors
      </Link>

      <header className="mt-4 rounded-3xl border border-paper-200 bg-white p-5 shadow-sm sm:p-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <Avatar className="size-20 shrink-0 border-4 border-white shadow-sm sm:size-24">
            <AvatarImage
              src={author.photoURL || undefined}
              alt={author.publicName || "Author"}
            />
            <AvatarFallback className="bg-royal-600 text-xl font-bold text-white">
              {initialsOf(author.publicName)}
            </AvatarFallback>
          </Avatar>

          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-600">
              Author profile
            </p>

            <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              {author.publicName}
            </h1>

            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200">
                <BadgeCheck className="size-3.5" />
                Verified author
              </span>

              {author.slug ? (
                <span className="text-xs text-ink-300">@{author.slug}</span>
              ) : null}

              <span className="text-xs text-ink-300">
                Member since {formatPublicDate(author.createdAt)}
              </span>

              <span className="text-xs text-ink-300">
                {publishedCount} published{" "}
                {publishedCount === 1 ? "work" : "works"}
              </span>
            </div>

            {author.bio ? (
              <p className="mt-4 max-w-2xl whitespace-pre-wrap text-sm leading-6 text-ink-500">
                {author.bio}
              </p>
            ) : null}
          </div>
        </div>
      </header>

      <section className="mt-6">
        <h2 className="text-lg font-bold text-ink">Published works</h2>

        {posts.length === 0 ? (
          <p className="mt-3 rounded-2xl border border-dashed border-paper-200 bg-white px-5 py-10 text-center text-sm text-ink-300">
            No published works yet.
          </p>
        ) : (
          <>
            <div className="mt-3 space-y-3">
              {posts.map((post) => (
                <PublishedWork key={post._id} post={post} />
              ))}
            </div>

            <div className="mt-4">
              <PublicPagination
                page={pagination?.page ?? 1}
                totalPages={pagination?.totalPages ?? 1}
                total={pagination?.total ?? posts.length}
                buildHref={(page) => authorPagePath(identifier, page)}
                singularLabel="published work"
                pluralLabel="published works"
              />
            </div>
          </>
        )}
      </section>
    </div>
  );
};

export default AuthorProfile;
