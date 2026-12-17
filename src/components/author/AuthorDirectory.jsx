import Link from "next/link";
import { Search } from "lucide-react";
import PublicPagination from "@/components/author/PublicPagination";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  authorPath,
  directoryPagePath,
  initialsOf,
  previewOf,
} from "@/utils/publicAuthor";

const AuthorDirectory = ({ authors, pagination, search }) => (
  <div className="mx-auto w-full max-w-5xl px-4 pb-16 pt-8 sm:px-6 lg:px-8">
    <header>
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-600">
        KKI Authors
      </p>

      <h1 className="mt-1 text-3xl font-bold tracking-tight text-ink">Authors</h1>

      <p className="mt-2 max-w-2xl text-sm leading-6 text-ink-500">
        Discover verified authors published by Kavya Kishor International.
      </p>
    </header>

    <form
      action="/m/authors"
      method="get"
      role="search"
      className="mt-5 flex flex-col gap-2 sm:flex-row"
    >
      <label className="relative flex-1">
        <span className="sr-only">Search authors</span>
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-300" />
        <input
          type="search"
          name="q"
          defaultValue={search}
          maxLength={100}
          placeholder="Search by author name"
          className="h-11 w-full rounded-xl border border-paper-200 bg-white pl-9 pr-3 text-sm text-ink outline-none transition focus:border-royal-400 focus:ring-2 focus:ring-royal-100"
        />
      </label>

      <div className="flex gap-2">
        <Button type="submit" size="sm" className="h-11">
          Search
        </Button>

        {search ? (
          <Button asChild variant="outline" size="sm" className="h-11">
            <Link href="/m/authors">Clear</Link>
          </Button>
        ) : null}
      </div>
    </form>

    {authors.length === 0 ? (
      <p className="mt-6 rounded-2xl border border-dashed border-paper-200 bg-white px-5 py-12 text-center text-sm text-ink-300">
        {search
          ? `No authors match "${search}".`
          : "No verified authors are published yet."}
      </p>
    ) : (
      <>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {authors.map((author) => (
            <li
              key={author._id}
              className="flex h-full flex-col rounded-2xl border border-paper-200 bg-white p-4 shadow-sm transition hover:border-brand-200"
            >
              <div className="flex items-center gap-3">
                <Avatar className="size-12 shrink-0">
                  <AvatarImage
                    src={author.photoURL || undefined}
                    alt={author.publicName || "Author"}
                  />
                  <AvatarFallback className="bg-royal-600 text-sm font-bold text-white">
                    {initialsOf(author.publicName)}
                  </AvatarFallback>
                </Avatar>

                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-ink">
                    {author.publicName || "Unnamed author"}
                  </p>

                  {author.slug ? (
                    <p className="truncate text-xs text-ink-300">@{author.slug}</p>
                  ) : null}
                </div>
              </div>

              <p className="mt-3 line-clamp-3 flex-1 text-xs leading-5 text-ink-500">
                {previewOf(author.bio, 150) || "No biography available yet."}
              </p>

              <Link
                href={authorPath(author)}
                className="mt-3 inline-flex text-xs font-semibold text-royal-700 transition hover:underline"
              >
                View profile
              </Link>
            </li>
          ))}
        </ul>

        <div className="mt-4">
          <PublicPagination
            page={pagination?.page ?? 1}
            totalPages={pagination?.totalPages ?? 1}
            total={pagination?.total ?? authors.length}
            buildHref={(page) => directoryPagePath(page, search)}
            singularLabel="author"
            pluralLabel="authors"
          />
        </div>
      </>
    )}
  </div>
);

export default AuthorDirectory;
