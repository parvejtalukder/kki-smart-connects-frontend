import AuthorDirectory from "@/components/author/AuthorDirectory";
import { getPublicAuthors } from "@/utils/publicApi";
import { parsePageNumber, readSearchValue } from "@/utils/publicAuthor";

export const metadata = {
  title: "Authors | KKI Smart Connects",
  description:
    "Browse verified authors published by Kavya Kishor International.",
  alternates: { canonical: "/m/authors" },
};

export default async function AuthorsPage({ searchParams }) {
  const query = await searchParams;
  const page = parsePageNumber(query?.page);
  const search = readSearchValue(query?.q);

  const data = await getPublicAuthors({ page, q: search });
  const totalPages = Math.max(data?.pagination?.totalPages ?? 0, 1);
  const pageData =
    page > totalPages
      ? await getPublicAuthors({ page: totalPages, q: search })
      : data;

  return (
    <AuthorDirectory
      authors={pageData?.authors ?? []}
      pagination={pageData?.pagination ?? null}
      search={search}
    />
  );
}
